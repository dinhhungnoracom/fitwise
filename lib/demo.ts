import { bundledImageId } from "./bundled-image";

// Only called with a bundled synthetic model selected from the catalog.
export async function demoPersonImageId(photo: string): Promise<string> {
  return bundledImageId(`demo:${photo}`, photo);
}
