"use client";

function safeUUID(): string {
  if (typeof window !== "undefined" && window.crypto && typeof window.crypto.randomUUID === "function") {
    try {
      return window.crypto.randomUUID();
    } catch {
      // Fallback if blocked in non-secure context
    }
  }
  // Universal fallback for non-secure HTTP contexts (e.g. mobile testing on LAN IP)
  return "dev_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now().toString(36);
}

export function deviceId(): string {
  if (typeof window === "undefined") return "";
  const key = "aptora_device";
  try {
    let v = localStorage.getItem(key);
    if (!v) {
      v = safeUUID();
      localStorage.setItem(key, v);
    }
    return v;
  } catch {
    return safeUUID();
  }
}

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body instanceof FormData) headers.delete("Content-Type");
  else if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const res = await fetch(url, {
    ...init,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || "Request failed");
  }
  return data as T;
}
