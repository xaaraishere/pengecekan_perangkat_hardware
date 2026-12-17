const AUTH_STORAGE_KEYS = ["token", "accessToken", "Authorization", "role", "user"];

let redirectingToLogin = false;

export function getStoredToken() {
  const raw = localStorage.getItem("token");
  if (!raw) return null;

  let token = String(raw).trim();
  try {
    const parsed = JSON.parse(token);
    if (typeof parsed === "string") token = parsed.trim();
  } catch {
    // token tersimpan sebagai string biasa
  }

  token = token.replace(/^"+|"+$/g, "").trim();
  if (token.toLowerCase().startsWith("bearer ")) token = token.slice(7).trim();
  return token || null;
}

export function getTokenExpiry(token) {
  if (!token) return null;
  const parts = String(token).split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(padded), (ch) => ch.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    return typeof payload?.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token = getStoredToken()) {
  const expiry = getTokenExpiry(token);
  return expiry !== null && Date.now() >= expiry;
}

export function clearAuthStorage() {
  for (const key of AUTH_STORAGE_KEYS) {
    localStorage.removeItem(key);
  }
}

export function expireSession() {
  clearAuthStorage();
  window.dispatchEvent(new Event("auth:expired"));

  if (window.location.pathname === "/login") return false;
  if (redirectingToLogin) return true;

  redirectingToLogin = true;
  window.location.replace("/login");
  return true;
}

export function installAuthInterceptor() {
  if (typeof window === "undefined" || window.__authInterceptorInstalled) return;
  window.__authInterceptorInstalled = true;

  const nativeFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const res = await nativeFetch(input, init);
    if (res.ok || !hasAuthorizationHeader(input, init)) return res;
    if (res.status !== 401 && res.status !== 403) return res;

    if (!(await isInvalidTokenResponse(res))) return res;

    if (expireSession()) {
      // Halaman sedang diarahkan ke /login; tahan promise agar error handler
      // halaman tidak sempat menampilkan alert token tidak valid.
      return new Promise(() => {});
    }
    return res;
  };
}

function hasAuthorizationHeader(input, init) {
  let headers = init?.headers;
  if (
    !headers &&
    typeof Request !== "undefined" &&
    input instanceof Request
  ) {
    headers = input.headers;
  }
  if (!headers) return false;

  if (
    typeof Headers !== "undefined" &&
    headers instanceof Headers
  ) {
    return Boolean(headers.get("Authorization"));
  }

  if (Array.isArray(headers)) {
    return headers.some(
      ([key, value]) =>
        String(key).toLowerCase() === "authorization" && Boolean(value),
    );
  }

  if (typeof headers === "object") {
    return Object.entries(headers).some(
      ([key, value]) =>
        key.toLowerCase() === "authorization" && Boolean(value),
    );
  }

  return false;
}

async function isInvalidTokenResponse(res) {
  if (res.status === 401) return true;

  try {
    const text = await res.clone().text();
    let message = text;
    try {
      const data = JSON.parse(text);
      message = data?.message || data?.error || data?.msg || text;
    } catch {
      // Respons bukan JSON; periksa teks mentahnya.
    }

    const msg = String(message).toLowerCase();
    return (
      msg.includes("token tidak valid") ||
      msg.includes("anda belum login") ||
      msg.includes("jwt expired") ||
      (msg.includes("token") &&
        (msg.includes("invalid") ||
          msg.includes("expired") ||
          msg.includes("kedaluwarsa"))) ||
      (msg.includes("sesi") &&
        (msg.includes("berakhir") ||
          msg.includes("expired") ||
          msg.includes("tidak valid")))
    );
  } catch {
    return false;
  }
}
