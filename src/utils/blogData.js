import {
  BlogApiError,
  blogApiRequest,
  getClientData,
  getClientDataValues,
  getPublicKey,
  getTemplateModules,
  getWindowBlogPage,
  resourceUrl,
} from "./clientData";

export const DEFAULT_BLOG_LANG = "vi";
export const DEFAULT_POSTS_PER_PAGE = 6;
export const MAX_POSTS_PER_PAGE = 50;

const BLOG_ROUTE_REGEX = {
  list: /^\/blog\/?$/,
  category: /^\/blog\/category\/([^/]+)\/?$/,
  post: /^\/blog\/([^/]+)\/?$/,
};

// Ghi nhớ trạng thái MODULE_NOT_ENABLED theo publicKey trong phiên hiện tại để tránh gọi lặp API Blog
let disabledModulePublicKey = null;
// Ghi nhớ trạng thái backend có ít nhất 1 bài viết xuất bản hay chưa để fallback mockdata khi data chưa có
let backendPostsPresenceCache = { publicKey: null, hasData: null };

export const resetBlogBackendCache = () => {
  disabledModulePublicKey = null;
  backendPostsPresenceCache = { publicKey: null, hasData: null };
};

const markBlogModuleDisabled = () => {
  const pk = getPublicKey();
  if (pk) {
    disabledModulePublicKey = pk;
  }
};

const recordBackendPostsPresence = (hasData) => {
  const pk = getPublicKey();
  if (pk) {
    backendPostsPresenceCache = { publicKey: pk, hasData: Boolean(hasData) };
  }
};

const getCachedBackendPostsPresence = () => {
  const pk = getPublicKey();
  if (!pk || backendPostsPresenceCache.publicKey !== pk) {
    return null;
  }
  return backendPostsPresenceCache.hasData;
};

const safeString = (value, fallback = "") => {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
};

const safeNonNegativeInt = (value, fallback = 0) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.floor(num);
};

const clampLimit = (value, fallback = DEFAULT_POSTS_PER_PAGE) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(MAX_POSTS_PER_PAGE, Math.floor(num));
};

const clampPage = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.floor(num);
};

/**
 * Tạo slug URL tiếng Việt an toàn khi dữ liệu thiếu slug
 */
export const slugifyVietnamese = (text) => {
  const str = safeString(text);
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

/**
 * Chuyển đổi ngày dạng dd/mm/yyyy hoặc ISO thành chuỗi ISO chuẩn
 */
export const parseBlogDateToIso = (input) => {
  const raw = safeString(input);
  if (!raw) return "";

  const vnMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (vnMatch) {
    const day = Number(vnMatch[1]);
    const month = Number(vnMatch[2]);
    const year = Number(vnMatch[3]);
    const dt = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));
    if (!Number.isNaN(dt.getTime())) {
      return dt.toISOString();
    }
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }

  return "";
};

/**
 * Định dạng ngày hiển thị tiếng Việt dd/mm/yyyy
 */
export const formatBlogDate = (input) => {
  const raw = safeString(input);
  if (!raw) return "";

  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(raw)) {
    const [d, m, y] = raw.split("/");
    return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
};

const normalizeTags = (rawTags) => {
  if (Array.isArray(rawTags)) {
    return rawTags
      .map((tag) => {
        if (typeof tag === "string") return tag.trim();
        if (tag && typeof tag === "object") return safeString(tag.name || tag.label || tag.stringData);
        return "";
      })
      .filter(Boolean);
  }
  if (typeof rawTags === "string") {
    return rawTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * Chuẩn hóa 1 danh mục Blog về cấu trúc thống nhất giữa backend & mockdata
 */
export const normalizeCategory = (raw) => {
  if (!raw || typeof raw !== "object") return null;

  const name = safeString(raw.name || raw.title);
  const slug = safeString(raw.slug) || slugifyVietnamese(name);
  const _id = safeString(raw._id || raw.id) || (slug ? `cat-${slug}` : "");
  if (!name && !slug && !_id) return null;

  const parentRaw = safeString(raw.parentId);
  const parentId = parentRaw && parentRaw !== _id ? parentRaw : null;
  const order = safeNonNegativeInt(raw.order, 0);
  const description = safeString(raw.description);
  const rawPath = safeString(raw.path);
  const path = rawPath || (slug ? `/blog/category/${slug}` : "/blog");
  const url = safeString(raw.url);

  return {
    _id,
    parentId,
    order,
    name: name || slug,
    slug,
    description,
    path,
    url,
  };
};

/**
 * Chuẩn hóa danh sách danh mục Blog, loại bỏ mục lỗi và sắp xếp theo order
 */
export const normalizeCategories = (rawList) => {
  if (!Array.isArray(rawList)) return [];

  const seen = new Set();
  const normalized = [];

  for (const item of rawList) {
    const cat = normalizeCategory(item);
    if (!cat) continue;
    const dedupeKey = cat._id || cat.slug;
    if (dedupeKey && seen.has(dedupeKey)) continue;
    if (dedupeKey) seen.add(dedupeKey);
    normalized.push(cat);
  }

  return normalized.sort((a, b) => a.order - b.order);
};

/**
 * Xây dựng cây danh mục từ parentId (theo BLOG_MODULE_TEMPLATE.md)
 */
export const buildCategoryTree = (categories = []) => {
  const flat = normalizeCategories(categories);
  if (flat.length === 0) return [];

  const nodeMap = new Map();
  for (const cat of flat) {
    nodeMap.set(cat._id, { ...cat, children: [] });
  }

  const roots = [];
  for (const cat of flat) {
    const node = nodeMap.get(cat._id);
    if (cat.parentId && nodeMap.has(cat.parentId) && cat.parentId !== cat._id) {
      nodeMap.get(cat.parentId).children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
};

const rewriteContentResourceUrls = (html) => {
  if (typeof html !== "string" || !html) return "";
  return html.replace(
    /(\b(?:src|poster)\s*=\s*)(["'])(\/?uploads\/[^"']+)\2/gi,
    (_, attr, quote, path) => `${attr}${quote}${resourceUrl(path)}${quote}`
  );
};

/**
 * Chuẩn hóa 1 bài viết Blog về cấu trúc thống nhất giữa backend & mockdata
 */
export const normalizePost = (raw, options = {}) => {
  if (!raw || typeof raw !== "object") return null;

  const { categoryLookup = [], defaultIsHtml = true } = options;

  const title = safeString(raw.title);
  const slug = safeString(raw.slug) || slugifyVietnamese(title);
  const _id = safeString(raw._id || raw.id) || (slug ? `post-${slug}` : "");
  if (!title && !slug && !_id) return null;

  const summary = safeString(raw.summary || raw.excerpt);
  const rawContent = typeof raw.content === "string" ? raw.content : "";
  // Chỉ coi là HTML đã làm sạch khi dữ liệu xuất phát từ backend (BLOG_PAGE hoặc get_post_by_slug)
  const isHtmlContent =
    typeof raw.isHtmlContent === "boolean" ? raw.isHtmlContent : Boolean(defaultIsHtml);
  const content = isHtmlContent ? rewriteContentResourceUrls(rawContent) : rawContent;

  const rawPath = safeString(raw.path);
  const path = rawPath || (slug ? `/blog/${slug}` : "/blog");
  const url = safeString(raw.url);

  const thumbnail = resourceUrl(raw.thumbnail || raw.image || "");
  const tags = normalizeTags(raw.tags);

  const publishedAt = parseBlogDateToIso(raw.publishedAt || raw.date);
  const updatedAt = parseBlogDateToIso(raw.updatedAt) || publishedAt;
  const displayDate = formatBlogDate(raw.publishedAt || raw.date || updatedAt);
  const viewCount = safeNonNegativeInt(raw.viewCount, 0);
  const readTime = safeString(raw.readTime);

  // Chuẩn hóa danh mục bài viết
  let categories = [];
  if (Array.isArray(raw.categories) && raw.categories.length > 0) {
    categories = raw.categories
      .map((catItem) => {
        if (catItem && typeof catItem === "object") {
          return normalizeCategory(catItem);
        }
        const key = safeString(catItem);
        if (!key) return null;
        const matched = categoryLookup.find(
          (c) => c._id === key || c.slug === key || c.name.toLowerCase() === key.toLowerCase()
        );
        return (
          matched ||
          normalizeCategory({
            _id: `cat-${slugifyVietnamese(key)}`,
            name: key,
            slug: slugifyVietnamese(key),
          })
        );
      })
      .filter(Boolean);
  } else if (safeString(raw.category)) {
    const catName = safeString(raw.category);
    const catSlug = slugifyVietnamese(catName);
    const matched = categoryLookup.find(
      (c) => c.slug === catSlug || c.name.toLowerCase() === catName.toLowerCase()
    );
    const resolved =
      matched ||
      normalizeCategory({
        _id: `cat-${catSlug}`,
        name: catName,
        slug: catSlug,
        path: `/blog/category/${catSlug}`,
      });
    if (resolved) categories = [resolved];
  }

  return {
    _id,
    id: _id,
    lang: DEFAULT_BLOG_LANG,
    title: title || slug,
    slug,
    summary,
    content,
    isHtmlContent,
    path,
    url,
    thumbnail,
    image: thumbnail,
    tags,
    publishedAt,
    updatedAt,
    displayDate,
    viewCount,
    readTime,
    categories,
    category: categories[0]?.name || safeString(raw.category),
  };
};

/**
 * Chuẩn hóa kết quả danh sách phân trang bài viết
 */
export const normalizePostsResult = (rawResult, options = {}) => {
  const { fallbackLimit = DEFAULT_POSTS_PER_PAGE, categoryLookup = [], source = "backend" } = options;

  if (!rawResult || typeof rawResult !== "object" || !Array.isArray(rawResult.docs)) {
    return null;
  }

  const docs = rawResult.docs
    .map((item) => normalizePost(item, { categoryLookup, defaultIsHtml: source === "backend" }))
    .filter(Boolean);

  const total = safeNonNegativeInt(rawResult.total, docs.length);
  const limit = clampLimit(rawResult.limit, fallbackLimit);
  const page = clampPage(rawResult.page);
  const computedPages = total > 0 ? Math.ceil(total / limit) : 0;
  const pages = safeNonNegativeInt(rawResult.pages, computedPages);

  return {
    docs,
    total,
    page,
    limit,
    pages,
    lang: DEFAULT_BLOG_LANG,
    source,
    isEmpty: docs.length === 0,
    error: null,
  };
};

/**
 * Kiểm tra trạng thái khả dụng của Blog Backend
 */
export const getBlogBackendStatus = () => {
  const modules = getTemplateModules();
  if (Array.isArray(modules) && !modules.includes("blog")) {
    return { available: false, reason: "MODULE_NOT_ENABLED" };
  }

  if (!getPublicKey()) {
    return { available: false, reason: "MISSING_PUBLIC_KEY" };
  }

  if (disabledModulePublicKey && disabledModulePublicKey === getPublicKey()) {
    return { available: false, reason: "MODULE_NOT_ENABLED" };
  }

  return { available: true, reason: "OK" };
};

/**
 * Đọc cấu hình Blog mockdata từ template.json qua adapter clientData
 */
export const getMockBlogSettings = async () => {
  try {
    const settings = await getClientData("blog_settings", false, {
      pageName: "Blog",
      layoutName: "Blog",
    });

    const postsPerPage = clampLimit(
      settings && typeof settings === "object" ? settings.postsPerPage : DEFAULT_POSTS_PER_PAGE,
      DEFAULT_POSTS_PER_PAGE
    );

    return {
      defaultLang: DEFAULT_BLOG_LANG,
      languages: [DEFAULT_BLOG_LANG],
      postsPerPage,
    };
  } catch {
    return {
      defaultLang: DEFAULT_BLOG_LANG,
      languages: [DEFAULT_BLOG_LANG],
      postsPerPage: DEFAULT_POSTS_PER_PAGE,
    };
  }
};

/**
 * Đọc danh sách danh mục mockdata từ template.json (ưu tiên Blog.blog_categories, tái sử dụng Articles.articles_categories)
 */
export const getMockBlogCategories = async () => {
  try {
    const [blogCategories, articleCategories] = await Promise.all([
      getClientData("blog_categories", false, { pageName: "Blog", layoutName: "Blog" }),
      getClientData("articles_categories", false, { pageName: "Home", layoutName: "Articles" }),
    ]);

    if (Array.isArray(blogCategories) && blogCategories.length > 0) {
      return normalizeCategories(blogCategories);
    }

    if (Array.isArray(articleCategories) && articleCategories.length > 0) {
      const derived = articleCategories
        .filter((name) => typeof name === "string" && name.trim() && name.trim() !== "Tất cả")
        .map((name, index) => {
          const slug = slugifyVietnamese(name);
          return {
            _id: `cat-${slug}`,
            parentId: "",
            order: index + 1,
            name: name.trim(),
            slug,
            description: "",
            path: `/blog/category/${slug}`,
            url: "",
          };
        });
      return normalizeCategories(derived);
    }
  } catch (error) {
    console.warn("Không thể đọc mock danh mục Blog từ template.json:", error);
  }

  return [];
};

/**
 * Đọc danh sách bài viết mockdata từ template.json (tái sử dụng Articles.articles_items)
 */
export const getMockBlogPosts = async () => {
  try {
    const [articlesItems, categories] = await Promise.all([
      getClientData("articles_items", false, { pageName: "Home", layoutName: "Articles" }),
      getMockBlogCategories(),
    ]);

    if (!Array.isArray(articlesItems)) return [];

    const normalized = articlesItems
      .map((item) =>
        normalizePost(item, {
          categoryLookup: categories,
          defaultIsHtml: false,
        })
      )
      .filter(Boolean);

    // Sắp xếp mới nhất trước (khớp quy ước newest first của backend)
    return normalized.sort((a, b) => {
      const timeA = a.publishedAt ? Date.parse(a.publishedAt) : 0;
      const timeB = b.publishedAt ? Date.parse(b.publishedAt) : 0;
      return timeB - timeA;
    });
  } catch (error) {
    console.warn("Không thể đọc mock bài viết Blog từ template.json:", error);
    return [];
  }
};

/**
 * Truy vấn lọc, tìm kiếm và phân trang trên dữ liệu mockdata đã chuẩn hóa
 */
const queryMockPosts = async ({
  page = 1,
  limit = DEFAULT_POSTS_PER_PAGE,
  categoryId = "",
  categorySlug = "",
  tag = "",
  search = "",
} = {}) => {
  const allPosts = await getMockBlogPosts();
  const safeLimit = clampLimit(limit, DEFAULT_POSTS_PER_PAGE);
  const safePage = clampPage(page);

  const normalizedCatId = safeString(categoryId);
  const normalizedCatSlug = safeString(categorySlug).toLowerCase();
  const normalizedTag = safeString(tag).toLowerCase();
  const normalizedSearch = safeString(search).toLowerCase();

  const filtered = allPosts.filter((post) => {
    if (normalizedCatId) {
      const hasCatId = post.categories.some((c) => c._id === normalizedCatId);
      if (!hasCatId) return false;
    }

    if (normalizedCatSlug) {
      const hasCatSlug = post.categories.some((c) => c.slug.toLowerCase() === normalizedCatSlug);
      if (!hasCatSlug) return false;
    }

    if (normalizedTag) {
      const hasTag = post.tags.some((t) => t.toLowerCase() === normalizedTag);
      if (!hasTag) return false;
    }

    if (normalizedSearch) {
      const haystack = [post.title, post.summary, post.content, post.category, ...post.tags]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(normalizedSearch)) return false;
    }

    return true;
  });

  const total = filtered.length;
  const pages = total > 0 ? Math.ceil(total / safeLimit) : 0;
  const effectivePage = pages > 0 ? Math.min(safePage, pages) : 1;
  const start = (effectivePage - 1) * safeLimit;
  const docs = filtered.slice(start, start + safeLimit);

  return {
    docs,
    total,
    page: effectivePage,
    limit: safeLimit,
    pages,
    lang: DEFAULT_BLOG_LANG,
    source: "mock",
    isEmpty: docs.length === 0,
    error: null,
  };
};

/**
 * Wrapper gọi Blog API trực tiếp và tự ghi nhớ khi backend báo MODULE_NOT_ENABLED
 */
export const blogApi = async (path, body = {}) => {
  try {
    return await blogApiRequest(path, body);
  } catch (error) {
    if (error instanceof BlogApiError && error.code === "MODULE_NOT_ENABLED") {
      markBlogModuleDisabled();
    }
    throw error;
  }
};

/**
 * Phân giải dữ liệu trang Blog hiện tại từ window.BLOG_PAGE (ưu tiên) hoặc pathname local/fallback
 * Luôn nhận diện route /blog* kể cả khi module chưa mở (window.BLOG_PAGE === null) để hiển thị mockdata.
 */
export const resolveBlogPageState = (pathnameInput) => {
  const blogPage = getWindowBlogPage();
  const pathname =
    typeof pathnameInput === "string"
      ? pathnameInput
      : typeof window !== "undefined"
        ? window.location.pathname
        : "/";
  const pathCatMatch = pathname.match(BLOG_ROUTE_REGEX.category);
  const pathPostMatch = pathname.match(BLOG_ROUTE_REGEX.post);
  const fallbackSlugFromPath = pathCatMatch
    ? decodeURIComponent(pathCatMatch[1])
    : pathPostMatch
      ? decodeURIComponent(pathPostMatch[1])
      : "";

  if (blogPage && typeof blogPage === "object") {
    if (blogPage.notFound) {
      return {
        isBlogPage: true,
        notFound: true,
        type: "notFound",
        lang: DEFAULT_BLOG_LANG,
        slug: safeString(blogPage.slug) || fallbackSlugFromPath,
        seo: null,
        source: "backend",
      };
    }

    if (blogPage.type === "post") {
      const post = normalizePost(blogPage.post, { defaultIsHtml: true });
      return {
        isBlogPage: true,
        notFound: !post,
        type: post ? "post" : "notFound",
        lang: DEFAULT_BLOG_LANG,
        slug: safeString(blogPage.slug || post?.slug) || fallbackSlugFromPath,
        post,
        seo: blogPage.seo || null,
        source: "backend",
      };
    }

    if (blogPage.type === "category") {
      const category = normalizeCategory(blogPage.category);
      return {
        isBlogPage: true,
        notFound: !category,
        type: category ? "category" : "notFound",
        lang: DEFAULT_BLOG_LANG,
        slug: safeString(blogPage.slug || category?.slug) || fallbackSlugFromPath,
        category,
        seo: blogPage.seo || null,
        source: "backend",
      };
    }

    if (blogPage.type === "list") {
      return {
        isBlogPage: true,
        notFound: false,
        type: "list",
        lang: DEFAULT_BLOG_LANG,
        slug: "",
        seo: blogPage.seo || null,
        source: "backend",
      };
    }
  }

  // Fallback nhận diện URL Blog khi chưa có window.BLOG_PAGE object (local dev/preview hoặc module chưa bật)
  if (BLOG_ROUTE_REGEX.list.test(pathname)) {
    return {
      isBlogPage: true,
      notFound: false,
      type: "list",
      lang: DEFAULT_BLOG_LANG,
      slug: "",
      seo: null,
      source: "local",
    };
  }

  if (pathCatMatch) {
    return {
      isBlogPage: true,
      notFound: false,
      type: "category",
      lang: DEFAULT_BLOG_LANG,
      slug: decodeURIComponent(pathCatMatch[1]),
      category: null,
      seo: null,
      source: "local",
    };
  }

  if (pathPostMatch) {
    return {
      isBlogPage: true,
      notFound: false,
      type: "post",
      lang: DEFAULT_BLOG_LANG,
      slug: decodeURIComponent(pathPostMatch[1]),
      post: null,
      seo: null,
      source: "local",
    };
  }

  return {
    isBlogPage: false,
    notFound: false,
    type: null,
    lang: DEFAULT_BLOG_LANG,
    source: blogPage === null ? "backend" : "local",
  };
};

/**
 * 1. Lấy cấu hình Blog (get_blog_setting)
 */
export const getBlogSetting = async () => {
  const mockSettings = await getMockBlogSettings();
  const status = getBlogBackendStatus();

  if (!status.available) {
    return { ...mockSettings, source: "mock", error: status.reason };
  }

  try {
    const data = await blogApi("get_blog_setting", {});
    if (!data || typeof data !== "object") {
      return { ...mockSettings, source: "mock", error: "INVALID_RESPONSE" };
    }

    return {
      defaultLang: DEFAULT_BLOG_LANG,
      languages: [DEFAULT_BLOG_LANG],
      postsPerPage: clampLimit(data.postsPerPage, mockSettings.postsPerPage),
      source: "backend",
      error: null,
    };
  } catch (error) {
    const code = error instanceof BlogApiError ? error.code : "BLOG_API_ERROR";
    return { ...mockSettings, source: "mock", error: code };
  }
};

/**
 * Kiểm tra backend đã có bài viết xuất bản nào hay chưa (phân biệt data chưa có vs lọc/slug không khớp)
 */
const checkBackendHasAnyPosts = async () => {
  const cached = getCachedBackendPostsPresence();
  if (cached !== null) return cached;

  const status = getBlogBackendStatus();
  if (!status.available) {
    return false;
  }

  try {
    const data = await blogApi("get_published_posts", {
      lang: DEFAULT_BLOG_LANG,
      page: 1,
      limit: 1,
    });
    const normalized = normalizePostsResult(data, {
      fallbackLimit: 1,
      source: "backend",
    });
    const hasData = Boolean(
      normalized && (normalized.total > 0 || normalized.docs.length > 0)
    );
    recordBackendPostsPresence(hasData);
    return hasData;
  } catch {
    return false;
  }
};

/**
 * 2. Lấy danh sách danh mục Blog (get_categories) - luôn dùng lang: "vi"
 * Nếu module chưa mở hoặc backend chưa có dữ liệu -> fallback mockdata.
 */
export const getBlogCategories = async () => {
  const status = getBlogBackendStatus();

  if (!status.available) {
    const mockCats = await getMockBlogCategories();
    return {
      categories: mockCats,
      tree: buildCategoryTree(mockCats),
      source: "mock",
      isEmpty: mockCats.length === 0,
      error: status.reason,
    };
  }

  try {
    const data = await blogApi("get_categories", { lang: DEFAULT_BLOG_LANG });
    if (!Array.isArray(data)) {
      throw new BlogApiError("INVALID_RESPONSE", "Danh sách danh mục không đúng định dạng mảng.");
    }

    const categories = normalizeCategories(data);
    if (categories.length === 0) {
      const hasBackendPosts = await checkBackendHasAnyPosts();
      if (!hasBackendPosts) {
        const mockCats = await getMockBlogCategories();
        return {
          categories: mockCats,
          tree: buildCategoryTree(mockCats),
          source: "mock",
          isEmpty: mockCats.length === 0,
          error: null,
        };
      }
    }

    return {
      categories,
      tree: buildCategoryTree(categories),
      source: "backend",
      isEmpty: categories.length === 0,
      error: null,
    };
  } catch (error) {
    const code = error instanceof BlogApiError ? error.code : "BLOG_API_ERROR";
    const mockCats = await getMockBlogCategories();
    return {
      categories: mockCats,
      tree: buildCategoryTree(mockCats),
      source: "mock",
      isEmpty: mockCats.length === 0,
      error: code,
    };
  }
};

/**
 * 3. Lấy thông tin danh mục theo slug (get_category_by_slug) - ưu tiên window.BLOG_PAGE
 */
export const getBlogCategoryBySlug = async (slug) => {
  const cleanSlug = safeString(slug);
  if (!cleanSlug) {
    return {
      category: null,
      seo: null,
      notFound: true,
      source: "mock",
      error: "CATEGORY_NOT_FOUND",
    };
  }

  // Ưu tiên dữ liệu window.BLOG_PAGE nếu trùng slug
  const blogPage = getWindowBlogPage();
  if (blogPage && typeof blogPage === "object" && blogPage.type === "category") {
    const pageCategory = normalizeCategory(blogPage.category);
    if (pageCategory && (pageCategory.slug === cleanSlug || safeString(blogPage.slug) === cleanSlug)) {
      return {
        category: pageCategory,
        seo: blogPage.seo || null,
        notFound: false,
        source: "backend",
        error: null,
      };
    }
  }

  const status = getBlogBackendStatus();
  if (status.available) {
    try {
      const data = await blogApi("get_category_by_slug", {
        lang: DEFAULT_BLOG_LANG,
        slug: cleanSlug,
      });
      const category = normalizeCategory(data?.category);
      if (!category) {
        const mockCats = await getMockBlogCategories();
        const matchedMock = mockCats.find((c) => c.slug === cleanSlug) || null;
        if (matchedMock && !(await checkBackendHasAnyPosts())) {
          return {
            category: matchedMock,
            seo: null,
            notFound: false,
            source: "mock",
            error: "CATEGORY_NOT_FOUND",
          };
        }
        return {
          category: null,
          seo: null,
          notFound: true,
          source: "backend",
          error: "CATEGORY_NOT_FOUND",
        };
      }
      return {
        category,
        seo: data?.seo || null,
        notFound: false,
        source: "backend",
        error: null,
      };
    } catch (error) {
      const code = error instanceof BlogApiError ? error.code : "BLOG_API_ERROR";
      if (code === "CATEGORY_NOT_FOUND") {
        const mockCats = await getMockBlogCategories();
        const matchedMock = mockCats.find((c) => c.slug === cleanSlug) || null;
        if (matchedMock && !(await checkBackendHasAnyPosts())) {
          return {
            category: matchedMock,
            seo: null,
            notFound: false,
            source: "mock",
            error: code,
          };
        }
        return {
          category: null,
          seo: null,
          notFound: true,
          source: "backend",
          error: code,
        };
      }
      // Lỗi kết nối hoặc MODULE_NOT_ENABLED -> fallback mockdata
      const mockCats = await getMockBlogCategories();
      const matched = mockCats.find((c) => c.slug === cleanSlug) || null;
      return {
        category: matched,
        seo: null,
        notFound: !matched,
        source: "mock",
        error: code,
      };
    }
  }

  const mockCats = await getMockBlogCategories();
  const matched = mockCats.find((c) => c.slug === cleanSlug) || null;
  return {
    category: matched,
    seo: null,
    notFound: !matched,
    source: "mock",
    error: status.reason,
  };
};

/**
 * 4. Lấy danh sách bài viết đã xuất bản (get_published_posts)
 * Nếu module chưa mở, API lỗi hoặc backend chưa có bài viết nào -> fallback mockdata.
 * Nếu backend đã có bài viết thật -> dùng dữ liệu backend.
 */
export const getPublishedPosts = async (params = {}) => {
  const {
    page = 1,
    limit = DEFAULT_POSTS_PER_PAGE,
    categoryId = "",
    categorySlug = "",
    tag = "",
    search = "",
  } = params;

  const safePage = clampPage(page);
  const safeLimit = clampLimit(limit, DEFAULT_POSTS_PER_PAGE);
  const status = getBlogBackendStatus();

  if (!status.available) {
    const mockRes = await queryMockPosts({
      page: safePage,
      limit: safeLimit,
      categoryId,
      categorySlug,
      tag,
      search,
    });
    return { ...mockRes, error: status.reason };
  }

  const hasFilter = Boolean(
    safeString(categoryId) || safeString(categorySlug) || safeString(tag) || safeString(search)
  );

  const body = {
    lang: DEFAULT_BLOG_LANG,
    page: safePage,
    limit: safeLimit,
  };
  if (safeString(categoryId)) body.categoryId = safeString(categoryId);
  if (safeString(categorySlug)) body.categorySlug = safeString(categorySlug);
  if (safeString(tag)) body.tag = safeString(tag);
  if (safeString(search)) body.search = safeString(search);

  try {
    const data = await blogApi("get_published_posts", body);
    const normalized = normalizePostsResult(data, {
      fallbackLimit: safeLimit,
      source: "backend",
    });

    if (!normalized) {
      throw new BlogApiError("INVALID_RESPONSE", "Dữ liệu danh sách bài viết từ API không hợp lệ.");
    }

    const hasDocs = normalized.docs.length > 0;
    if (!hasFilter) {
      recordBackendPostsPresence(hasDocs || normalized.total > 0);
    }

    if (!hasDocs) {
      if (!hasFilter) {
        const mockRes = await queryMockPosts({
          page: safePage,
          limit: safeLimit,
          categoryId,
          categorySlug,
          tag,
          search,
        });
        return { ...mockRes, error: null };
      }

      const hasBackendPosts = await checkBackendHasAnyPosts();
      if (!hasBackendPosts) {
        const mockRes = await queryMockPosts({
          page: safePage,
          limit: safeLimit,
          categoryId,
          categorySlug,
          tag,
          search,
        });
        return { ...mockRes, error: null };
      }
    }

    return normalized;
  } catch (error) {
    const code = error instanceof BlogApiError ? error.code : "BLOG_API_ERROR";

    if (code === "CATEGORY_NOT_FOUND") {
      const hasBackendPosts = await checkBackendHasAnyPosts();
      if (hasBackendPosts) {
        return {
          docs: [],
          total: 0,
          page: 1,
          limit: safeLimit,
          pages: 0,
          lang: DEFAULT_BLOG_LANG,
          source: "backend",
          isEmpty: true,
          error: code,
        };
      }
    }

    // API lỗi, MODULE_NOT_ENABLED hoặc backend chưa có data -> fallback mockdata
    const mockRes = await queryMockPosts({
      page: safePage,
      limit: safeLimit,
      categoryId,
      categorySlug,
      tag,
      search,
    });
    return { ...mockRes, error: code };
  }
};

/**
 * 5. Lấy chi tiết bài viết theo slug (get_post_by_slug) - ưu tiên window.BLOG_PAGE
 * Nếu module chưa mở hoặc backend chưa có bài viết -> luôn tra cứu tiếp trong mockdata.
 */
export const getBlogPostBySlug = async (slug, options = {}) => {
  const cleanSlug = safeString(slug);
  if (!cleanSlug) {
    return {
      post: null,
      seo: null,
      notFound: true,
      source: "mock",
      error: "POST_NOT_FOUND",
    };
  }

  // Ưu tiên sử dụng trực tiếp window.BLOG_PAGE khi server đã render sẵn
  const blogPage = getWindowBlogPage();
  if (blogPage && typeof blogPage === "object" && blogPage.type === "post") {
    const pagePost = normalizePost(blogPage.post, { defaultIsHtml: true });
    if (pagePost && (pagePost.slug === cleanSlug || safeString(blogPage.slug) === cleanSlug)) {
      return {
        post: pagePost,
        seo: blogPage.seo || null,
        notFound: false,
        source: "backend",
        error: null,
      };
    }
  }

  const status = getBlogBackendStatus();
  if (status.available) {
    try {
      const body = { lang: DEFAULT_BLOG_LANG, slug: cleanSlug };
      if (options.countView !== undefined) {
        body.countView = options.countView;
      }

      const data = await blogApi("get_post_by_slug", body);
      const post = normalizePost(data?.post, { defaultIsHtml: true });
      if (!post) {
        const mockPosts = await getMockBlogPosts();
        const matchedMock = mockPosts.find((p) => p.slug === cleanSlug) || null;
        if (matchedMock && !(await checkBackendHasAnyPosts())) {
          return {
            post: matchedMock,
            seo: null,
            notFound: false,
            source: "mock",
            error: "POST_NOT_FOUND",
          };
        }
        return {
          post: null,
          seo: null,
          notFound: true,
          source: "backend",
          error: "POST_NOT_FOUND",
        };
      }

      return {
        post,
        seo: data?.seo || null,
        notFound: false,
        source: "backend",
        error: null,
      };
    } catch (error) {
      const code = error instanceof BlogApiError ? error.code : "BLOG_API_ERROR";
      if (code === "POST_NOT_FOUND") {
        const mockPosts = await getMockBlogPosts();
        const matchedMock = mockPosts.find((p) => p.slug === cleanSlug) || null;
        if (matchedMock && !(await checkBackendHasAnyPosts())) {
          return {
            post: matchedMock,
            seo: null,
            notFound: false,
            source: "mock",
            error: code,
          };
        }
        return {
          post: null,
          seo: null,
          notFound: true,
          source: "backend",
          error: code,
        };
      }

      const mockPosts = await getMockBlogPosts();
      const matched = mockPosts.find((p) => p.slug === cleanSlug) || null;
      return {
        post: matched,
        seo: null,
        notFound: !matched,
        source: "mock",
        error: code,
      };
    }
  }

  const mockPosts = await getMockBlogPosts();
  const matched = mockPosts.find((p) => p.slug === cleanSlug) || null;
  return {
    post: matched,
    seo: null,
    notFound: !matched,
    source: "mock",
    error: status.reason,
  };
};

/**
 * Tiện ích đọc nội dung UI quản trị của Blog từ template.json / window.DATA theo đúng scope
 */
const nonEmptyLabel = (value, fallback) => {
  const s = safeString(value);
  return s || fallback;
};

export const getBlogUiConfig = async () => {
  const [
    [
      title,
      subtitle,
      breadcrumbHomeLabel,
      breadcrumbBlogLabel,
      allCategoriesLabel,
      searchPlaceholder,
      searchButtonLabel,
      searchResultPrefix,
      searchClearLabel,
      emptyText,
      blogCategoryEmptyText,
      searchEmptyText,
      errorText,
      retryLabel,
      notFoundBadge,
      notFoundTitle,
      notFoundMessage,
      backHomeLabel,
      backBlogLabel,
      readMoreLabel,
      paginationPrevLabel,
      paginationNextLabel,
    ],
    [categoryPageEmptyText, categoryBackLabel],
    [
      postBadge,
      postPublishedLabel,
      postUpdatedLabel,
      postViewsLabel,
      postTagsLabel,
      relatedTitle,
      ctaTitle,
      ctaSubtitle,
      ctaButton,
    ],
  ] = await Promise.all([
    getClientDataValues(
      [
        "blog_title",
        "blog_subtitle",
        "blog_breadcrumb_home_label",
        "blog_breadcrumb_blog_label",
        "blog_all_categories_label",
        "blog_search_placeholder",
        "blog_search_button_label",
        "blog_search_result_prefix",
        "blog_search_clear_label",
        "blog_empty_text",
        "blog_category_empty_text",
        "blog_search_empty_text",
        "blog_error_text",
        "blog_retry_label",
        "blog_not_found_badge",
        "blog_not_found_title",
        "blog_not_found_message",
        "blog_back_home_label",
        "blog_back_blog_label",
        "blog_read_more_label",
        "blog_pagination_prev_label",
        "blog_pagination_next_label",
      ],
      { pageName: "Blog", layoutName: "Blog" }
    ),
    getClientDataValues(
      [
        "blog_category_empty_text",
        "blog_category_back_label",
      ],
      { pageName: "BlogCategory", layoutName: "BlogCategory" }
    ),
    getClientDataValues(
      [
        "blog_post_badge",
        "blog_post_published_label",
        "blog_post_updated_label",
        "blog_post_views_label",
        "blog_post_tags_label",
        "blog_post_related_title",
        "blog_post_cta_title",
        "blog_post_cta_subtitle",
        "blog_post_cta_button",
      ],
      { pageName: "BlogPost", layoutName: "BlogPost" }
    ),
  ]);

  return {
    title: nonEmptyLabel(title, "Kiến thức & báo giá cửa nhôm kính"),
    subtitle: nonEmptyLabel(
      subtitle,
      "Tổng hợp kinh nghiệm thi công, cách nhận biết vật tư chính hãng và bảng giá cửa nhôm kính cập nhật mới nhất."
    ),
    breadcrumbHomeLabel: nonEmptyLabel(breadcrumbHomeLabel, "Trang chủ"),
    breadcrumbBlogLabel: nonEmptyLabel(breadcrumbBlogLabel, "Blog"),
    allCategoriesLabel: nonEmptyLabel(allCategoriesLabel, "Tất cả bài viết"),
    searchPlaceholder: nonEmptyLabel(searchPlaceholder, "Tìm kiếm bài viết kỹ thuật, báo giá..."),
    searchButtonLabel: nonEmptyLabel(searchButtonLabel, "Tìm kiếm"),
    searchResultPrefix: nonEmptyLabel(searchResultPrefix, "Kết quả tìm kiếm cho:"),
    searchClearLabel: nonEmptyLabel(searchClearLabel, "Xóa bộ lọc tìm kiếm"),
    emptyText: nonEmptyLabel(emptyText, "Hiện chưa có bài viết nào được đăng tải."),
    categoryEmptyText: nonEmptyLabel(
      categoryPageEmptyText || blogCategoryEmptyText,
      "Chưa có bài viết nào trong danh mục này."
    ),
    categoryBackLabel: nonEmptyLabel(categoryBackLabel, "Tất cả bài viết"),
    searchEmptyText: nonEmptyLabel(
      searchEmptyText,
      "Không tìm thấy bài viết phù hợp với từ khóa của bạn."
    ),
    errorText: nonEmptyLabel(
      errorText,
      "Không thể tải dữ liệu bài viết lúc này. Vui lòng thử lại sau."
    ),
    retryLabel: nonEmptyLabel(retryLabel, "Thử tải lại"),
    notFoundBadge: nonEmptyLabel(notFoundBadge, "404 · Không tìm thấy nội dung"),
    notFoundTitle: nonEmptyLabel(notFoundTitle, "Không tìm thấy bài viết hoặc danh mục"),
    notFoundMessage: nonEmptyLabel(
      notFoundMessage,
      "Nội dung bạn đang tìm kiếm không tồn tại hoặc đã được gỡ bỏ."
    ),
    backHomeLabel: nonEmptyLabel(backHomeLabel, "Về trang chủ"),
    backBlogLabel: nonEmptyLabel(backBlogLabel, "Xem tất cả bài viết"),
    readMoreLabel: nonEmptyLabel(readMoreLabel, "Đọc chi tiết"),
    paginationPrevLabel: nonEmptyLabel(paginationPrevLabel, "Trước"),
    paginationNextLabel: nonEmptyLabel(paginationNextLabel, "Sau"),
    postBadge: nonEmptyLabel(postBadge, "Cẩm nang kỹ thuật PDTeam"),
    postPublishedLabel: nonEmptyLabel(postPublishedLabel, "Ngày đăng:"),
    postUpdatedLabel: nonEmptyLabel(postUpdatedLabel, "Cập nhật:"),
    postViewsLabel: nonEmptyLabel(postViewsLabel, "lượt xem"),
    postTagsLabel: nonEmptyLabel(postTagsLabel, "Từ khóa:"),
    relatedTitle: nonEmptyLabel(relatedTitle, "Bài viết liên quan"),
    ctaTitle: nonEmptyLabel(ctaTitle, "Cần tư vấn thiết kế & báo giá cho công trình của bạn?"),
    ctaSubtitle: nonEmptyLabel(
      ctaSubtitle,
      "Đội ngũ kỹ thuật PDTeam sẵn sàng đo đạc và lên dự toán chi tiết miễn phí."
    ),
    ctaButton: nonEmptyLabel(ctaButton, "Nhận dự toán"),
  };
};
