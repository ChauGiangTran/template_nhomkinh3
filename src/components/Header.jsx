import React, { useState, useEffect } from "react";
import { Phone, Clock, MapPin, Menu, X, ShieldCheck } from "lucide-react";
import { getClientDataValues, getImageUrl } from "../utils/clientData";
import logoDefault from "../assets/logo_pdteam2.png";

export default function Header({ onSelectService, isSubPage = false, pageName = "Home" }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [content, setContent] = useState({
    brandName: "PDTeam",
    brandSlogan: "Sản xuất & thi công nhôm kính",
    logo: getImageUrl(logoDefault),
    topbarAddress: "Xưởng sản xuất: KCN Lại Yên, Hoài Đức, Hà Nội",
    hotline: "0988.123.456",
    hotlineLabel: "Hotline kỹ thuật:",
    consultLabel: "Tư vấn miễn phí",
    callLabel: "Gọi tư vấn:",
    workHours: "7:30 - 18:30 (T2 - CN)",
    navLinks: [
      { label: "Trang chủ", url: "#hero" },
      { label: "Về PDTeam", url: "#about" },
      { label: "Bài viết", url: "#articles" },
      { label: "Liên hệ", url: "#contact" },
    ],
    ctaText: "Nhận báo giá ngay",
    ctaUrl: "#contact",
  });

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [
          brandName,
          brandSlogan,
          logo,
          topbarAddress,
          hotline,
          hotlineLabel,
          consultLabel,
          callLabel,
          workHours,
          navLinks,
          ctaText,
          ctaUrl,
        ] = await getClientDataValues(
          [
            "header_brand_name",
            "header_brand_slogan",
            "header_logo",
            "header_topbar_address",
            "header_hotline",
            "header_hotline_label",
            "header_consult_label",
            "header_call_label",
            "header_work_hours",
            "header_nav_links",
            "header_cta_text",
            "header_cta_url",
          ],
          { pageName: pageName || "Home", layoutName: "Header" }
        );

        if (!active) return;

        setContent((prev) => ({
          brandName: typeof brandName === "string" && brandName.trim() ? brandName : prev.brandName,
          brandSlogan:
            typeof brandSlogan === "string" && brandSlogan.trim() ? brandSlogan : prev.brandSlogan,
          logo: getImageUrl(logo) || prev.logo,
          topbarAddress:
            typeof topbarAddress === "string" && topbarAddress.trim()
              ? topbarAddress
              : prev.topbarAddress,
          hotline: typeof hotline === "string" && hotline.trim() ? hotline : prev.hotline,
          hotlineLabel:
            typeof hotlineLabel === "string" && hotlineLabel.trim()
              ? hotlineLabel
              : prev.hotlineLabel,
          consultLabel:
            typeof consultLabel === "string" && consultLabel.trim()
              ? consultLabel
              : prev.consultLabel,
          callLabel: typeof callLabel === "string" && callLabel.trim() ? callLabel : prev.callLabel,
          workHours: typeof workHours === "string" && workHours.trim() ? workHours : prev.workHours,
          navLinks: Array.isArray(navLinks) && navLinks.length ? navLinks : prev.navLinks,
          ctaText: typeof ctaText === "string" && ctaText.trim() ? ctaText : prev.ctaText,
          ctaUrl: typeof ctaUrl === "string" && ctaUrl.trim() ? ctaUrl : prev.ctaUrl,
        }));
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu Header:", err);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [pageName]);

  const resolveHref = (url) => {
    if (!url || typeof url !== "string") return "/";
    if (isSubPage && url.startsWith("#")) {
      return `/${url}`;
    }
    return url;
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-brand-900 text-white border-b border-brand-800 shadow-sm">
      {/* Top utility strip */}
      <div className="hidden md:block bg-brand-950 text-brand-300 text-xs py-2 border-b border-brand-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-accent-500" aria-hidden="true" />
              <span>{content.topbarAddress}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-accent-500" aria-hidden="true" />
              <span>{content.workHours}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            
            <a
              href={`tel:${content.hotline.replace(/\./g, "")}`}
              className="text-white hover:text-accent-400 font-medium transition-colors"
            >
              {content.hotlineLabel} <strong className="text-accent-400 font-semibold">{content.hotline}</strong>
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3">
          {/* Brand Logo */}
          <a href={resolveHref("#hero")} className="flex items-center gap-3 group focus:outline-none">
              <img
                src={getImageUrl(content.logo)}
                alt={content.brandName}
                className="w-10 h-10 object-contain rounded p-0.5 group-hover:border-accent-500 transition-colors shadow-sm"
              />
            
            <div>
              <span className="block text-lg font-bold tracking-tight text-white group-hover:text-accent-400 transition-colors">
                {content.brandName}
              </span>
              <span className="block text-[11px] text-brand-400 tracking-wider uppercase font-medium">
                {content.brandSlogan}
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Điều hướng chính">
            {content.navLinks.map((item, index) => (
              <a
                key={index}
                href={resolveHref(item.url)}
                className="text-sm font-medium text-brand-200 hover:text-accent-400 transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-accent-500 hover:after:w-full after:transition-all"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Action */}
          <div className="hidden sm:flex items-center gap-4">
            <a
              href={`tel:${content.hotline.replace(/\./g, "")}`}
              className="hidden xl:flex items-center gap-2 text-brand-200 hover:text-white text-sm py-2 px-3 rounded hover:bg-brand-800/80 transition-colors"
            >
              <div className="w-8 h-8 rounded bg-accent-500/20 text-accent-400 flex items-center justify-center">
                <Phone className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="text-left leading-tight">
                <span className="text-[10px] text-brand-400 block uppercase">{content.consultLabel}</span>
                <span className="font-semibold text-accent-400">{content.hotline}</span>
              </div>
            </a>

            <a
              href={resolveHref(content.ctaUrl)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-accent-500 hover:bg-accent-400 text-brand-950 font-bold text-sm tracking-wide transition-colors shadow-sm"
            >
              <span>{content.ctaText}</span>
            </a>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded text-brand-300 hover:text-white hover:bg-brand-800 focus:outline-none"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-brand-950 border-t border-brand-800 px-4 pt-3 pb-6 space-y-3">
          <div className="space-y-1">
            {content.navLinks.map((item, index) => (
              <a
                key={index}
                href={resolveHref(item.url)}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded text-base font-medium text-brand-200 hover:text-white hover:bg-brand-900 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="pt-4 border-t border-brand-800 space-y-3">
            <a
              href={`tel:${content.hotline.replace(/\./g, "")}`}
              className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded bg-brand-800 text-white font-semibold text-sm"
            >
              <Phone className="w-4 h-4 text-accent-400" aria-hidden="true" />
              <span>{content.callLabel} {content.hotline}</span>
            </a>

            <a
              href={resolveHref(content.ctaUrl)}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded bg-accent-500 hover:bg-accent-400 text-brand-950 font-bold text-sm text-center"
            >
              <span>{content.ctaText}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
