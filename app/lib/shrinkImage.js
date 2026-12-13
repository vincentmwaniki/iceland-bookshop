// Shrinks a picture inside the browser before it is uploaded.
// It cuts the longest side to 800 pixels and saves it as a light JPEG.
export async function shrinkImage(file, maxSize = 800, quality = 0.85) {
  const bitmap = await createImageBitmap(file);

  // scale is 1 when the picture is already small, so we never enlarge it
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  // A canvas is an invisible drawing board we paint the smaller picture on
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");

  // White background, so see-through parts of a PNG do not turn black
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality)
  );

  // If anything went wrong, or the new file is not smaller, keep the original
  if (!blob) return file;
  if (scale === 1 && blob.size >= file.size) return file;

  return new File([blob], "cover.jpg", { type: "image/jpeg" });
}