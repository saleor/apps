import { TRPCError } from "@trpc/server";

import { createLogger } from "../../lib/logger";
import { protectedClientProcedure } from "../trpc/protected-client-procedure";
import { router } from "../trpc/trpc-server";
import { enableTranslationSync, getTranslationSyncStatus } from "./translation-sync";

const logger = createLogger("translationSync.router");

/**
 * Installations from before language indexes lack MANAGE_TRANSLATIONS, so translation edits don't
 * reach the app. Staff grants it from the app UI; the app then registers the webhooks itself.
 */
export const translationSyncRouter = router({
  getStatus: protectedClientProcedure.query(({ ctx }) => getTranslationSyncStatus(ctx.apiClient)),
  enable: protectedClientProcedure.mutation(async ({ ctx }) => {
    const status = await enableTranslationSync(ctx.apiClient);

    if (!status.hasPermission) {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "The app doesn't have the MANAGE_TRANSLATIONS permission",
      });
    }

    logger.info("Translation webhooks registered");

    return status;
  }),
});
