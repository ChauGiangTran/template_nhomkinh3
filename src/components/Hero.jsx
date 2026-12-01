import React, { useState, useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { getClientDataValues, resourceUrl } from "../utils/clientData";

const CheckIcon = () => (
  <svg
    className="w-3.5 h-3.5 text-accent-400"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3.5 8.5l3 3 6-7" />
  </svg>
);

export default function Hero() {
  const [content, setContent] = useState({
    badge: "Chuẩn kỹ thuật CNC",
    title: "Sản xuất & lắp đặt cửa nhôm kính chuẩn kỹ thuật",
    subtitle:
      "PDTeam chuyên gia công trực tiếp tại xưởng cửa nhôm Xingfa nhập khẩu, nhôm Slim siêu mỏng, kính an toàn phôi Việt Nhật cùng phụ kiện Kinlong, Cmech chính hãng 100%.",
    primaryCtaText: "Nhận báo giá nhanh",
    primaryCtaUrl: "#contact",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    highlights: [
      "100% nhôm Xingfa tem đỏ Quảng Đông",
      "Kính dán an toàn & cường lực Hải Long",
      "Ép góc kỹ thuật số ke dày + keo Soudal Bỉ",
      "Báo giá trọn gói bóc tách, không phát sinh",
    ],
    stats: [
      {
        number: "10+",
        label: "Năm kinh nghiệm",
        description: "Sản xuất và lắp đặt cơ khí nhôm kính",
      },
      {
        number: "1.500+",
        label: "Công trình hoàn thành",
        description: "Nhà phố, biệt thự, văn phòng, shophouse",
      },
      {
        number: "10 Năm",
        label: "Bảo hành profile nhôm",
        description: "Cam kết độ bền màu sơn tĩnh điện",
      },
      {
        number: "24 Giờ",
        label: "Khảo sát tận nơi",
        description: "Đo đạc và tư vấn quy cách miễn phí",
      },
    ],
  });

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [
          badge,
          title,
          subtitle,
          primaryCtaText,
          primaryCtaUrl,
          image,
          highlights,
          stats,
        ] = await getClientDataValues(
          [
            "hero_badge",
            "hero_title",
            "hero_subtitle",
            "hero_primary_cta_text",
            "hero_primary_cta_url",
            "hero_image",
            "hero_highlights",
            "hero_stats",
          ],
          { pageName: "Home", layoutName: "Hero" }
        );

        if (!active) return;

        setContent((prev) => ({
          badge: typeof badge === "string" && badge.trim() ? badge : prev.badge,
          title: typeof title === "string" && title.trim() ? title : prev.title,
          subtitle: typeof subtitle === "string" && subtitle.trim() ? subtitle : prev.subtitle,
          primaryCtaText:
            typeof primaryCtaText === "string" && primaryCtaText.trim()
              ? primaryCtaText
              : prev.primaryCtaText,
          primaryCtaUrl:
            typeof primaryCtaUrl === "string" && primaryCtaUrl.trim()
              ? primaryCtaUrl
              : prev.primaryCtaUrl,
          image: resourceUrl(image) || prev.image,
          highlights:
            Array.isArray(highlights) && highlights.length ? highlights : prev.highlights,
          stats: Array.isArray(stats) && stats.length ? stats : prev.stats,
        }));
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu Hero:", err);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const handleSmoothScroll = (e, url) => {
    if (url.startsWith("#")) {
      e.preventDefault();
      const targetEl = document.getElementById(url.replace("#", ""));
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <section
      id="hero"
      className="scroll-mt-20 relative bg-brand-900 text-white overflow-hidden pt-8 pb-16 lg:py-20 border-b border-brand-800"
    >
      {/* Background architectural grid pattern */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(#64748B 1px, transparent 1px), linear-gradient(to right, #64748B 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Hero Content */}
          <div className="lg:col-span-7 space-y-6">
            {/* Status / Tag badge */}
            {content.badge && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-brand-800 border border-brand-700 text-accent-400 text-xs font-semibold animate-fade-in-down shadow-sm">
                <span>{content.badge}</span>
              </div>
            )}

            {/* Main Headline */}
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white animate-fade-in-up"
              style={{ lineHeight: "1.35", animationDelay: "100ms" }}
            >
              {content.title}
            </h1>

            {/* Description */}
            <p
              className="text-base text-brand-300 leading-relaxed max-w-2xl animate-fade-in-up"
              style={{ animationDelay: "200ms" }}
            >
              {content.subtitle}
            </p>

            {/* Realistic Technical Highlights */}
            {content.highlights && content.highlights.length > 0 && (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2 text-sm text-brand-200 animate-fade-in-up"
                style={{ animationDelay: "300ms" }}
              >
                {content.highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 p-2 rounded bg-brand-800/40 border border-brand-800 hover:border-brand-700 transition-colors"
                  >
                    <div className="w-5 h-5 rounded bg-brand-800 flex items-center justify-center shrink-0">
                      <CheckIcon />
                    </div>
                    <span className="text-xs sm:text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            )}

            {/* CTAs */}
            <div
              className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 animate-fade-in-up"
              style={{ animationDelay: "400ms" }}
            >
              {content.primaryCtaText && (
                <a
                  href={content.primaryCtaUrl}
                  onClick={(e) => handleSmoothScroll(e, content.primaryCtaUrl)}
                  className="group inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded bg-accent-500 hover:bg-accent-400 text-brand-950 font-bold text-base transition-all duration-200 shadow-sm hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <span>{content.primaryCtaText}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Hero Visual Showcase */}
          <div className="lg:col-span-5 animate-fade-in" style={{ animationDelay: "250ms" }}>
            <div className="relative mx-auto max-w-lg lg:max-w-none group">
              {/* Outer architectural aluminum frame */}
              <div className="p-3 bg-brand-800 rounded-lg border border-brand-700 shadow-xl group-hover:shadow-2xl transition-all duration-500">
                <div className="relative overflow-hidden rounded bg-brand-950 aspect-[4/3]">
                  <img
                    src={resourceUrl(content.image)}
                    alt={content.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-transparent to-transparent"></div>
                </div>
              </div>

              {/* Decorative Corner Accent */}
              <div className="hidden sm:block absolute -top-3 -right-3 w-16 h-16 border-t-2 border-r-2 border-accent-500/60 pointer-events-none rounded-tr-md group-hover:border-accent-400 transition-colors duration-300"></div>
              <div className="hidden sm:block absolute -bottom-3 -left-3 w-16 h-16 border-b-2 border-l-2 border-accent-500/60 pointer-events-none rounded-bl-md group-hover:border-accent-400 transition-colors duration-300"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
