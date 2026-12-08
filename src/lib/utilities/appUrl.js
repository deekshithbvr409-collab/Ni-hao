/**
 * Resolves the canonical public application URL from `VITE_APP_URL` when configured,
 * falling back cleanly to `window.location.origin` in local/preview browser environments.
 */
export function getAppBaseUrl() {
  const configured = import.meta.env?.VITE_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  return "";
}

export function buildAppUrl(path = "/") {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const base = getAppBaseUrl();
  return base ? `${base}${cleanPath}` : cleanPath;
}
