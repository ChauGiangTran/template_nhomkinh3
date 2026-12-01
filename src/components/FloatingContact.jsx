import React, { useState, useEffect } from "react";
import { Phone } from "lucide-react";
import { getClientDataValues } from "../utils/clientData";

export default function FloatingContact({
  hotline: propHotline,
  zalo: propZalo,
}) {
  const [content, setContent] = useState({
    hotline: propHotline || "0988.123.456",
    zalo: propZalo || "0988.123.456",
    zaloLabel: "Chat Zalo",
    hotlineLabel: "0988.123.456",
    show: true,
  });

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [hotline, zalo, zaloLabel, hotlineLabel, show] =
          await getClientDataValues(
            [
              "floating_hotline",
              "floating_zalo",
              "floating_zalo_label",
              "floating_hotline_label",
              "floating_show",
            ],
            { pageName: "Home", layoutName: "FloatingContact" }
          );

        if (!active) return;

        setContent((prev) => ({
          hotline:
            typeof hotline === "string" && hotline.trim() ? hotline : prev.hotline,
          zalo: typeof zalo === "string" && zalo.trim() ? zalo : prev.zalo,
          zaloLabel:
            typeof zaloLabel === "string" && zaloLabel.trim()
              ? zaloLabel
              : prev.zaloLabel,
          hotlineLabel:
            typeof hotlineLabel === "string" && hotlineLabel.trim()
              ? hotlineLabel
              : prev.hotlineLabel,
          show: typeof show === "boolean" ? show : prev.show,
        }));
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu FloatingContact:", err);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  if (!content.show) return null;

  const cleanPhone = (content.hotline || "").replace(/\./g, "");
  const cleanZalo = (content.zalo || "").replace(/\./g, "");

  return (
    <aside
      aria-label="Hỗ trợ nhanh"
      className="fixed bottom-6 left-6 z-40 flex flex-col gap-3 animate-fade-in-up"
      style={{ animationDelay: "500ms" }}
    >
      {/* Zalo Button */}
      {cleanZalo && (
        <a
          href={`https://zalo.me/${cleanZalo}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg hover:shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none"
          title="Nhắn tin Zalo nhận báo giá"
        >
          <div className="w-5 h-5 flex items-center justify-center font-bold text-xs bg-white text-blue-600 rounded-full group-hover:rotate-12 transition-transform duration-200">
            Z
          </div>
          <span className="hidden sm:inline-block text-xs font-bold pr-1">
            {content.zaloLabel}
          </span>
        </a>
      )}

      {/* Hotline Button with subtle pulse ring */}
      {cleanPhone && (
        <a
          href={`tel:${cleanPhone}`}
          className="group relative flex items-center gap-2.5 bg-accent-500 hover:bg-accent-400 text-brand-950 p-3 rounded-full shadow-lg hover:shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none animate-pulse-ring"
          title="Gọi điện hotline kỹ thuật"
        >
          <Phone className="w-5 h-5 text-brand-950 fill-brand-950 group-hover:rotate-12 transition-transform duration-200" />
          <span className="hidden sm:inline-block text-xs font-bold pr-1">
            {content.hotlineLabel}
          </span>
        </a>
      )}
    </aside>
  );
}
