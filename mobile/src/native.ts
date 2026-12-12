export async function copyText(value: string): Promise<void> {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) {
      const { Clipboard } = await import("@capacitor/clipboard");
      await Clipboard.write({ string: value });
      return;
    }
  } catch {
    // Fall through to the browser clipboard.
  }
  await navigator.clipboard.writeText(value);
}

export async function shareNative(url: string, text: string): Promise<"shared" | "unavailable"> {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) {
      const { Share } = await import("@capacitor/share");
      await Share.share({
        title: "HomeFront",
        text,
        url,
        dialogTitle: "Share your HomeFront link",
      });
      return "shared";
    }
  } catch {
    return "unavailable";
  }
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "HomeFront", text, url });
      return "shared";
    } catch {
      return "unavailable";
    }
  }
  return "unavailable";
}

export async function openHomePlan(url: string): Promise<void> {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) {
      const { Browser } = await import("@capacitor/browser");
      await Browser.open({ url });
      return;
    }
  } catch {
    // Open a normal tab when the native browser plugin is absent.
  }
  window.open(url, "_blank", "noopener");
}

export async function pickPhoto(): Promise<string | null> {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) {
      const { Camera, CameraResultType, CameraSource } = await import("@capacitor/camera");
      const photo = await Camera.getPhoto({
        quality: 70,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
        width: 800,
      });
      return photo.dataUrl || null;
    }
  } catch {
    return null;
  }
  return null;
}
