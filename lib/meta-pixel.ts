type MetaPixel = {
  (command: "track", eventName: string, parameters?: Record<string, string | number>, options?: { eventID?: string }): void;
};

declare global {
  interface Window {
    fbq?: MetaPixel;
  }
}

/** Send only event/commerce fields; never pass assessment answers or PINs. */
export function trackMetaEvent(eventName: string, parameters?: Record<string, string | number>, eventId?: string) {
  if (typeof window === "undefined" || !window.fbq) return;
  window.fbq("track", eventName, parameters, eventId ? { eventID: eventId } : undefined);
}

