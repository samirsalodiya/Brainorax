type MetaPixel = {
  (command: "track", eventName: string, parameters?: Record<string, string | number>, options?: { eventID?: string }): void;
  (command: "init", pixelId: string): void;
  (command: "consent", choice: "grant" | "revoke"): void;
};

export const META_PIXEL_CONSENT_KEY = "brainorax_analytics_consent";

declare global {
  interface Window {
    fbq?: MetaPixel;
  }
}

/** Send only event/commerce fields; never pass assessment answers or PINs. */
export function trackMetaEvent(eventName: string, parameters?: Record<string, string | number>, eventId?: string) {
  if (typeof window === "undefined" || !window.fbq) return;
  try {
    if (window.localStorage.getItem(META_PIXEL_CONSENT_KEY) !== "accepted") return;
  } catch {
    return;
  }
  window.fbq("track", eventName, parameters, eventId ? { eventID: eventId } : undefined);
}

