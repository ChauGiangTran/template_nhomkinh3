import React, { useState, useEffect, useRef } from "react";
import { Calendar, ChevronRight, BookOpen } from "lucide-react";
import { getClientDataValues, getImageUrl } from "../utils/clientData";
import { getBlogCategories, getPublishedPosts } from "../utils/blogData";

const ALL_CATEGORY_LABEL = "Tất cả";

export default function Articles() {
  const [content, setContent] = useState({
    title: "Kinh nghiệm & báo giá cửa nhôm kính",
    subtitle:
      "Những lưu ý thực tế từ thợ xưởng giúp bạn chọn đúng sản phẩm, tránh hàng giả và tối ưu ngân sách xây nhà.",
    viewAllText: "Xem tất cả bài viết",
    emptyText: "Chưa có bài viết nào trong danh mục này.",
    readMoreText: "Đọc chi tiết",
    categories: [ALL_CATEGORY_LABEL, "Báo giá", "Kinh nghiệm", "Kỹ thuật", "Tư vấn"],
    items: [],
  });

  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY_LABEL);
  const [backendCategories, setBackendCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBackendBlog, setIsBackendBlog] = useState(false);

  const categoryRequestIdRef = useRef(0);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [
          [
            title,
            subtitle,
            viewAllText,
            emptyText,
            readMoreText,
            categories,
            items,
          ],
          postsRes,
        ] = await Promise.all([
          getClientDataValues(
            [
              "articles_title",
              "articles_subtitle",
              "articles_view_all_text",
              "articles_empty_text",
              "articles_read_more_text",
              "articles_categories",
              "articles_items",
            ],
            { pageName: "Home", layoutName: "Articles" }
          ),
          getPublishedPosts({ page: 1, limit: 12 }),
        ]);

        const backendHasPosts =
          postsRes?.source === "backend" &&
          Array.isArray(postsRes.docs) &&
          postsRes.docs.length > 0;

        const catsRes = backendHasPosts
          ? await getBlogCategories()
          : { source: "mock", categories: [] };

        if (!active) return;

        setIsBackendBlog(backendHasPosts);

        let resolvedItems = [];
        let resolvedCategories =
          Array.isArray(categories) && categories.length ? categories : [ALL_CATEGORY_LABEL];

        if (backendHasPosts) {
          resolvedItems = postsRes.docs;
          if (catsRes?.source === "backend" && Array.isArray(catsRes.categories)) {
            setBackendCategories(catsRes.categories);
            resolvedCategories = [
              ALL_CATEGORY_LABEL,
              ...catsRes.categories.map((c) => c.name).filter(Boolean),
            ];
          } else {
            setBackendCategories([]);
            const postCatNames = Array.from(
              new Set(resolvedItems.map((p) => p.category).filter(Boolean))
            );
            resolvedCategories = [ALL_CATEGORY_LABEL, ...postCatNames];
          }
        } else {
          setBackendCategories([]);
          resolvedItems =
            Array.isArray(postsRes?.docs) && postsRes.docs.length
              ? postsRes.docs
              : Array.isArray(items) && items.length
                ? items
                : [];
        }

        setContent((prev) => ({
          title: typeof title === "string" && title.trim() ? title : prev.title,
          subtitle: typeof subtitle === "string" && subtitle.trim() ? subtitle : prev.subtitle,
          viewAllText:
            typeof viewAllText === "string" && viewAllText.trim()
              ? viewAllText
              : prev.viewAllText,
          emptyText:
            typeof emptyText === "string" && emptyText.trim() ? emptyText : prev.emptyText,
          readMoreText:
            typeof readMoreText === "string" && readMoreText.trim()
              ? readMoreText
              : prev.readMoreText,
          categories: resolvedCategories.length ? resolvedCategories : prev.categories,
          items: resolvedItems,
        }));
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu Articles:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectCategory = async (catName) => {
    setActiveCategory(catName);

    if (!isBackendBlog) return;

    const requestId = ++categoryRequestIdRef.current;
    setIsLoading(true);

    try {
      const matchedCat =
        catName === ALL_CATEGORY_LABEL
          ? null
          : backendCategories.find((c) => c.name === catName) || null;

      const res = await getPublishedPosts({
        page: 1,
        limit: 12,
        categoryId: matchedCat?._id || "",
        categorySlug: matchedCat?._id ? "" : matchedCat?.slug || "",
      });

      if (requestId !== categoryRequestIdRef.current) return;

      if (res?.source === "backend") {
        setContent((prev) => ({
          ...prev,
          items: Array.isArray(res.docs) ? res.docs : [],
        }));
      }
    } catch (err) {
      console.error("Lỗi khi lọc bài viết theo danh mục:", err);
    } finally {
      if (requestId === categoryRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  // Khi dùng backend: danh sách đã được truy vấn đúng theo danh mục qua API; khi dùng mock: lọc tại client
  const displayedArticles = isBackendBlog
    ? content.items
    : content.items.filter((item) => {
        if (activeCategory === ALL_CATEGORY_LABEL) return true;
        return item.category?.toLowerCase() === activeCategory.toLowerCase();
      });

  return (
    <section id="articles" className="scroll-mt-20 py-16 lg:py-24 bg-brand-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 reveal-on-scroll">
          <div className="max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-900 tracking-tight leading-tight"
              style={{ lineHeight: "1.4" }}
            >
              {content.title}
            </h2>
            <p className="mt-3 text-base text-brand-600 leading-relaxed">
              {content.subtitle}
            </p>
          </div>

          <div className="shrink-0 flex flex-wrap items-center gap-3">
            <a
              href="/blog"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded border border-brand-300 bg-white hover:bg-brand-100 text-brand-800 font-semibold text-sm transition-colors"
            >
              <span>{content.viewAllText}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Filter categories tabs with smooth active pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 reveal-on-scroll delay-100">
          {content.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`px-4 py-2 rounded text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap transition-all duration-200 cursor-pointer ${
                activeCategory === cat
                  ? "bg-brand-900 text-white shadow-sm scale-105"
                  : "bg-brand-100 text-brand-700 hover:bg-brand-200 hover:text-brand-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="bg-white rounded-lg border border-brand-200 overflow-hidden shadow-sm animate-pulse"
              >
                <div className="aspect-[16/10] bg-brand-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-brand-200 rounded" />
                  <div className="h-5 w-full bg-brand-200 rounded" />
                  <div className="h-3.5 w-5/6 bg-brand-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedArticles.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-brand-200 shadow-sm reveal-on-scroll">
            <BookOpen className="w-10 h-10 text-brand-400 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm text-brand-600 font-medium">
              {content.emptyText}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedArticles.map((article, idx) => {
              const delays = ["delay-100", "delay-200", "delay-300"];
              const imgSrc = getImageUrl(article.image || article.thumbnail);
              const dateLabel = article.date || article.displayDate;
              const postHref = article.path || (article.slug ? `/blog/${article.slug}` : "/blog");

              return (
                <article
                  key={article._id || article.id || idx}
                  className={`reveal-on-scroll ${delays[idx % 3]} bg-white rounded-lg border border-brand-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-brand-400 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group`}
                >
                  <div>
                    {/* Article Thumbnail */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-brand-900">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-brand-800 text-brand-400">
                          <BookOpen className="w-10 h-10" aria-hidden="true" />
                        </div>
                      )}
                      {article.category && (
                        <div className="absolute top-3 left-3 flex gap-2">
                          <span className="px-2.5 py-0.5 rounded text-accent-800 bg-accent-100/90 text-xs font-medium shadow-sm">
                            {article.category}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Body Content */}
                    <div className="p-5">
                      {/* Meta date & time */}
                      {dateLabel && (
                        <div className="flex items-center gap-3 text-xs text-brand-500 mb-2.5">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{dateLabel}</span>
                          </div>
                        </div>
                      )}

                      <h3 className="text-lg font-semibold text-brand-900 mb-2 leading-snug group-hover:text-accent-700 transition-colors duration-200 line-clamp-2">
                        <a href={postHref} className="hover:underline">
                          {article.title}
                        </a>
                      </h3>

                      <p className="text-sm text-brand-600 leading-relaxed line-clamp-3">
                        {article.summary}
                      </p>
                    </div>
                  </div>

                  {/* Footer action */}
                  <div className="px-5 py-5 flex items-center justify-between border-t border-brand-100 mt-2">
                    <a
                      href={postHref}
                      className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-accent-700 hover:text-accent-800 transition-colors group/btn"
                    >
                      <span>{content.readMoreText}</span>
                      <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-200" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
