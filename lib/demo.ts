import { bundledImageId } from "./bundled-image";

/**
 * The widget demo has to work for a judge with no photo on hand, so the app
 * ships one synthetic model shot and uploads it to Clothsy on demand.
 *
 * It is generated art, not a real person — the file name and the caption both
 * say so, and nothing here is reused for a shopper's own photo.
 */
export async function demoPersonImageId(): Promise<string> {
  return bundledImageId("demo:model-v2", "/demo/model-v2.png");
}
