/** Prepare a shopper photo in the browser before it is sent to our upload route. */
export async function preparePhoto(file: File): Promise<File> {
  if (!/^image\/(jpeg|png)$/.test(file.type)) {
    throw new Error("Choose a JPEG or PNG photo.");
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error("Choose a photo under 4 MB.");
  }

  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser cannot prepare the photo.");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error("This browser could not prepare the photo."));
      }, "image/jpeg", 0.88);
    });
    if (blob.size > 4 * 1024 * 1024) throw new Error("The prepared photo is over 4 MB. Choose a smaller photo.");
    return new File([blob], "fitwise-photo.jpg", { type: "image/jpeg" });
  } finally {
    image.close();
  }
}
