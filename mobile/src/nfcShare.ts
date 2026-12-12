import { Capacitor, registerPlugin } from "@capacitor/core";

type NfcSharePlugin = {
  status(): Promise<{ enabled: boolean }>;
  setUrl(options: { url: string }): Promise<void>;
  clear(): Promise<void>;
};

const NfcShare = registerPlugin<NfcSharePlugin>("NfcShare");

export async function nfcShareEnabled(): Promise<boolean> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return false;
  try {
    const result = await NfcShare.status();
    return result.enabled === true;
  } catch {
    return false;
  }
}

export async function setNfcShareUrl(url: string): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return;
  try {
    await NfcShare.setUrl({ url });
  } catch {
    // NFC stays off when the phone has no reader.
  }
}

export async function clearNfcShareUrl(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return;
  try {
    await NfcShare.clear();
  } catch {
    // Nothing to clear.
  }
}
