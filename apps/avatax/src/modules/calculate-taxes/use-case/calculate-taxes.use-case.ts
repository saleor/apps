import { type AuthData } from "@saleor/app-sdk/APL";
import { captureException } from "@sentry/nextjs";
import { err, fromPromise, type Result } from "neverthrow";

import { AvataxClient } from "@/modules/avatax/avatax-client";
import { type AvataxConfig } from "@/modules/avatax/avatax-connection-schema";
import { AvataxEntityTypeMatcher } from "@/modules/avatax/avatax-entity-type-matcher";
import { AvataxSdkClientFactory } from "@/modules/avatax/avatax-sdk-client-factory";
import { AvataxCalculateTaxesPayloadService } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-payload.service";
import { type AvataxCalculateTaxesPayloadLinesTransformer } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-payload-lines-transformer";
import { AvataxCalculateTaxesPayloadTransformer } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-payload-transformer";
import { type AvataxCalculateTaxesResponseTransformer } from "@/modules/avatax/calculate-taxes/avatax-calculate-taxes-response-transformer";
import { AutomaticallyDistributedProductLinesDiscountsStrategy } from "@/modules/avatax/discounts";
import { AvataxTaxCodeMatchesService } from "@/modules/avatax/tax-code/avatax-tax-code-matches.service";
import { CalculateTaxesLogRequest } from "@/modules/client-logs/calculate-taxes-log-request";
import { type ILogWriterFactory } from "@/modules/client-logs/log-writer-factory";

import { BaseError } from "../../../error";
import { AppConfigExtractor, type IAppConfigExtractor } from "../../../lib/app-config-extractor";
import { AppConfigurationLogger } from "../../../lib/app-configuration-logger";
import { type MetadataItem } from "../../../lib/metadata-item";
import { createLogger } from "../../../logger";
import {
  AvataxCalculateTaxesAdapter,
  type AvataxCalculateTaxesResult,
} from "../../avatax/calculate-taxes/avatax-calculate-taxes-adapter";
import {
  AvataxGetTaxWrongUserInputError,
  AvataxInvalidAddressError,
  AvataxTimeoutError,
  AvataxUnavailableError,
  TaxIncompletePayloadErrors,
} from "../../taxes/tax-error";
import { type CalculateTaxesPayload } from "../../webhooks/payloads/calculate-taxes-payload";
import { verifyCalculateTaxesPayload } from "../../webhooks/validate-webhook-payload";

export class CalculateTaxesUseCase {
  private logger = createLogger("CalculateTaxesUseCase");

  private discountsStrategy = new AutomaticallyDistributedProductLinesDiscountsStrategy();

  static CalculateTaxesUseCaseError = BaseError.subclass("CalculateTaxesUseCaseError");
  static ExpectedIncompletePayloadError = this.CalculateTaxesUseCaseError.subclass(
    "ExpectedIncompletePayloadError",
  );
  static ConfigBrokenError = this.CalculateTaxesUseCaseError.subclass("ConfigBrokenError");
  static UnhandledError = this.CalculateTaxesUseCaseError.subclass("UnhandledError");
  static FailedCalculatingTaxesError = this.CalculateTaxesUseCaseError.subclass(
    "FailedCalculatingTaxesError",
  );
  static TimeoutError = this.CalculateTaxesUseCaseError.subclass("TimeoutError");
  /**
   * AvaTax is down or unreachable (e.g. its gateway returns 502). Upstream outage, not our bug.
   */
  static AvataxUnavailableError =
    this.CalculateTaxesUseCaseError.subclass("AvataxUnavailableError");
  /**
   * AvaTax rejected the addresses we sent. Caused by incomplete app/channel configuration,
   * not by anything Saleor can retry - hence it's mapped to 400, not 500.
   */
  static InvalidAppAddressError =
    this.CalculateTaxesUseCaseError.subclass("InvalidAppAddressError");

  constructor(
    private deps: {
      configExtractor: IAppConfigExtractor;
      logWriterFactory: ILogWriterFactory;
      payloadLinesTransformer: AvataxCalculateTaxesPayloadLinesTransformer;
      calculateTaxesResponseTransformer: AvataxCalculateTaxesResponseTransformer;
    },
  ) {}

  private verifyPayload(payload: CalculateTaxesPayload) {
    const payloadVerificationResult = verifyCalculateTaxesPayload(payload);

    return payloadVerificationResult.mapErr((innerError) => {
      switch (innerError["constructor"]) {
        case TaxIncompletePayloadErrors.MissingLinesError:
        case TaxIncompletePayloadErrors.MissingAddressError: {
          return new CalculateTaxesUseCase.ExpectedIncompletePayloadError(
            "Payload is incomplete and taxes cant be calculated. This is expected",
            {
              errors: [innerError],
            },
          );
        }

        default: {
          return new CalculateTaxesUseCase.UnhandledError("Failed to verify payload", {
            errors: [innerError],
          });
        }
      }
    });
  }

  private extractConfig(appMetadata: MetadataItem[], channelSlug: string) {
    return this.deps.configExtractor
      .extractAppConfigFromPrivateMetadata(appMetadata)
      .map((config) => {
        try {
          new AppConfigurationLogger(this.logger).logConfiguration(config, channelSlug);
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
  }

  private async callAvaTax({
    payload,
    avataxConfig,
    discountStrategy,
    authData,
  }: {
    payload: CalculateTaxesPayload;
    avataxConfig: AvataxConfig;
    discountStrategy: AutomaticallyDistributedProductLinesDiscountsStrategy;
    authData: AuthData;
  }) {
    /**
     * Create local dependencies. They more-or-less need runtime values, like AuthData.
     * This is part of the refactor. Later we should refactor these and inject them into use-case
     */
    const avaTaxSdk = new AvataxSdkClientFactory().createClient(avataxConfig);
    const avaTaxClient = new AvataxClient(avaTaxSdk);

    const calculateTaxesAdapter = new AvataxCalculateTaxesAdapter(
      avaTaxClient,
      this.deps.calculateTaxesResponseTransformer,
    );

    const payloadService = new AvataxCalculateTaxesPayloadService(
      AvataxTaxCodeMatchesService.createFromAuthData(authData),
      new AvataxCalculateTaxesPayloadTransformer(
        this.deps.payloadLinesTransformer,
        new AvataxEntityTypeMatcher(avaTaxClient),
      ),
    );

    const avataxModel = await payloadService.getPayload(payload, avataxConfig, discountStrategy);

    const response = await calculateTaxesAdapter.send(avataxModel);

    return response;
  }

  async calculateTaxes(
    payload: CalculateTaxesPayload,
    authData: AuthData,
  ): Promise<
    Result<
      AvataxCalculateTaxesResult,
      (typeof CalculateTaxesUseCase.CalculateTaxesUseCaseError)["prototype"]
    >
  > {
    const logWriter = this.deps.logWriterFactory.createWriter(authData);

    const payloadVerificationResult = this.verifyPayload(payload);

    if (payloadVerificationResult.isErr()) {
      return err(payloadVerificationResult.error);
    }

    const appMetadata = payload.recipient?.privateMetadata ?? [];
    const channelSlug = payload.taxBase.channel.slug;

    const config = this.extractConfig(appMetadata, channelSlug);

    if (config.isErr()) {
      this.logger.warn("Failed to extract app config from metadata", {
        error: config.error,
      });

      CalculateTaxesLogRequest.createErrorLog({
        sourceId: payload.taxBase.sourceObject.id,
        channelId: payload.taxBase.channel.id,
        sourceType: "checkout",
        errorReason: "Cannot get app configuration",
      })
        .mapErr(captureException)
        .map(logWriter.writeLog);

      return err(
        new CalculateTaxesUseCase.ConfigBrokenError("Failed to extract app config from metadata", {
          errors: [config.error],
        }),
      );
    }

    this.logger.debug("Found active connection service. Calculating taxes...");

    const providerConfig = config.value.getConfigForChannelSlug(channelSlug);

    if (providerConfig.isErr()) {
      CalculateTaxesLogRequest.createErrorLog({
        sourceId: payload.taxBase.sourceObject.id,
        channelId: payload.taxBase.channel.id,
        sourceType: "checkout",
        errorReason: "Invalid app configuration",
      })
        .mapErr(captureException)
        .map(logWriter.writeLog);

      return err(
        new CalculateTaxesUseCase.ConfigBrokenError(
          "Failed to create instance of AvaTax connection due to invalid config",
          {
            errors: [providerConfig.error],
          },
        ),
      );
    }

    return fromPromise(
      this.callAvaTax({
        payload,
        avataxConfig: providerConfig.value.avataxConfig.config,
        authData,
        discountStrategy: this.discountsStrategy,
      }),
      (err) => {
        CalculateTaxesLogRequest.createErrorLog({
          sourceId: payload.taxBase.sourceObject.id,
          channelId: payload.taxBase.channel.id,
          sourceType: "checkout",
          errorReason: "AvaTax API returned an error",
        })
          .mapErr(captureException)
          .map(logWriter.writeLog);

        if (err instanceof AvataxTimeoutError) {
          return new CalculateTaxesUseCase.TimeoutError("AvaTax API request timed out", {
            cause: err,
          });
        }

        if (err instanceof AvataxUnavailableError) {
          return new CalculateTaxesUseCase.AvataxUnavailableError("AvaTax connection problem", {
            cause: err,
          });
        }

        if (err instanceof AvataxInvalidAddressError) {
          return new CalculateTaxesUseCase.InvalidAppAddressError(
            "AvaTax rejected the address - check the address in app configuration",
            {
              cause: err,
            },
          );
        }

        // Check if this is a user input error (should return HTTP 400)
        if (err instanceof AvataxGetTaxWrongUserInputError) {
          return new CalculateTaxesUseCase.ExpectedIncompletePayloadError(
            "Payload is incomplete and taxes cant be calculated. This is expected",
            {
              cause: err,
            },
          );
        }

        // System errors and all other errors should return HTTP 500
        return new CalculateTaxesUseCase.FailedCalculatingTaxesError("Failed to calculate taxes", {
          cause: err,
        });
      },
    ).map((results) => {
      this.logger.info("Taxes calculated - returning response do Saleor");

      CalculateTaxesLogRequest.createSuccessLog({
        sourceId: payload.taxBase.sourceObject.id,
        channelId: payload.taxBase.channel.id,
        sourceType: "checkout",
        calculatedTaxesResult: results.response,
      })
        .mapErr(captureException)
        .map(logWriter.writeLog);

      return results;
    });
  }
}
