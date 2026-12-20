import { readFile } from "node:fs/promises";
import path from "node:path";

import { getUpload, once, setUpload } from "./cache";
import { ClothsyError, uploadImage } from "./clothsy";

/** Upload a bundled demo or garment image once per server instance. */
export async function bundledImageId(cacheName: string, publicPath: string, serverKey?: string): Promise<string> {
  const cached = getUpload(cacheName);
  if (cached) return cached;

  return once(cacheName, async () => {
    const hit = getUpload(cacheName);
    if (hit) return hit;
    const filePath = path.join(process.cwd(), "public", publicPath.replace(/^\//, ""));
    const extension = path.extname(filePath).toLowerCase();
    const type = extension === ".png" ? "image/png" : extension === ".jpg" || extension === ".jpeg" ? "image/jpeg" : null;
    if (!type) throw new ClothsyError(400, "UNSUPPORTED_IMAGE", "Bundled image must be JPEG or PNG.");
    const bytes = await readFile(filePath);
    const file = new File([new Uint8Array(bytes)], path.basename(filePath), { type });
    const uploaded = await uploadImage(file, serverKey);
    setUpload(cacheName, uploaded.id);
    return uploaded.id;
  });
}
