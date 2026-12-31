type EventName = "generate_lead" | "booking_confirmed" | "whatsapp_click" | "phone_click" | "email_click";

export function trackLeadEvent(name: EventName) {
  const analytics = window as Window & { gtag?: (type: string, event: string) => void };
  analytics.gtag?.("event", name);
}

export function firstVisit() {
  try {
    const key = "quzex.entry";
    const saved = sessionStorage.getItem(key);
    if (saved) return JSON.parse(saved) as { source: string; landingPage: string };
    const source = new URLSearchParams(location.search).get("utm_source") ||
      (document.referrer ? new URL(document.referrer).hostname : "direct");
    const entry = {
      source: /^[a-z0-9_.-]{1,100}$/i.test(source) ? source : "unknown",
      landingPage: location.pathname,
    };
    sessionStorage.setItem(key, JSON.stringify(entry));
    return entry;
  } catch {
    return { source: "unknown", landingPage: location.pathname };
  }
}
