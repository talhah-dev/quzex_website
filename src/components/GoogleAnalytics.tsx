"use client";

import { useEffect } from "react";
import { firstVisit, trackLeadEvent } from "@/lib/lead-events";
import Script from "next/script";

type GoogleAnalyticsProps = {
  gaId?: string;
};

export default function GoogleAnalytics({
  gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-EP5DQXL4LN",
}: GoogleAnalyticsProps) {
  useEffect(() => {
    firstVisit();
    function clicked(event: MouseEvent) {
      if (location.pathname.startsWith("/dashboard")) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link) return;
      if (link.protocol === "mailto:") trackLeadEvent("email_click");
      if (link.protocol === "tel:") trackLeadEvent("phone_click");
      if (/^(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)$/.test(link.hostname)) trackLeadEvent("whatsapp_click");
    }
    document.addEventListener("click", clicked);
    return () => document.removeEventListener("click", clicked);
  }, []);

  if (!gaId) return null;

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}');
          `,
        }}
      />
    </>
  );
}
