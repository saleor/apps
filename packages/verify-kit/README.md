# @saleor/verify-kit

Evidence capture, flow recording and the visual review page for the `verify-*` agent skills. The files started as copies of saleor-dashboard's `.claude/skills/verify-dashboard/scripts` (at `f2abe7f`), so an evidence directory written here opens in the same review page as one written there.

| Module                               | What it does                                                                                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `capture.ts`                         | Screenshot with its ARIA snapshot and DOM hit-map; appends to `index.json` and rewrites `review.html`                                            |
| `record.ts`, `cursor.ts`             | Records a Playwright flow as H.264 MP4 plus poster (and an optional GIF), trimmed by `step`/`hide`/`show`, with a visible cursor. Needs `ffmpeg` |
| `elements.ts`                        | The DOM hit-map, child frames included, so pins resolve inside an app's iframe                                                                   |
| `review-model.ts`                    | The artifact format: `EvidenceEntry`, `ReviewRunMeta`, Before/After pairing, the fix prompt                                                      |
| `review-html.ts`, `review-server.ts` | The self-contained `review.html` and the localhost server that saves `feedback.json`, `feedback.md` and pin crops                                |

`@playwright/test` is a peer dependency. The sources are TypeScript with `.ts` import specifiers, so they run under Node's type stripping as well as `tsx`.
