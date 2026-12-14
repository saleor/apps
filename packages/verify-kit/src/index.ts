export {
  appendEvidence,
  type CaptureOptions,
  captureScreenshot,
  evidenceBaseName,
  evidenceStamp,
  gitReviewContext,
  readEvidenceIndex,
  routeFromUrl,
} from "./capture.ts";
export { CURSOR_INIT_SCRIPT } from "./cursor.ts";
export {
  collectElementHitMap,
  type ElementBox,
  type ElementHitMap,
  formatElementLabel,
  resolveElementAtPoint,
  resolveElementsInBox,
} from "./elements.ts";
export {
  encodeGif,
  ensureFfmpeg,
  type FlowRecordingControls,
  type RecordedStep,
  recordPageFlow,
  type RecordPageOptions,
} from "./record.ts";
export { buildReviewHtml, loadReviewBundle, writeReviewHtml } from "./review-html.ts";
export {
  type EvidenceEntry,
  type FeedbackPin,
  type FeedbackSubmission,
  formatFeedbackPrompt,
  parseRepoSlug,
  parseRepoUrl,
  type ReviewRunMeta,
} from "./review-model.ts";
export { type ReviewServerHandle, startReviewServer } from "./review-server.ts";
