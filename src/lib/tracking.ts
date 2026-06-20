/**
 * Utility functions for Google Analytics 4 (GA4) event tracking.
 * Provides safe wrappers that won't break if 'gtag' is undefined.
 */

// Extend window object to recognize gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

/**
 * Track an outbound click to an affiliate link.
 * Used for ROI and conversion tracking.
 * 
 * @param phoneName The name of the phone the user clicked to buy
 * @param url The destination affiliate URL
 */
export const trackAffiliateClick = (phoneName: string, url: string) => {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", "click_affiliate", {
      event_category: "Monetization",
      event_label: phoneName,
      value: 1, // Optional: Assign an estimated value per click
      destination_url: url,
    });
  } else {
    // Fallback for development or if ad-blocker blocks gtag
    console.log(`[Analytics: Track Affiliate Click] -> Phone: ${phoneName}, URL: ${url}`);
  }
};
