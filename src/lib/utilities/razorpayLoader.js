/**
 * Dynamically loads the official Razorpay Checkout script into the browser.
 * Safe to call multiple times; reuses an existing script tag or window.Razorpay.
 */
const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

let loadingPromise = null;

export function loadRazorpayCheckoutScript() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay Checkout can only be loaded in a browser."));
  }

  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Razorpay));
      existing.addEventListener("error", () => {
        loadingPromise = null;
        reject(new Error("Failed to load Razorpay Checkout script."));
      });
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) {
        resolve(window.Razorpay);
      } else {
        loadingPromise = null;
        reject(new Error("Razorpay Checkout initialized without window.Razorpay."));
      }
    };
    script.onerror = () => {
      loadingPromise = null;
      reject(new Error("Unable to load Razorpay Checkout. Check your network connection."));
    };
    document.body.appendChild(script);
  });

  return loadingPromise;
}
