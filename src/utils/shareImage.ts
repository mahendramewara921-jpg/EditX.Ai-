export async function imageUrlToBlob(url: string): Promise<Blob> {
  const res = await fetch(url);
  return res.blob();
}

export async function imageUrlToFile(url: string): Promise<File> {
  const blob = await imageUrlToBlob(url);
  const ext = blob.type.includes("jpeg") ? "jpg" : "png";
  return new File([blob], `editx-ai-${Date.now()}.${ext}`, {
    type: blob.type || "image/png",
  });
}

export type ShareResult = "shared" | "cancelled" | "unsupported";

export function canNativeShareFiles(): boolean {
  if (typeof navigator === "undefined" || !navigator.share) return false;
  return true;
}

/** Opens phone share sheet — user picks WhatsApp, Instagram, Story, etc. */
export async function nativeShareImage(url: string): Promise<ShareResult> {
  if (!canNativeShareFiles()) return "unsupported";

  const file = await imageUrlToFile(url);
  const payload: ShareData = {
    title: "EditX.AI",
    text: "Made with EditX.AI — free AI images!",
    files: [file],
  };

  try {
    if (navigator.canShare && !navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: typeof window !== "undefined" ? window.location.origin : undefined,
      });
    } else {
      await navigator.share(payload);
    }
    return "shared";
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") return "cancelled";
    throw err;
  }
}

export async function copyImageToClipboard(url: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.write) return false;
  try {
    const blob = await imageUrlToBlob(url);
    const type = blob.type || "image/png";
    await navigator.clipboard.write([new ClipboardItem({ [type]: blob })]);
    return true;
  } catch {
    return false;
  }
}
