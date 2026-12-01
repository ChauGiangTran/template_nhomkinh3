import React, { useState, useEffect } from "react";
import { ShieldCheck, ArrowUp } from "lucide-react";
import { getClientDataValues, getImageUrl } from "../utils/clientData";
import logoDefault from "../assets/logo_pdteam2.png";

export default function Footer({ isSubPage = false, pageName = "Home" }) {
  const [content, setContent] = useState({
    companyName: "CÔNG TY TNHH CƠ KHÍ & NHÔM KÍNH PDTEAM",
    brandName: "PDTeam nhôm kính",
    logo: getImageUrl(logoDefault),
    tagline: "Gia công trực tiếp tại xưởng - Chuẩn kỹ thuật - Bảo hành dài hạn",
    description:
      "Chuyên sản xuất, gia công cơ khí chính xác và lắp đặt cửa nhôm Xingfa nhập khẩu, nhôm Slim nội ngoại thất, vách kính an toàn.",
    taxId: "Mã số thuế: 0109876543 do Sở Kế hoạch & Đầu tư Hà Nội cấp",
    copyright: "© 2026 PDTeam. Tất cả các quyền được bảo lưu.",
    navTitle: "Danh mục",
    navLinks: [
      { label: "Trang chủ", url: "#hero" },
      { label: "Giới thiệu", url: "#about" },
      { label: "Bài viết", url: "#articles" },
      { label: "Liên hệ", url: "#contact" },
    ],
    commitmentsTitle: "Cam kết dịch vụ",
    commitments: [
      "Bảo hành 10 năm profile nhôm chính hãng",
      "Phụ kiện Kinlong, Cmech đồng bộ 100%",
      "Đo đạc & lên bản vẽ 3D miễn phí tận nhà",
      "Bảo trì, căn chỉnh phụ kiện định kỳ",
    ],
    ctaText: "Gửi bản vẽ báo giá ngay",
    ctaUrl: "#contact",
    bottomNote: "Thiết kế theo chuẩn kỹ thuật PDTeam",
  });

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [
          companyName,
          brandName,
          logo,
          tagline,
          description,
          taxId,
          copyright,
          navTitle,
          navLinks,
          commitmentsTitle,
          commitments,
          ctaText,
          ctaUrl,
          bottomNote,
        ] = await getClientDataValues(
          [
            "footer_company_name",
            "footer_brand_name",
            "footer_logo",
            "footer_tagline",
            "footer_description",
            "footer_tax_id",
            "footer_copyright",
            "footer_nav_title",
            "footer_nav_links",
            "footer_commitments_title",
            "footer_commitments",
            "footer_cta_text",
            "footer_cta_url",
            "footer_bottom_note",
          ],
          { pageName: pageName || "Home", layoutName: "Footer" }
        );

        if (!active) return;

        setContent((prev) => ({
          companyName:
            typeof companyName === "string" && companyName.trim()
              ? companyName
              : prev.companyName,
          brandName:
            typeof brandName === "string" && brandName.trim() ? brandName : prev.brandName,
          logo: getImageUrl(logo) || prev.logo,
          tagline: typeof tagline === "string" && tagline.trim() ? tagline : prev.tagline,
          description:
            typeof description === "string" && description.trim()
              ? description
              : prev.description,
          taxId: typeof taxId === "string" && taxId.trim() ? taxId : prev.taxId,
          copyright:
            typeof copyright === "string" && copyright.trim() ? copyright : prev.copyright,
          navTitle:
            typeof navTitle === "string" && navTitle.trim() ? navTitle : prev.navTitle,
          navLinks: Array.isArray(navLinks) && navLinks.length ? navLinks : prev.navLinks,
          commitmentsTitle:
            typeof commitmentsTitle === "string" && commitmentsTitle.trim()
              ? commitmentsTitle
              : prev.commitmentsTitle,
          commitments:
            Array.isArray(commitments) && commitments.length ? commitments : prev.commitments,
          ctaText: typeof ctaText === "string" && ctaText.trim() ? ctaText : prev.ctaText,
          ctaUrl: typeof ctaUrl === "string" && ctaUrl.trim() ? ctaUrl : prev.ctaUrl,
          bottomNote:
            typeof bottomNote === "string" && bottomNote.trim() ? bottomNote : prev.bottomNote,
        }));
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu Footer:", err);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [pageName]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resolveHref = (url) => {
    if (!url || typeof url !== "string") return "/";
    if (isSubPage && url.startsWith("#")) {
      return `/${url}`;
    }
    return url;
  };

  const handleSmoothScroll = (e, url) => {
    if (!isSubPage && url && url.startsWith("#")) {
      e.preventDefault();
      const targetEl = document.getElementById(url.replace("#", ""));
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <footer className="bg-brand-950 text-white border-t border-brand-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Col 1: Brand & Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4 reveal-on-scroll">
            <div className="flex items-center gap-3">
              {content.logo ? (
                <img
                  src={getImageUrl(content.logo)}
                  alt={content.brandName}
                  className="w-9 h-9 object-contain rounded bg-brand-800 p-0.5 border border-brand-700"
                />
              ) : (
                <div className="w-9 h-9 rounded bg-brand-800 border border-brand-700 flex items-center justify-center text-accent-400 font-extrabold text-lg">
                  PD
                </div>
              )}
              <span className="text-xl font-bold tracking-tight text-white">
                {content.brandName}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-brand-400 leading-relaxed max-w-sm">
              {content.tagline}
              {content.description ? `. ${content.description}` : ""}
            </p>

            <div className="text-xs text-brand-400 pt-2 space-y-1">
              <p className="font-semibold text-brand-200">{content.companyName}</p>
              {content.taxId && <p>{content.taxId}</p>}
            </div>
          </div>

          {/* Col 2: Navigation (3 cols) */}
          <div className="lg:col-span-3 space-y-3 reveal-on-scroll delay-100">
            <h4 className="text-sm font-bold uppercase tracking-wider text-accent-400">
              {content.navTitle}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-brand-300">
              {content.navLinks.map((link, idx) => (
                <li key={idx}>
                  <a
                    href={resolveHref(link.url)}
                    onClick={(e) => handleSmoothScroll(e, link.url)}
                    className="hover:text-accent-400 hover:translate-x-1 inline-block transition-all duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Cam kết & Xưởng (4 cols) */}
          <div className="lg:col-span-4 space-y-3 reveal-on-scroll delay-200">
            <h4 className="text-sm font-bold uppercase tracking-wider text-accent-400">
              {content.commitmentsTitle}
            </h4>
            <div className="space-y-2.5 text-xs text-brand-300">
              {content.commitments.map((commitment, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-accent-400 shrink-0" />
                  <span>{commitment}</span>
                </div>
              ))}
            </div>

            {content.ctaText && (
              <div className="pt-3">
                <a
                  href={resolveHref(content.ctaUrl)}
                  onClick={(e) => handleSmoothScroll(e, content.ctaUrl)}
                  className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded bg-brand-800 hover:bg-accent-500 hover:text-brand-950 text-accent-400 text-xs font-bold transition-all duration-200 border border-brand-700 shadow-sm hover:shadow-md active:scale-95 cursor-pointer"
                >
                  {content.ctaText}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-brand-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-400">
          <p>{content.copyright}</p>
          <div className="flex items-center gap-4">
            {content.bottomNote && <span>{content.bottomNote}</span>}
            <button
              type="button"
              onClick={scrollToTop}
              className="p-2 rounded bg-brand-800 hover:bg-accent-500 hover:text-brand-950 text-white transition-all duration-200 hover:-translate-y-1 shadow-sm hover:shadow cursor-pointer focus:outline-none"
              aria-label="Lên đầu trang"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
