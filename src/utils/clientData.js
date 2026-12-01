import axios from "axios";
import defaultTemplate from "../assets/template.json" with { type: "json" };
import defaultLogo from "../assets/logo_pdteam2.png";

export const FALLBACK_TEMPLATE_ID = "6afd11aa99479cdc094402e6";
export const API_BASE_URL = typeof window !== "undefined" && window.API_BASE_URL ? window.API_BASE_URL : "";
export const API_RESOURCE_URL = typeof window !== "undefined" && window.API_RESOURCE_URL ? window.API_RESOURCE_URL : "";

export const getTemplateId = () => {
  if (typeof window !== "undefined" && typeof window.TEMPLATE_ID === "string" && window.TEMPLATE_ID.trim()) {
    return window.TEMPLATE_ID.trim();
  }
  return FALLBACK_TEMPLATE_ID;
};

export const getApiBaseUrl = () => {
  const raw =
    typeof window !== "undefined" && typeof window.API_BASE_URL === "string"
      ? window.API_BASE_URL
      : API_BASE_URL;
  return String(raw || "").trim().replace(/\/$/, "");
};

export const getPublicKey = () => {
  if (typeof window === "undefined" || typeof window.PUBLIC_KEY !== "string") {
    return "";
  }
  return window.PUBLIC_KEY.trim();
};

export const getTemplateModules = () => {
  if (typeof window === "undefined" || !Array.isArray(window.TEMPLATE_MODULES)) {
    return null;
  }
  return window.TEMPLATE_MODULES.filter((item) => typeof item === "string");
};

export const getWindowBlogPage = () => {
  if (typeof window === "undefined" || !("BLOG_PAGE" in window)) {
    return undefined;
  }
  return window.BLOG_PAGE;
};

export class BlogApiError extends Error {
  constructor(code, message, status = null) {
    super(message || code || "BLOG_API_ERROR");
    this.name = "BlogApiError";
    this.code = code || "BLOG_API_ERROR";
    this.status = status;
  }
}

export class ContactApiError extends Error {
  constructor(code, message, status = null) {
    super(message || code || "CONTACT_API_ERROR");
    this.name = "ContactApiError";
    this.code = code || "CONTACT_API_ERROR";
    this.status = status;
  }
}

// Cache default data lookup
const defaultDataCache = new Map();

/**
 * Unwrap typed object fields recursively
 */
const unwrapTypedField = (field) => {
  if (!field || typeof field !== "object") return field;
  const vt = field.valueType;
  if (vt === undefined) return field;

  switch (vt) {
    case 0:
      return typeof field.stringData === "string" ? field.stringData : "";
    case 1: {
      if (typeof field.numberData === "number") {
        return Number.isFinite(field.numberData) ? field.numberData : 0;
      }
      const parsedNum = Number(field.numberData);
      return Number.isFinite(parsedNum) ? parsedNum : 0;
    }
    case 2: {
      if (typeof field.booleanData === "boolean") return field.booleanData;
      if (typeof field.booleanData === "string") {
        const normalizedBool = field.booleanData.trim().toLowerCase();
        if (normalizedBool === "true" || normalizedBool === "1") return true;
        if (normalizedBool === "false" || normalizedBool === "0" || normalizedBool === "") return false;
      }
      if (typeof field.booleanData === "number") return field.booleanData !== 0;
      return Boolean(field.booleanData);
    }
    case 3:
      return typeof field.urlData === "string" ? field.urlData : "";
    case 4:
      return typeof field.resourceData === "string" ? field.resourceData : "";
    case 5:
      if (typeof field.objectData === "string") {
        try {
          return JSON.parse(field.objectData);
        } catch {
          return {};
        }
      }
      if (typeof field.objectData === "object" && field.objectData !== null) {
        const unwrapped = {};
        for (const [k, v] of Object.entries(field.objectData)) {
          unwrapped[k] = unwrapTypedField(v);
        }
        return unwrapped;
      }
      return {};
    case 6:
      if (typeof field.objectDate === "string") {
        try {
          return JSON.parse(field.objectDate);
        } catch {
          return field.objectDate;
        }
      }
      return field.objectDate || {};
    case 7:
      if (typeof field.arrayString === "string") {
        try {
          const parsed = JSON.parse(field.arrayString);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      return Array.isArray(field.arrayString) ? field.arrayString : [];
    case 9: {
      let arr = field.arrayObject;
      if (typeof arr === "string") {
        try {
          arr = JSON.parse(arr || "[]");
        } catch {
          return [];
        }
      }
      if (!Array.isArray(arr)) return [];
      return arr.map((item) => {
        if (!item || typeof item !== "object") return item;
        const unwrappedItem = {};
        for (const [k, v] of Object.entries(item)) {
          unwrappedItem[k] = unwrapTypedField(v);
        }
        return unwrappedItem;
      });
    }
    default:
      return field.stringData ?? field.urlData ?? field.resourceData ?? "";
  }
};

/**
 * Tìm field trong window.DATA có xét tới scope (pageId, layoutId, pageName, layoutName)
 */
const findInjectedField = (key, scope = {}) => {
  if (typeof window === "undefined" || !Array.isArray(window.DATA)) {
    return null;
  }

  const matches = window.DATA.filter((item) => item && item.key === key);
  if (matches.length === 0) return null;

  const { pageName, layoutName, pageId, layoutId } = scope;

  // 1. Ưu tiên khớp chính xác layoutId & pageId nếu có
  if (layoutId || pageId) {
    const exactIdMatch = matches.find((item) => {
      const layoutOk = !layoutId || item.layoutId === layoutId;
      const pageOk =
        !pageId || (Array.isArray(item.usingOnPages) && item.usingOnPages.includes(pageId));
      return layoutOk && pageOk;
    });
    if (exactIdMatch) return exactIdMatch;
  }

  // 2. Khớp theo pageName & layoutName nếu item inject có metadata này
  if (pageName || layoutName) {
    const exactNameMatch = matches.find((item) => {
      const pageOk = !pageName || !item.pageName || item.pageName === pageName;
      const layoutOk = !layoutName || !item.layoutName || item.layoutName === layoutName;
      return pageOk && layoutOk && (item.pageName === pageName || item.layoutName === layoutName);
    });
    if (exactNameMatch) return exactNameMatch;
  }

  // 3. Nếu item không gắn scope cụ thể -> trả phần tử khớp đầu tiên không xung đột scope
  const unscoped = matches.find(
    (item) =>
      (!pageName || !item.pageName || item.pageName === pageName) &&
      (!layoutName || !item.layoutName || item.layoutName === layoutName)
  );
  return unscoped || null;
};

/**
 * Tìm field trong template.json mặc định theo pageName, layoutName và key
 */
const getDefaultField = (key, pageName = "Home", layoutName) => {
  const cacheKey = `${pageName}_${layoutName || "any"}_${key}`;
  if (defaultDataCache.has(cacheKey)) {
    return defaultDataCache.get(cacheKey);
  }

  const pages = defaultTemplate.pages || [];
  const targetPage = pages.find((p) => p.page_name === pageName) || pages[0];
  if (!targetPage) return null;

  const layouts = targetPage.layouts || [];
  let found = null;

  if (layoutName) {
    const layout = layouts.find((l) => l.layout_name === layoutName);
    if (layout && layout.data_fields) {
      found = layout.data_fields.find((f) => f.key === key) || null;
    } else if (targetPage !== pages[0] && pages[0]?.layouts) {
      // Với layout dùng chung như Header/Footer chưa tách riêng trên page con, fallback về page Home
      const homeLayout = pages[0].layouts.find((l) => l.layout_name === layoutName);
      if (homeLayout && homeLayout.data_fields) {
        found = homeLayout.data_fields.find((f) => f.key === key) || null;
      }
    }
  } else {
    for (const layout of layouts) {
      if (layout.data_fields) {
        const match = layout.data_fields.find((f) => f.key === key);
        if (match) {
          found = match;
          break;
        }
      }
    }
  }

  defaultDataCache.set(cacheKey, found);
  return found;
};

/**
 * Lấy dữ liệu client theo key đơn lẻ
 */
export const getClientData = async (key, returnFull = false, scope = {}) => {
  const { pageName = "Home", layoutName } = scope;

  // 1. Kiểm tra window.DATA theo scope nếu có
  const injected = findInjectedField(key, scope);
  if (injected) {
    return returnFull ? injected : unwrapTypedField(injected);
  }

  // 2. Fallback sang default template.json
  const def = getDefaultField(key, pageName, layoutName);
  if (!def) {
    return returnFull ? null : "";
  }

  return returnFull ? def : unwrapTypedField(def);
};

/**
 * Lấy theo batch các keys trong cùng layout
 */
export const getClientDataValues = async (keys = [], scope = {}, returnFull = false) => {
  const { pageName = "Home", layoutName } = scope;
  const results = [];

  for (const key of keys) {
    let value = null;

    // Tìm trong window.DATA theo scope
    const injected = findInjectedField(key, scope);
    if (injected) {
      value = returnFull ? injected : unwrapTypedField(injected);
    }

    // Nếu thiếu, đọc từ template.json
    if (value === null) {
      const def = getDefaultField(key, pageName, layoutName);
      if (def) {
        value = returnFull ? def : unwrapTypedField(def);
      } else {
        value = returnFull ? null : "";
      }
    }

    results.push(value);
  }

  return results;
};

const ensureTrailingSlash = (url) => (url.endsWith("/") ? url : `${url}/`);

const resolveResourceBase = () => {
  const candidates = [];
  if (typeof window !== "undefined") {
    candidates.push(
      window.R2_CLIENT_RESOURCE_URL,
      window.BASE_RESOURCE_URL,
      window.API_RESOURCE_URL
    );
  }
  const env = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};
  candidates.push(
    env.VITE_R2_CLIENT_RESOURCE_URL,
    env.VITE_BASE_RESOURCE_URL,
    env.VITE_API_RESOURCE_URL
  );

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return ensureTrailingSlash(candidate.trim());
    }
  }
  return "/";
};

const isBundledAssetPath = (path) => {
  const activeTemplateId = getTemplateId();
  return (
    path.startsWith(`/${activeTemplateId}/`) ||
    path.startsWith(`/${FALLBACK_TEMPLATE_ID}/`) ||
    path.startsWith("/src/") ||
    path.startsWith("/@fs/")
  );
};

/**
 * Resolves a resource path, local mock fallback key, typed resource object, or full URL
 * according to STORAGE_TEMPLATE.md (R2_CLIENT_RESOURCE_URL -> BASE_RESOURCE_URL -> "/").
 */
export function resourceUrl(value) {
  if (!value) return "";

  let raw = value;
  if (typeof value === "object" && !Array.isArray(value)) {
    raw = value.resourceData ?? value.urlData ?? value.url ?? value.src ?? "";
  }

  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (trimmed === "/static/logo_pdteam2.png" || trimmed === "static/logo_pdteam2.png") {
    return defaultLogo;
  }

  if (trimmed === defaultLogo || isBundledAssetPath(trimmed)) {
    return trimmed;
  }

  if (/^(https?:)?\/\//i.test(trimmed) || /^data:/i.test(trimmed) || /^blob:/i.test(trimmed)) {
    return trimmed;
  }

  const base = resolveResourceBase();
  return `${base}${trimmed.replace(/^\/+/, "")}`;
}

export const getImageUrl = resourceUrl;

/**
 * Gửi form liên hệ
 * API: POST /moduleapi/contactme/send_contact_request
 * Header: publickey: window.PUBLIC_KEY
 */
const BLOCKED_CONTACT_KEYS = new Set([
  "publickey",
  "public_key",
  "token",
  "csrftoken",
  "csrf_token",
  "_token",
  "honeypot",
  "hp",
  "formid",
  "form_id",
]);

const flattenContactValue = (value) => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (Array.isArray(value)) {
    return value
      .map((item) => flattenContactValue(item))
      .filter(Boolean)
      .join(", ");
  }
  if (typeof value === "object") {
    return Object.entries(value)
      .map(([k, v]) => {
        const flatVal = flattenContactValue(v);
        return flatVal ? `${k}: ${flatVal}` : "";
      })
      .filter(Boolean)
      .join(", ");
  }
  return String(value).trim();
};

/**
 * Làm phẳng và lọc sạch payload Contact trước khi gửi tới /moduleapi/contactme/send_contact_request
 * - Chỉ giữ giá trị plain text, không chứa nested object/array, không chứa key kỹ thuật hoặc rỗng
 */
export const sanitizeContactPayload = (rawPayload = {}) => {
  if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
    return {};
  }

  const sanitized = {};
  for (const [rawKey, rawVal] of Object.entries(rawPayload)) {
    const key = typeof rawKey === "string" ? rawKey.trim() : "";
    if (!key) continue;

    const normalizedKeyLower = key.toLowerCase().replace(/[\s-]/g, "");
    if (BLOCKED_CONTACT_KEYS.has(normalizedKeyLower)) continue;

    const flatValue = flattenContactValue(rawVal);
    if (!flatValue) continue;

    sanitized[key] = flatValue;
  }

  return sanitized;
};

/**
 * Gửi form liên hệ
 * API: POST /moduleapi/contactme/send_contact_request
 * Header: publickey: window.PUBLIC_KEY, Content-Type: application/json
 * Không giả lập thành công khi thiếu publickey hoặc API lỗi.
 */
export const sendContactRequest = async (payload) => {
  const publicKey = getPublicKey();
  if (!publicKey) {
    throw new ContactApiError(
      "MISSING_PUBLIC_KEY",
      "Chưa có cấu hình gửi liên hệ (thiếu PUBLIC_KEY). Vui lòng liên hệ trực tiếp hotline.",
      403
    );
  }

  const cleanPayload = sanitizeContactPayload(payload);
  if (Object.keys(cleanPayload).length === 0) {
    throw new ContactApiError(
      "EMPTY_PAYLOAD",
      "Thông tin liên hệ không hợp lệ hoặc đang để trống.",
      400
    );
  }

  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/moduleapi/contactme/send_contact_request`;

  try {
    const response = await axios.post(endpoint, cleanPayload, {
      headers: {
        "Content-Type": "application/json",
        publickey: publicKey,
      },
    });

    const json = response?.data;
    if (!json || typeof json !== "object" || json.success !== true) {
      const serverMsg =
        (json && typeof json.message === "string" && json.message.trim()) ||
        (json && typeof json.data === "string" && json.data.trim()) ||
        "Không thể gửi yêu cầu liên hệ lúc này. Vui lòng thử lại sau.";
      throw new ContactApiError("CONTACT_API_FAILED", serverMsg, response?.status ?? null);
    }

    return {
      success: true,
      isMock: false,
      source: "backend",
      data: json.data ?? 1,
      message: "Gửi yêu cầu liên hệ thành công.",
    };
  } catch (error) {
    if (error instanceof ContactApiError) {
      throw error;
    }

    const status = error?.response?.status ?? null;
    const serverData = error?.response?.data;

    if (status === 403) {
      throw new ContactApiError(
        "FORBIDDEN",
        "Khóa xác thực gửi liên hệ không hợp lệ hoặc đã hết hạn.",
        403
      );
    }

    const serverMsg =
      (serverData && typeof serverData.message === "string" && serverData.message.trim()) ||
      (serverData && typeof serverData.data === "string" && serverData.data.trim()) ||
      "Không thể kết nối máy chủ gửi liên hệ. Vui lòng gọi trực tiếp hotline để được hỗ trợ ngay.";

    throw new ContactApiError("NETWORK_OR_SERVER_ERROR", serverMsg, status);
  }
};

/**
 * Gọi Public API của Blog module
 * API: POST /moduleapi/blog/<path>
 * Header: publickey: window.PUBLIC_KEY
 */
export const blogApiRequest = async (path, body = {}) => {
  const cleanPath = String(path || "").replace(/^\/+/, "");
  if (!cleanPath) {
    throw new BlogApiError("INVALID_PATH", "Đường dẫn Blog API không hợp lệ.");
  }

  const publicKey = getPublicKey();
  if (!publicKey) {
    throw new BlogApiError("MISSING_PUBLIC_KEY", "Chưa có PUBLIC_KEY để gọi Blog API.");
  }

  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}/moduleapi/blog/${cleanPath}`;

  try {
    const response = await axios.post(url, body || {}, {
      headers: {
        "Content-Type": "application/json",
        publickey: publicKey,
      },
    });

    const json = response?.data;
    if (!json || typeof json !== "object") {
      throw new BlogApiError("INVALID_RESPONSE", "Phản hồi Blog API không hợp lệ.", response?.status ?? null);
    }

    if (json.success !== true) {
      const errCode =
        typeof json.data === "string" && json.data.trim() ? json.data.trim() : "BLOG_API_ERROR";
      throw new BlogApiError(errCode, errCode, response?.status ?? null);
    }

    return json.data;
  } catch (error) {
    if (error instanceof BlogApiError) {
      throw error;
    }

    const status = error?.response?.status ?? null;
    const serverData = error?.response?.data;
    if (serverData && typeof serverData === "object" && serverData.success === false) {
      const errCode =
        typeof serverData.data === "string" && serverData.data.trim()
          ? serverData.data.trim()
          : "BLOG_API_ERROR";
      throw new BlogApiError(errCode, errCode, status);
    }

    throw new BlogApiError(
      "NETWORK_OR_SERVER_ERROR",
      error?.message || "Không thể kết nối tới Blog API.",
      status
    );
  }
};
