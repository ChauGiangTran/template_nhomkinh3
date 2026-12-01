import React, { useEffect, useState, useCallback } from "react";
import { resourceUrl } from "../utils/clientData";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Eye,
  FolderOpen,
  Home,
  RefreshCw,
  Search,
  Tag,
  AlertCircle,
  BookOpen,
} from "lucide-react";
import {
  DEFAULT_POSTS_PER_PAGE,
  formatBlogDate,
  getBlogCategories,
  getBlogCategoryBySlug,
  getBlogPostBySlug,
  getBlogSetting,
  getBlogUiConfig,
  getPublishedPosts,
} from "../utils/blogData";

const buildPageHref = (pageNum, searchQuery = "", basePathOverride = "") => {
  const params = new URLSearchParams();
  if (searchQuery && searchQuery.trim()) {
    params.set("q", searchQuery.trim());
  }
  if (pageNum > 1) {
    params.set("page", String(pageNum));
  }
  const qs = params.toString();
  const fallbackPath = typeof window !== "undefined" ? window.location.pathname || "/blog" : "/blog";
  const basePath = basePathOverride || fallbackPath;
  return qs ? `${basePath}?${qs}` : basePath;
};

function BlogCardSkeleton() {
  return (
    <div className="bg-white rounded-lg border border-brand-200 overflow-hidden shadow-sm animate-pulse flex flex-col justify-between">
      <div>
        <div className="aspect-[16/10] bg-brand-200" />
        <div className="p-5 space-y-3">
          <div className="h-3 w-24 bg-brand-200 rounded" />
          <div className="h-5 w-full bg-brand-200 rounded" />
          <div className="h-5 w-3/4 bg-brand-200 rounded" />
          <div className="h-3.5 w-full bg-brand-100 rounded" />
          <div className="h-3.5 w-5/6 bg-brand-100 rounded" />
        </div>
      </div>
      <div className="px-5 py-4 border-t border-brand-100 flex justify-between">
        <div className="h-3.5 w-20 bg-brand-100 rounded" />
        <div className="h-3.5 w-20 bg-brand-200 rounded" />
      </div>
    </div>
  );
}

function BlogDetailSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse space-y-6">
      <div className="h-4 w-56 bg-brand-200 rounded" />
      <div className="h-9 w-4/5 bg-brand-200 rounded" />
      <div className="h-4 w-64 bg-brand-100 rounded" />
      <div className="aspect-[16/9] w-full bg-brand-200 rounded-lg" />
      <div className="space-y-3 pt-4">
        <div className="h-4 w-full bg-brand-100 rounded" />
        <div className="h-4 w-full bg-brand-100 rounded" />
        <div className="h-4 w-5/6 bg-brand-100 rounded" />
        <div className="h-4 w-3/4 bg-brand-100 rounded" />
      </div>
    </div>
  );
}

function PostCard({ post, readMoreLabel }) {
  const thumbSrc = resourceUrl(post.thumbnail || post.image || "");

  return (
    <article className="bg-white rounded-lg border border-brand-200 overflow-hidden shadow-sm hover:shadow-lg hover:border-brand-400 transition-all duration-300 flex flex-col justify-between group">
      <div>
        <a
          href={post.path}
          className="block relative aspect-[16/10] overflow-hidden bg-brand-900 focus-visible:ring-2 focus-visible:ring-white"
        >
          {thumbSrc ? (
            <img
              src={thumbSrc}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-brand-800 text-brand-400">
              <BookOpen className="w-10 h-10" aria-hidden="true" />
            </div>
          )}
          {post.category && (
            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded text-accent-800 bg-accent-100/95 text-xs font-semibold shadow-sm">
              {post.category}
            </span>
          )}
        </a>

        <div className="p-5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-brand-500 mb-2.5">
            {post.displayDate && (
              <time dateTime={post.publishedAt || undefined} className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{post.displayDate}</span>
              </time>
            )}
            {post.readTime && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{post.readTime}</span>
              </span>
            )}
          </div>

          <h2 className="text-lg font-semibold text-brand-900 mb-2 leading-snug group-hover:text-accent-700 transition-colors line-clamp-2">
            <a href={post.path} className="hover:underline focus-visible:outline-none">
              {post.title}
            </a>
          </h2>

          {post.summary && (
            <p className="text-sm text-brand-600 leading-relaxed line-clamp-3">{post.summary}</p>
          )}

          {Array.isArray(post.tags) && post.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.tags.slice(0, 3).map((tagItem, idx) => (
                <span
                  key={`${tagItem}-${idx}`}
                  className="px-2 py-0.5 rounded bg-brand-100 text-brand-700 text-[11px] font-medium"
                >
                  #{tagItem}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-4 flex items-center justify-between border-t border-brand-100 mt-auto">
        <a
          href={post.path}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-accent-700 hover:text-accent-800 transition-colors group/btn"
        >
          <span>{readMoreLabel}</span>
          <ChevronRight
            className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-200"
            aria-hidden="true"
          />
        </a>
      </div>
    </article>
  );
}

export default function BlogPage({ blogState }) {
  const initialParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const initialPage = Math.max(1, Number(initialParams.get("page")) || 1);
  const initialQuery = initialParams.get("q") || "";

  const [uiConfig, setUiConfig] = useState({
    title: "Kiến thức & báo giá cửa nhôm kính",
    subtitle:
      "Tổng hợp kinh nghiệm thi công, cách nhận biết vật tư chính hãng và bảng giá cửa nhôm kính cập nhật mới nhất.",
    breadcrumbHomeLabel: "Trang chủ",
    breadcrumbBlogLabel: "Blog",
    allCategoriesLabel: "Tất cả bài viết",
    searchPlaceholder: "Tìm kiếm bài viết kỹ thuật, báo giá...",
    searchButtonLabel: "Tìm kiếm",
    searchResultPrefix: "Kết quả tìm kiếm cho:",
    searchClearLabel: "Xóa bộ lọc tìm kiếm",
    emptyText: "Hiện chưa có bài viết nào được đăng tải.",
    categoryEmptyText: "Chưa có bài viết nào trong danh mục này.",
    categoryBackLabel: "Tất cả bài viết",
    searchEmptyText: "Không tìm thấy bài viết phù hợp với từ khóa của bạn.",
    errorText: "Không thể tải dữ liệu bài viết lúc này. Vui lòng thử lại sau.",
    retryLabel: "Thử tải lại",
    notFoundBadge: "404 · Không tìm thấy nội dung",
    notFoundTitle: "Không tìm thấy bài viết hoặc danh mục",
    notFoundMessage: "Nội dung bạn đang tìm kiếm không tồn tại hoặc đã được gỡ bỏ.",
    backHomeLabel: "Về trang chủ",
    backBlogLabel: "Xem tất cả bài viết",
    readMoreLabel: "Đọc chi tiết",
    paginationPrevLabel: "Trước",
    paginationNextLabel: "Sau",
    postBadge: "Cẩm nang kỹ thuật PDTeam",
    postPublishedLabel: "Ngày đăng:",
    postUpdatedLabel: "Cập nhật:",
    postViewsLabel: "lượt xem",
    postTagsLabel: "Từ khóa:",
    relatedTitle: "Bài viết liên quan",
    ctaTitle: "Cần tư vấn thiết kế & báo giá cho công trình của bạn?",
    ctaSubtitle: "Đội ngũ kỹ thuật PDTeam sẵn sàng đo đạc và lên dự toán chi tiết miễn phí.",
    ctaButton: "Nhận dự toán",
  });

  const hasPreloadedPost = Boolean(blogState?.type === "post" && blogState?.post);
  const canTryMockFromNotFound = Boolean(blogState?.notFound && blogState?.slug);
  const hasPreloadedNotFound = Boolean(blogState?.notFound && !canTryMockFromNotFound);

  const [resolvedRouteType, setResolvedRouteType] = useState(blogState?.type || null);
  const [loading, setLoading] = useState(!(hasPreloadedPost || hasPreloadedNotFound));
  const [errorMessage, setErrorMessage] = useState("");
  const [notFound, setNotFound] = useState(hasPreloadedNotFound);
  const [categories, setCategories] = useState([]);
  const [categoryTree, setCategoryTree] = useState([]);
  const [activeCategory, setActiveCategory] = useState(blogState?.category || null);
  const [postsResult, setPostsResult] = useState({
    docs: [],
    total: 0,
    page: initialPage,
    limit: DEFAULT_POSTS_PER_PAGE,
    pages: 0,
    isEmpty: false,
    source: "backend",
  });
  const [postDetail, setPostDetail] = useState(blogState?.post || null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeSearch, setActiveSearch] = useState(initialQuery);
  const [postsPerPage, setPostsPerPage] = useState(DEFAULT_POSTS_PER_PAGE);

  const loadPageData = useCallback(
    async (searchTerm = activeSearch, pageNum = initialPage) => {
      const preloadedPost = blogState?.type === "post" && blogState?.post;
      if (!preloadedPost && !(blogState?.notFound && !blogState?.slug)) {
        setLoading(true);
      }
      setErrorMessage("");

      try {
        const config = await getBlogUiConfig();
        setUiConfig(config);

        let effectiveType = blogState?.type || null;
        let fallbackResolvedCategory = null;

        if (blogState?.notFound) {
          if (!blogState?.slug) {
            setNotFound(true);
            setLoading(false);
            return;
          }

          const pathname = typeof window !== "undefined" ? window.location.pathname : "";
          const isCategoryPath = /^\/blog\/category\/[^/]+\/?$/.test(pathname);
          if (isCategoryPath) {
            const catFallback = await getBlogCategoryBySlug(blogState.slug);
            if (!catFallback.notFound && catFallback.category) {
              effectiveType = "category";
              fallbackResolvedCategory = catFallback.category;
              setResolvedRouteType("category");
              setActiveCategory(catFallback.category);
            } else {
              setNotFound(true);
              setLoading(false);
              return;
            }
          } else {
            effectiveType = "post";
            setResolvedRouteType("post");
          }
        } else {
          setResolvedRouteType(effectiveType);
        }

        if (effectiveType === "post") {
          const slug = blogState.slug || blogState.post?.slug || "";
          const [postRes, catRes] = await Promise.all([
            blogState.post
              ? Promise.resolve({ post: blogState.post, notFound: false, source: blogState.source })
              : getBlogPostBySlug(slug),
            getBlogCategories(),
          ]);

          setCategories(catRes.categories || []);
          setCategoryTree(catRes.tree || []);

          if (postRes.notFound || !postRes.post) {
            setNotFound(true);
            setPostDetail(null);
            setLoading(false);
            return;
          }

          setNotFound(false);
          setPostDetail(postRes.post);

          // Tải tối đa 3 bài viết liên quan cùng danh mục (nếu có)
          const primaryCategory = postRes.post.categories?.[0];
          const relatedRes = await getPublishedPosts({
            page: 1,
            limit: 4,
            ...(primaryCategory?._id ? { categoryId: primaryCategory._id } : {}),
            ...(primaryCategory?.slug && !primaryCategory?._id
              ? { categorySlug: primaryCategory.slug }
              : {}),
          });

          const filteredRelated = (relatedRes.docs || [])
            .filter((item) => item.slug !== postRes.post.slug && item._id !== postRes.post._id)
            .slice(0, 3);
          setRelatedPosts(filteredRelated);
          setLoading(false);
          return;
        }

        // Trang danh sách (/blog) hoặc danh mục (/blog/category/:slug)
        const [settingRes, catRes] = await Promise.all([getBlogSetting(), getBlogCategories()]);
        const limit = settingRes.postsPerPage || DEFAULT_POSTS_PER_PAGE;
        setPostsPerPage(limit);
        setCategories(catRes.categories || []);
        setCategoryTree(catRes.tree || []);

        let resolvedCategory = blogState?.category || fallbackResolvedCategory || null;
        if (effectiveType === "category" && !resolvedCategory) {
          const catSlugRes = await getBlogCategoryBySlug(blogState.slug);
          if (catSlugRes.notFound || !catSlugRes.category) {
            setNotFound(true);
            setActiveCategory(null);
            setLoading(false);
            return;
          }
          resolvedCategory = catSlugRes.category;
        }

        setNotFound(false);
        setActiveCategory(resolvedCategory);

        const postsRes = await getPublishedPosts({
          page: pageNum,
          limit,
          categoryId: resolvedCategory?._id || "",
          categorySlug: resolvedCategory?.slug || "",
          search: searchTerm,
        });

        setPostsResult(postsRes);
        setLoading(false);
      } catch (err) {
        console.error("Lỗi khi tải trang Blog:", err);
        setErrorMessage("Không thể tải dữ liệu bài viết lúc này. Vui lòng thử lại sau.");
        setLoading(false);
      }
    },
    [blogState, activeSearch, initialPage]
  );

  useEffect(() => {
    loadPageData(initialQuery, initialPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blogState]);

  const isCategoryPage = Boolean(resolvedRouteType === "category" && activeCategory);
  const paginationBasePath = isCategoryPage && activeCategory?.path ? activeCategory.path : "/blog";

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    setActiveSearch(trimmed);

    if (typeof window !== "undefined") {
      const nextUrl = trimmed
        ? `${paginationBasePath}?q=${encodeURIComponent(trimmed)}`
        : paginationBasePath;
      window.history.replaceState({}, "", nextUrl);
    }

    loadPageData(trimmed, 1);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setActiveSearch("");
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", paginationBasePath);
    }
    loadPageData("", 1);
  };

  // Trạng thái 404 Not Found
  if (!loading && notFound) {
    return (
      <section className="py-16 lg:py-24 bg-brand-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg border border-brand-200 shadow-sm p-8 sm:p-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-accent-100 text-accent-800 text-xs font-semibold mb-4">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span>{uiConfig.notFoundBadge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-900 mb-3">
              {uiConfig.notFoundTitle}
            </h1>
            <p className="text-sm sm:text-base text-brand-600 mb-8 max-w-xl leading-relaxed">
              {uiConfig.notFoundMessage}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/blog"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-brand-900 hover:bg-brand-800 text-white text-sm font-bold transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{uiConfig.backBlogLabel}</span>
              </a>
              <a
                href="/"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border border-brand-300 bg-white hover:bg-brand-100 text-brand-800 text-sm font-semibold transition-colors"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>{uiConfig.backHomeLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Trạng thái lỗi tổng quát
  if (!loading && errorMessage) {
    return (
      <section className="py-16 lg:py-24 bg-brand-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white rounded-lg border border-red-200 shadow-sm p-8 sm:p-12">
            <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-bold text-brand-900 mb-2">
              {uiConfig.title}
            </h1>
            <p className="text-sm text-brand-600 mb-6">{errorMessage}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => loadPageData(activeSearch, initialPage)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-accent-500 hover:bg-accent-400 text-brand-950 font-bold text-sm cursor-pointer transition-colors"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{uiConfig.retryLabel}</span>
              </button>
              <a
                href="/blog"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-brand-300 text-brand-800 hover:bg-brand-100 text-sm font-semibold transition-colors"
              >
                <span>{uiConfig.backBlogLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Trang chi tiết bài viết (/blog/:slug)
  if (resolvedRouteType === "post") {
    if (loading) {
      return (
        <section className="bg-brand-50 min-h-[60vh]">
          <BlogDetailSkeleton />
        </section>
      );
    }

    if (!postDetail) return null;

    const primaryCategory = postDetail.categories?.[0] || null;
    const updatedDisplayDate = postDetail.updatedAt ? formatBlogDate(postDetail.updatedAt) : "";
    const showUpdatedDate = Boolean(
      updatedDisplayDate && updatedDisplayDate !== postDetail.displayDate
    );

    return (
      <article className="bg-brand-50 py-10 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-brand-600 mb-6"
          >
            <a href="/" className="hover:text-brand-900 inline-flex items-center gap-1 transition-colors">
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{uiConfig.breadcrumbHomeLabel}</span>
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
            <a href="/blog" className="hover:text-brand-900 transition-colors">
              {uiConfig.breadcrumbBlogLabel}
            </a>
            {primaryCategory && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
                <a href={primaryCategory.path} className="hover:text-brand-900 transition-colors">
                  {primaryCategory.name}
                </a>
              </>
            )}
          </nav>

          {/* Main Post Card */}
          <div className="bg-white rounded-lg border border-brand-200 shadow-sm overflow-hidden">
            <div className="p-6 sm:p-8 lg:p-10">
              {/* Category badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {postDetail.categories && postDetail.categories.length > 0 ? (
                  postDetail.categories.map((cat) => (
                    <a
                      key={cat._id || cat.slug}
                      href={cat.path}
                      className="px-2.5 py-1 rounded bg-accent-100 text-accent-800 hover:bg-accent-200 font-semibold text-xs transition-colors"
                    >
                      {cat.name}
                    </a>
                  ))
                ) : (
                  <span className="px-2.5 py-1 rounded bg-accent-100 text-accent-800 font-semibold text-xs">
                    {uiConfig.postBadge}
                  </span>
                )}
              </div>

              {/* Single H1 */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-900 leading-tight mb-4">
                {postDetail.title}
              </h1>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-brand-500 pb-6 mb-6 border-b border-brand-200">
                {postDetail.displayDate && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-accent-600" aria-hidden="true" />
                    <time dateTime={postDetail.publishedAt || undefined}>
                      {uiConfig.postPublishedLabel} {postDetail.displayDate}
                    </time>
                  </div>
                )}
                {showUpdatedDate && (
                  <div className="flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
                    <time dateTime={postDetail.updatedAt || undefined}>
                      {uiConfig.postUpdatedLabel} {updatedDisplayDate}
                    </time>
                  </div>
                )}
                {postDetail.readTime && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-accent-600" aria-hidden="true" />
                    <span>{postDetail.readTime}</span>
                  </div>
                )}
                {postDetail.viewCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-brand-400" aria-hidden="true" />
                    <span>{postDetail.viewCount} {uiConfig.postViewsLabel}</span>
                  </div>
                )}
              </div>

              {/* Cover Thumbnail */}
              {resourceUrl(postDetail.thumbnail || postDetail.image || "") && (
                <div className="rounded-lg overflow-hidden border border-brand-200 mb-6 bg-brand-900">
                  <img
                    src={resourceUrl(postDetail.thumbnail || postDetail.image || "")}
                    alt={postDetail.title}
                    className="w-full max-h-[480px] object-cover"
                    loading="eager"
                  />
                </div>
              )}

              {/* Summary */}
              {postDetail.summary && (
                <div className="p-4 sm:p-5 rounded bg-brand-50 border-l-4 border-accent-600 mb-6 text-sm sm:text-base font-medium text-brand-800 leading-relaxed">
                  {postDetail.summary}
                </div>
              )}

              {/* Body Content: chỉ dùng dangerouslySetInnerHTML với HTML đã làm sạch từ backend */}
              {postDetail.isHtmlContent ? (
                <div
                  className="blog-content"
                  dangerouslySetInnerHTML={{ __html: postDetail.content }}
                />
              ) : (
                <div className="blog-content space-y-4">
                  {postDetail.content
                    .split("\n\n")
                    .filter((p) => p.trim())
                    .map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                </div>
              )}

              {/* Tags */}
              {Array.isArray(postDetail.tags) && postDetail.tags.length > 0 && (
                <div className="mt-8 pt-6 border-t border-brand-200 flex flex-wrap items-center gap-2">
                  <Tag className="w-4 h-4 text-brand-400" aria-hidden="true" />
                  <span className="text-xs text-brand-500 font-semibold mr-1">{uiConfig.postTagsLabel}</span>
                  {postDetail.tags.map((tagItem, idx) => (
                    <span
                      key={`${tagItem}-${idx}`}
                      className="px-2.5 py-1 rounded bg-brand-100 text-brand-800 text-xs font-medium"
                    >
                      #{tagItem}
                    </span>
                  ))}
                </div>
              )}

              {/* CTA Box */}
              <div className="mt-8 p-5 sm:p-6 rounded-lg bg-brand-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold text-base sm:text-lg text-white">
                    {uiConfig.ctaTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-brand-300 mt-1">
                    {uiConfig.ctaSubtitle}
                  </p>
                </div>
                <a
                  href="/#contact"
                  className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-accent-500 hover:bg-accent-400 text-brand-950 font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <span>{uiConfig.ctaButton}</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Back to blog */}
          <div className="mt-6">
            <a
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-950 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{uiConfig.backBlogLabel}</span>
            </a>
          </div>

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <section className="mt-12 pt-10 border-t border-brand-200" aria-labelledby="related-posts-heading">
              <h2
                id="related-posts-heading"
                className="text-xl sm:text-2xl font-bold text-brand-900 mb-6"
              >
                {uiConfig.relatedTitle}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPosts.map((relPost) => (
                  <PostCard
                    key={relPost._id || relPost.slug}
                    post={relPost}
                    readMoreLabel={uiConfig.readMoreLabel}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  // Trang danh sách (/blog) và trang danh mục (/blog/category/:slug)
  const pageTitle = isCategoryPage ? activeCategory.name : uiConfig.title;
  const pageDescription = isCategoryPage
    ? activeCategory.description || uiConfig.subtitle
    : uiConfig.subtitle;
  const currentEmptyMessage = activeSearch
    ? uiConfig.searchEmptyText
    : isCategoryPage
      ? uiConfig.categoryEmptyText
      : uiConfig.emptyText;

  return (
    <section className="py-12 lg:py-16 bg-brand-50 min-h-[65vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-brand-600 mb-6"
        >
          <a href="/" className="hover:text-brand-900 inline-flex items-center gap-1 transition-colors">
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{uiConfig.breadcrumbHomeLabel}</span>
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
          {isCategoryPage ? (
            <>
              <a href="/blog" className="hover:text-brand-900 transition-colors">
                {uiConfig.breadcrumbBlogLabel}
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
              <span className="font-semibold text-brand-900">{activeCategory.name}</span>
            </>
          ) : (
            <span className="font-semibold text-brand-900">{uiConfig.breadcrumbBlogLabel}</span>
          )}
        </nav>

        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-8 border-b border-brand-200">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-900 tracking-tight leading-tight">
              {pageTitle}
            </h1>
            {pageDescription && (
              <p className="mt-3 text-base text-brand-600 leading-relaxed">{pageDescription}</p>
            )}
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="w-full lg:w-96 flex gap-2" role="search">
            <label htmlFor="blog-search-input" className="sr-only">
              {uiConfig.searchPlaceholder}
            </label>
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="blog-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={uiConfig.searchPlaceholder}
                className="w-full pl-10 pr-3 py-2.5 text-sm rounded border border-brand-300 bg-white text-brand-900 focus:border-accent-600 focus-visible:ring-2 focus-visible:ring-white outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
            >
              {uiConfig.searchButtonLabel}
            </button>
          </form>
        </div>

        {/* Category Navigation (Normal Links) */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <nav aria-label="Danh mục Blog" className="flex items-center gap-2 overflow-x-auto pb-2">
            <a
              href="/blog"
              aria-current={!isCategoryPage ? "page" : undefined}
              className={`px-4 py-2 rounded text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                !isCategoryPage
                  ? "bg-brand-900 text-white shadow-sm"
                  : "bg-white border border-brand-200 text-brand-700 hover:bg-brand-100 hover:text-brand-900"
              }`}
            >
              {uiConfig.allCategoriesLabel}
            </a>

            {(categoryTree.length > 0 ? categoryTree : categories).map((cat) => {
              const isCurrent = isCategoryPage && activeCategory.slug === cat.slug;
              return (
                <React.Fragment key={cat._id || cat.slug}>
                  <a
                    href={cat.path}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`px-4 py-2 rounded text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                      isCurrent
                        ? "bg-brand-900 text-white shadow-sm"
                        : "bg-white border border-brand-200 text-brand-700 hover:bg-brand-100 hover:text-brand-900"
                    }`}
                  >
                    {cat.name}
                  </a>
                  {Array.isArray(cat.children) &&
                    cat.children.map((child) => {
                      const isChildCurrent = isCategoryPage && activeCategory.slug === child.slug;
                      return (
                        <a
                          key={child._id || child.slug}
                          href={child.path}
                          aria-current={isChildCurrent ? "page" : undefined}
                          className={`px-3.5 py-2 rounded text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                            isChildCurrent
                              ? "bg-brand-900 text-white shadow-sm"
                              : "bg-brand-100 text-brand-700 hover:bg-brand-200 hover:text-brand-900"
                          }`}
                        >
                          {child.name}
                        </a>
                      );
                    })}
                </React.Fragment>
              );
            })}
          </nav>

          {isCategoryPage && (
            <a
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-accent-700 hover:text-accent-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{uiConfig.categoryBackLabel}</span>
            </a>
          )}
        </div>

        {/* Active Search Info */}
        {activeSearch && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 bg-white border border-brand-200 rounded-lg px-4 py-3 text-sm">
            <span className="text-brand-700">
              {uiConfig.searchResultPrefix}{" "}
              <strong className="text-brand-900">&ldquo;{activeSearch}&rdquo;</strong>{" "}
              ({postsResult.total})
            </span>
            <button
              type="button"
              onClick={handleClearSearch}
              className="text-xs font-semibold text-accent-700 hover:text-accent-800 underline cursor-pointer"
            >
              {uiConfig.searchClearLabel}
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: Math.min(postsPerPage, 6) }).map((_, i) => (
              <BlogCardSkeleton key={i} />
            ))}
          </div>
        ) : postsResult.docs.length === 0 ? (
          /* Empty State */
          <div className="text-center py-14 px-6 bg-white rounded-lg border border-brand-200 shadow-sm">
            <FolderOpen className="w-11 h-11 text-brand-400 mx-auto mb-3" aria-hidden="true" />
            <p className="text-base text-brand-700 font-semibold mb-2">{currentEmptyMessage}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {activeSearch && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="px-4 py-2 rounded bg-accent-500 hover:bg-accent-400 text-brand-950 text-xs font-bold cursor-pointer transition-colors"
                >
                  {uiConfig.searchClearLabel}
                </button>
              )}
              {isCategoryPage && (
                <a
                  href="/blog"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-brand-900 hover:bg-brand-800 text-white text-xs font-bold transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{uiConfig.backBlogLabel}</span>
                </a>
              )}
              <a
                href="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-brand-300 text-brand-700 hover:bg-brand-100 text-xs font-semibold transition-colors"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{uiConfig.backHomeLabel}</span>
              </a>
            </div>
          </div>
        ) : (
          /* Posts Grid */
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {postsResult.docs.map((post) => (
                <PostCard
                  key={post._id || post.slug}
                  post={post}
                  readMoreLabel={uiConfig.readMoreLabel}
                />
              ))}
            </div>

            {/* Pagination (Normal Anchor Links) */}
            {postsResult.pages > 1 && (
              <nav
                aria-label="Phân trang bài viết"
                className="mt-12 flex flex-wrap items-center justify-center gap-2"
              >
                {postsResult.page > 1 && (
                  <a
                    href={buildPageHref(postsResult.page - 1, activeSearch, paginationBasePath)}
                    className="px-3.5 py-2 rounded border border-brand-300 bg-white hover:bg-brand-100 text-brand-700 text-sm font-medium transition-colors"
                  >
                    {uiConfig.paginationPrevLabel}
                  </a>
                )}

                {Array.from({ length: postsResult.pages }, (_, idx) => {
                  const pageNum = idx + 1;
                  const isCurrent = pageNum === postsResult.page;
                  return (
                    <a
                      key={pageNum}
                      href={buildPageHref(pageNum, activeSearch, paginationBasePath)}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`px-3.5 py-2 rounded text-sm font-semibold transition-colors ${
                        isCurrent
                          ? "bg-brand-900 text-white shadow-sm"
                          : "border border-brand-300 bg-white text-brand-700 hover:bg-brand-100"
                      }`}
                    >
                      {pageNum}
                    </a>
                  );
                })}

                {postsResult.page < postsResult.pages && (
                  <a
                    href={buildPageHref(postsResult.page + 1, activeSearch, paginationBasePath)}
                    className="px-3.5 py-2 rounded border border-brand-300 bg-white hover:bg-brand-100 text-brand-700 text-sm font-medium transition-colors"
                  >
                    {uiConfig.paginationNextLabel}
                  </a>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}
