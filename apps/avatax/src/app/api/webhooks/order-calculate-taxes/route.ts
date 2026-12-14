import { SpanKind, SpanStatusCode } from "@opentelemetry/api";
import { type AuthData } from "@saleor/app-sdk/APL";
import { buildSyncWebhookResponsePayload } from "@saleor/app-sdk/handlers/shared";
import { ObservabilityAttributes } from "@saleor/apps-otel/src/observability-attributes";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";
import { compose } from "@saleor/apps-shared/compose";
import { captureException, setTag } from "@sentry/nextjs";
import Decimal from "decimal.js-light";

import { AppConfig } from "@/lib/app-config";
import { AppConfigExtractor } from "@/lib/app-config-extractor";
import { AppConfigurationLogger } from "@/lib/app-configuration-logger";
import { metadataCache, wrapWithMetadataCache } from "@/lib/app-metadata-cache";
import { createInstrumentedGraphqlClient } from "@/lib/create-instrumented-graphql-client";
import { SubscriptionPayloadErrorChecker } from "@/lib/error-utils";
import { afterDetached } from "@/lib/otel/after-detached";
import { appExternalTracer } from "@/lib/otel/tracing";
import { withFlushOtelMetrics } from "@/lib/otel/with-flush-otel-metrics";
import { createLogger } from "@/logger";
import { loggerContext, withLoggerContext } from "@/logger-context";
import { updateExemptionStatusPublicMetadata } from "@/modules/app/exemption-status-public-metadata-updater";
import { createAvataxProblemReporter } from "@/modules/app-problems";
import { AvataxClient } from "@/modules/avatax/avatax-client";
import { type AvataxConfig } from "@/modules/avatax/avatax-connection-schema";
import { AvataxEntityTypeMatcher } from "@/modules/avatax/avatax-entity-type-matcher";
import { AvataxSdkClientFactory } from "@/modules/avatax/avatax-sdk-client-factory";
import {
  AvataxCalculateTaxesAdapter,
  suspiciousLineCalculationCheck,
} from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-adapter";
import { AvataxCalculateTaxesPayloadService } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-payload.service";
import { AvataxCalculateTaxesPayloadLinesTransformer } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-payload-lines-transformer";
import { AvataxCalculateTaxesPayloadTransformer } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-payload-transformer";
import { AvataxCalculateTaxesResponseTransformer } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-response-transformer";
import { AvataxCalculateTaxesTaxCodeMatcher } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-tax-code-matcher";
import { AutomaticallyDistributedProductLinesDiscountsStrategy } from "@/modules/avatax/discounts";
import { AvataxTaxCodeMatchesService } from "@/modules/avatax/tax-code/avatax-tax-code-matches.service";
import { reportUnhandledCalculateTaxesError } from "@/modules/calculate-taxes/report-unhandled-calculate-taxes-error";
import { CalculateTaxesLogRequest } from "@/modules/client-logs/calculate-taxes-log-request";
import { LogWriterFactory } from "@/modules/client-logs/log-writer-factory";
import {
  AvataxEntityNotFoundError,
  AvataxForbiddenAccessError,
  AvataxGetTaxSystemError,
  AvataxGetTaxWrongUserInputError,
  AvataxInvalidAddressError,
  AvataxInvalidCredentialsError,
  AvataxStringLengthError,
  AvataxTimeoutError,
  AvataxUnavailableError,
} from "@/modules/taxes/tax-error";
import { orderCalculateTaxesSyncWebhook } from "@/modules/webhooks/definitions/order-calculate-taxes";
import { type CalculateTaxesPayload } from "@/modules/webhooks/payloads/calculate-taxes-payload";
import { verifyCalculateTaxesPayload } from "@/modules/webhooks/validate-webhook-payload";

const orderCalculateTaxesSyncWebhookReponse =
  buildSyncWebhookResponsePayload<"ORDER_CALCULATE_TAXES">;

const logger = createLogger("orderCalculateTaxesSyncWebhook");

const withMetadataCache = wrapWithMetadataCache(metadataCache);

const subscriptionErrorChecker = new SubscriptionPayloadErrorChecker(logger, captureException);
const discountStrategy = new AutomaticallyDistributedProductLinesDiscountsStrategy();

const logsWriterFactory = new LogWriterFactory();

const createAvataxCalculateTaxesAdapter = (avaTaxClient: AvataxClient) => {
  const avataxCalculateTaxesResponseTransformer = new AvataxCalculateTaxesResponseTransformer();

  return new AvataxCalculateTaxesAdapter(avaTaxClient, avataxCalculateTaxesResponseTransformer);
};

const createAvataxCalculateTaxesPayloadTransformer = (
  entityTypeMatcher: AvataxEntityTypeMatcher,
) => {
  const avataxCalculateTaxesTaxCodeMatcher = new AvataxCalculateTaxesTaxCodeMatcher();
  const avataxCalculateTaxesPayloadLinesTransformer =
    new AvataxCalculateTaxesPayloadLinesTransformer(avataxCalculateTaxesTaxCodeMatcher);

  return new AvataxCalculateTaxesPayloadTransformer(
    avataxCalculateTaxesPayloadLinesTransformer,
    entityTypeMatcher,
  );
};

/**
 * @deprecated use CalculateTaxesUseCase instead, see checkout-calculate-taxes handler
 */
async function calculateTaxes({
  payload,
  avataxConfig,
  authData,
  discountStrategy,
}: {
  payload: CalculateTaxesPayload;
  avataxConfig: AvataxConfig;
  authData: AuthData;
  discountStrategy: AutomaticallyDistributedProductLinesDiscountsStrategy;
}) {
  const avaTaxSdk = new AvataxSdkClientFactory().createClient(avataxConfig);
  const avaTaxClient = new AvataxClient(avaTaxSdk);
  const calculateTaxesPayloadTransformer = createAvataxCalculateTaxesPayloadTransformer(
    new AvataxEntityTypeMatcher(avaTaxClient),
  );
  const calculateTaxesAdapter = createAvataxCalculateTaxesAdapter(avaTaxClient);
  const payloadService = new AvataxCalculateTaxesPayloadService(
    AvataxTaxCodeMatchesService.createFromAuthData(authData),
    calculateTaxesPayloadTransformer,
  );

  const avataxModel = await payloadService.getPayload(payload, avataxConfig, discountStrategy);

  const result = await calculateTaxesAdapter.send(avataxModel);

  return result;
}

const handler = orderCalculateTaxesSyncWebhook.createHandler(async (_req, ctx) => {
  return appExternalTracer.startActiveSpan(
    "executing orderCalculateTaxes webhook handler",
    {
      kind: SpanKind.SERVER,
    },
    async (span) => {
      const logWriter = logsWriterFactory.createWriter(ctx.authData);

      const channelSlug = ctx.payload.taxBase.channel.slug;
      const orderId = ctx.payload.taxBase.sourceObject.id;
      const appMetadata = ctx.payload.recipient?.privateMetadata ?? [];

      metadataCache.setMetadata(appMetadata);
      const { payload } = ctx;

      let avataxConfigRef: { id: string; name: string; companyCode: string } | undefined;

      try {
        subscriptionErrorChecker.checkPayload(payload);

        loggerContext.set("channelSlug", channelSlug);
        loggerContext.set("orderId", orderId);

        if (payload.version) {
          setTag(ObservabilityAttributes.SALEOR_VERSION, payload.version);
          loggerContext.set(ObservabilityAttributes.SALEOR_VERSION, payload.version);
        }

        logger.info("Handler for ORDER_CALCULATE_TAXES webhook called");

        const payloadVerificationResult = verifyCalculateTaxesPayload(payload);

        if (payloadVerificationResult.isErr()) {
          logger.warn("Failed to calculate taxes, due to incomplete payload", {
            error: payloadVerificationResult.error,
          });

          CalculateTaxesLogRequest.createErrorLog({
            sourceId: payload.taxBase.sourceObject.id,
            channelId: payload.taxBase.channel.id,
            sourceType: "order",
            errorReason: "Missing address or lines",
          })
            .mapErr(captureException)
            .map(logWriter.writeLog);

          span.recordException(payloadVerificationResult.error);
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes due to incomplete payload",
          });

          return Response.json(
            {
              message: payloadVerificationResult.error.message,
            },
            {
              status: 202,
            },
          );
        }

        const configExtractor = new AppConfigExtractor();

        const config = configExtractor
          .extractAppConfigFromPrivateMetadata(appMetadata)
          .map((config) => {
            try {
              new AppConfigurationLogger(logger).logConfiguration(config, channelSlug);
            } catch (e) {
              captureException(
                new AppConfigExtractor.LogConfigurationMetricError(
                  "Failed to log configuration metric",
                  {
                    cause: e,
                  },
                ),
              );
            }

            return config;
          });

        if (config.isErr()) {
          logger.warn("Failed to extract app config from metadata", {
            error: config.error,
          });

          CalculateTaxesLogRequest.createErrorLog({
            sourceId: payload.taxBase.sourceObject.id,
            channelId: payload.taxBase.channel.id,
            sourceType: "order",
            errorReason: "Cannot get app configuration",
          })
            .mapErr(captureException)
            .map(logWriter.writeLog);

          span.recordException(config.error);
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes: invalid configuration",
          });

          return Response.json(
            {
              message: `App configuration is broken for order: ${payload.taxBase.sourceObject.id}`,
            },
            { status: 400 },
          );
        }

        const providerConfig = config.value.getConfigForChannelSlug(channelSlug);

        if (providerConfig.isErr()) {
          CalculateTaxesLogRequest.createErrorLog({
            sourceId: payload.taxBase.sourceObject.id,
            channelId: payload.taxBase.channel.id,
            sourceType: "order",
            errorReason: "Invalid app configuration",
          })
            .mapErr(captureException)
            .map(logWriter.writeLog);

          {
            const problemReporter = createAvataxProblemReporter(ctx.authData);
            const reason =
              providerConfig.error instanceof AppConfig.MissingConfigurationError
                ? "Channel references a provider configuration that no longer exists"
                : "Channel is not configured in the AvaTax app";

            afterDetached(() => problemReporter.reportChannelConfigMissing(channelSlug, reason));
          }

          span.recordException(providerConfig.error);
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes: invalid configuration",
          });

          return Response.json(
            {
              message: `App is not configured properly for order: ${payload.taxBase.sourceObject.id}`,
            },
            { status: 400 },
          );
        }

        avataxConfigRef = {
          id: providerConfig.value.avataxConfig.id,
          name: providerConfig.value.avataxConfig.config.name,
          companyCode: providerConfig.value.avataxConfig.config.companyCode,
        };

        const calculatedTaxesResult = await calculateTaxes({
          payload,
          avataxConfig: providerConfig.value.avataxConfig.config,
          authData: ctx.authData,
          discountStrategy,
        });

        if (providerConfig.value.avataxConfig.config.isExemptionStatusPublicMetadataEnabled) {
          try {
            const exemptAmountTotalDecimal = new Decimal(
              calculatedTaxesResult.transaction.totalExempt ?? 0,
            );
            const exemptAmountTotal = exemptAmountTotalDecimal.toNumber();
            const entityUseCode =
              calculatedTaxesResult.transaction.entityUseCode ??
              calculatedTaxesResult.transaction.customerUsageType ??
              undefined;

            afterDetached(() => {
              const isExemptionApplied = exemptAmountTotalDecimal.gt(0);
              const currentExemptionStatus =
                payload.taxBase.sourceObject.avataxExemptionStatus ?? null;

              const client = createInstrumentedGraphqlClient({
                saleorApiUrl: ctx.authData.saleorApiUrl,
                token: ctx.authData.token,
              });

              updateExemptionStatusPublicMetadata({
                id: orderId,
                client,
                isExemptionApplied,
                currentMetadataValue: currentExemptionStatus,
                next: {
                  exemptAmountTotal,
                  entityUseCode,
                  calculatedAt: new Date(),
                },
                onError: (error) => {
                  captureException(error);
                  logger.warn("Failed to update order exemption status metadata", {
                    error:
                      error instanceof Error
                        ? { name: error.name, message: error.message }
                        : { message: String(error) },
                  });
                },
              });
            });
          } catch (error) {
            captureException(error);
            logger.warn("Failed to compute order exemption status metadata", {
              error:
                error instanceof Error
                  ? { name: error.name, message: error.message }
                  : { message: String(error) },
            });
          }
        }

        {
          const hasSuspiciousLine = calculatedTaxesResult.response.lines.some(
            suspiciousLineCalculationCheck,
          );

          if (hasSuspiciousLine && avataxConfigRef) {
            const problemReporter = createAvataxProblemReporter(ctx.authData);
            const configRef = avataxConfigRef;

            afterDetached(() =>
              problemReporter.reportSuspiciousZeroTax(configRef.id, configRef.name),
            );
          }
        }

        logger.info("Taxes calculated - returning response do Saleor");

        CalculateTaxesLogRequest.createSuccessLog({
          sourceId: payload.taxBase.sourceObject.id,
          channelId: payload.taxBase.channel.id,
          sourceType: "order",
          calculatedTaxesResult: calculatedTaxesResult.response,
        })
          .mapErr(captureException)
          .map(logWriter.writeLog);

        span.setStatus({
          code: SpanStatusCode.OK,
          message: "Taxes calculated successfully",
        });

        return Response.json(
          orderCalculateTaxesSyncWebhookReponse(calculatedTaxesResult.response),
          {
            status: 200,
          },
        );
      } catch (error) {
        span.recordException(error as Error); // todo: remove casting when error handling is refactored

        if (
          avataxConfigRef &&
          (error instanceof AvataxInvalidCredentialsError ||
            error instanceof AvataxForbiddenAccessError)
        ) {
          const problemReporter = createAvataxProblemReporter(ctx.authData);
          const configRef = avataxConfigRef;

          afterDetached(() => problemReporter.reportApiProblem(error, configRef));
        }

        if (error instanceof AvataxGetTaxWrongUserInputError) {
          logger.warn(
            "GetTaxError: App returns status 202 due to problem when user attempted to create a transaction through AvaTax",
            {
              error,
            },
          );

          CalculateTaxesLogRequest.createErrorLog({
            sourceId: orderId,
            channelId: payload.taxBase.channel.id,
            sourceType: "order",
            errorReason: `Failed to calculate taxes due to user input error (${error.faultSubCode}): ${error.description}`,
          })
            .mapErr(captureException)
            .map(logWriter.writeLog);

          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes: error from AvaTax API",
          });

          return Response.json(
            {
              message:
                "GetTaxError: A problem occurred when you attempted to create a transaction through AvaTax. Check your address or line items.",
            },
            { status: 202 },
          );
        }

        if (error instanceof AvataxGetTaxSystemError) {
          CalculateTaxesLogRequest.createErrorLog({
            sourceId: orderId,
            channelId: payload.taxBase.channel.id,
            sourceType: "order",
            errorReason: `Failed to calculate taxes due to system error (${error.faultSubCode}): ${error.description}`,
          })
            .mapErr(captureException)
            .map(logWriter.writeLog);

          if (avataxConfigRef) {
            const problemReporter = createAvataxProblemReporter(ctx.authData);
            const configRef = avataxConfigRef;

            afterDetached(() => problemReporter.reportApiProblem(error, configRef));
          }

          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes: error from AvaTax API",
          });

          return Response.json(
            {
              message: "GetTaxError: AvaTax service returned system error.",
            },
            { status: 500 },
          );
        }

        if (error instanceof AvataxInvalidAddressError) {
          CalculateTaxesLogRequest.createErrorLog({
            sourceId: orderId,
            channelId: payload.taxBase.channel.id,
            sourceType: "order",
            errorReason: "Invalid address",
          })
            .mapErr(captureException)
            .map(logWriter.writeLog);

          logger.warn(
            "InvalidAppAddressError: App returns status 400 due to broken address configuration",
            { error },
          );

          if (avataxConfigRef) {
            const problemReporter = createAvataxProblemReporter(ctx.authData);
            const configRef = avataxConfigRef;

            afterDetached(() => problemReporter.reportInvalidAddress(configRef.id, configRef.name));
          }

          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes: invalid address in app configuration",
          });

          return Response.json(
            {
              message: "InvalidAppAddressError: Check address in app configuration",
            },
            { status: 400 },
          );
        }

        if (error instanceof AvataxStringLengthError) {
          CalculateTaxesLogRequest.createErrorLog({
            sourceId: orderId,
            channelId: payload.taxBase.channel.id,
            sourceType: "order",
            errorReason: "Invalid address",
          })
            .mapErr(captureException)
            .map(logWriter.writeLog);

          logger.warn(
            "AvataxStringLengthError: App returns status 202 with error due to not valid address data",
            {
              error,
            },
          );

          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes: error from AvaTax API",
          });

          return Response.json(
            {
              message: `AvaTax service returned validation error: ${error.description} `,
            },
            { status: 202 },
          );
        }

        if (error instanceof AvataxEntityNotFoundError) {
          CalculateTaxesLogRequest.createErrorLog({
            sourceId: orderId,
            channelId: payload.taxBase.channel.id,
            sourceType: "order",
            errorReason: "Entity not found",
          })
            .mapErr(captureException)
            .map(logWriter.writeLog);

          if (avataxConfigRef) {
            const problemReporter = createAvataxProblemReporter(ctx.authData);
            const configRef = avataxConfigRef;

            afterDetached(() => problemReporter.reportApiProblem(error, configRef));
          }

          logger.warn(
            "AvataxEntityNotFoundError: App returns status 202 and error due to entity not found. See https://developer.avalara.com/avatax/errors/EntityNotFoundError/ for more details",
            { error },
          );

          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes: error from AvaTax API",
          });

          return Response.json(
            {
              message: `AvaTax service returned validation error: ${error.description} `,
            },
            { status: 202 },
          );
        }

        if (error instanceof AvataxTimeoutError || error instanceof AvataxUnavailableError) {
          const isTimeout = error instanceof AvataxTimeoutError;

          // AvaTax outage - Saleor retries, nothing for the merchant or us to fix
          logger.warn("AvaTax connection problem - taxes not calculated", { error });

          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: "Failed to calculate taxes: AvaTax connection problem",
          });

          return Response.json(
            {
              message: `AvaTax connection problem (${
                isTimeout ? "request timed out" : "AvaTax unavailable"
              }), failed to calculate taxes for order: ${orderId}`,
            },
            { status: isTimeout ? 504 : 502 },
          );
        }

        reportUnhandledCalculateTaxesError(error, "500");

        CalculateTaxesLogRequest.createErrorLog({
          sourceId: orderId,
          channelId: payload.taxBase.channel.id,
          sourceType: "order",
          errorReason: "Unhandled error",
        })
          .mapErr(captureException)
          .map(logWriter.writeLog);

        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: "Failed to calculate taxes: unhandled error",
        });

        return Response.json({ message: "Unhandled error" }, { status: 500 });
      }
    },
  );
});

export const POST = compose(
  withLoggerContext,
  withFlushOtelMetrics,
  withMetadataCache,
  withSpanAttributesAppRouter,
)(handler);
