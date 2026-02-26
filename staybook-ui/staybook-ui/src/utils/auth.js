export const normalizeRole = (role) => {
  if (!role) return "";

  if (Array.isArray(role)) {
    const flat = role
      .map((r) => {
        if (!r) return "";
        if (typeof r === "string") return r;
        if (typeof r === "object") return r.authority || r.name || "";
        return String(r);
      })
      .join(" ");
    return normalizeRole(flat);
  }

  const raw = String(role);
  const lower = raw.toLowerCase();
  if (lower.includes("admin")) return "ADMIN";
  if (lower.includes("vendor")) return "VENDOR";
  if (lower.includes("user") || lower.includes("guest")) return "USER";
  return raw.toUpperCase();
};

export const getDisplayRole = (role, fallback = "User") => {
  const normalized = normalizeRole(role);
  return normalized || fallback;
};

export const isAdminRole = (role) => normalizeRole(role) === "ADMIN";

const decodeJwtPayload = (token) => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
};

export const extractRole = (loginData = {}, token = "") => {
  const payload = token ? decodeJwtPayload(token) : null;
  const candidate =
    loginData.role ??
    loginData.user?.role ??
    loginData.roles ??
    loginData.authorities ??
    loginData.user?.roles ??
    loginData.user?.authorities ??
    payload?.role ??
    payload?.roles ??
    payload?.authorities;

  return normalizeRole(candidate);
};

const safeParseJson = (value, fallback = null) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const getStoredUser = () =>
  safeParseJson(localStorage.getItem("user") || "null", null);

export const getStoredToken = () => localStorage.getItem("token") || "";

export const getRoleFromStorage = () => {
  const user = getStoredUser();
  const token = getStoredToken();
  const direct = normalizeRole(user?.role);
  if (direct) return direct;
  return extractRole(user || {}, token);
};
