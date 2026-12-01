import React, { useState, useEffect } from "react";
import { getClientDataValues, resourceUrl } from "../utils/clientData";

export default function About() {
  const [content, setContent] = useState({
    title: "Tận tâm từ bản vẽ kỹ thuật đến từng mối ép góc",
    desc: "PDTeam sở hữu xưởng sản xuất quy mô với dây chuyền máy cắt 2 đầu CNC, máy ép góc kỹ thuật số thủy lực và máy phay ổ khóa tự động. Từng bộ cửa xuất xưởng đều đạt chuẩn kín khít, chịu áp lực gió lớn và không bao giờ xệ cánh.",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80",
    imageCaption:
      "Ép góc bằng ke nhôm đúc nguyên khối dày 4.0mm + bơm keo liên kết chuyên dụng 100%.",
    highlights: [
      {
        title: "Xưởng sản xuất trực tiếp 1.200m²",
        desc: "Chủ động 100% tiến độ thi công, giá xuất xưởng tốt nhất không qua thương mại trung gian.",
        badge: "Quy mô lớn",
      },
      {
        title: "Thợ tay nghề bậc cao trên 8 năm",
        desc: "Kỹ thuật ép góc kín khít, đường bắn keo silicone trung tính phẳng mịn không lem nhem.",
        badge: "Tay nghề cao",
      },
      {
        title: "Vật tư chính hãng có CO - CQ",
        desc: "Nhôm Xingfa Quảng Đông tem đỏ nhập khẩu, phụ kiện Kinlong, Cmech, Sigico đồng bộ chuẩn.",
        badge: "Chính hãng",
      },
      {
        title: "Bảo hành tận nơi trong vòng 24h",
        desc: "Hỗ trợ căn chỉnh phụ kiện, bảo trì định kỳ trọn đời cửa, cam kết đồng hành lâu dài.",
        badge: "An tâm tuyệt đối",
      },
    ],
  });

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [
          title,
          desc,
          image,
          imageCaption,
          highlights,
        ] = await getClientDataValues(
          [
            "about_title",
            "about_desc",
            "about_image",
            "about_image_caption",
            "about_highlights",
          ],
          { pageName: "Home", layoutName: "About" }
        );

        if (!active) return;

        setContent((prev) => ({
          title: typeof title === "string" && title.trim() ? title : prev.title,
          desc: typeof desc === "string" && desc.trim() ? desc : prev.desc,
          image: resourceUrl(image) || prev.image,
          imageCaption:
            typeof imageCaption === "string" && imageCaption.trim()
              ? imageCaption
              : prev.imageCaption,
          highlights:
            Array.isArray(highlights) && highlights.length ? highlights : prev.highlights,
        }));
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu About:", err);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="about" className="scroll-mt-20 py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12 sm:mb-16 reveal-on-scroll">
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-900 tracking-tight leading-tight"
            style={{ lineHeight: "1.4" }}
          >
            {content.title}
          </h2>
          <p className="mt-4 text-base text-brand-600 leading-relaxed">
            {content.desc}
          </p>
        </div>

        {/* 2-Column Overview: Visual + 4 Core Commitments */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-16">
          {/* Left Column: Workshop image with specs */}
          <div className="lg:col-span-5 reveal-on-scroll delay-100">
            <div className="relative rounded-lg overflow-hidden border-2 border-brand-200 shadow-md group hover:shadow-xl transition-all duration-500">
              <img
                src={resourceUrl(content.image)}
                alt={content.title}
                className="w-full h-80 lg:h-96 object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/20 to-transparent"></div>

              {content.imageCaption && (
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-sm font-medium text-brand-100">
                    {content.imageCaption}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: 4 Highlights Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {content.highlights.map((item, idx) => {
              const delays = ["delay-100", "delay-200", "delay-300", "delay-400"];
              return (
                <div
                  key={idx}
                  className={`reveal-on-scroll ${delays[idx % 4]} p-5 rounded-lg border border-brand-100 bg-brand-50/50 hover:bg-white hover:border-accent-600 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-accent-800 bg-accent-100/80 px-2.5 py-0.5 rounded group-hover:bg-accent-200/80 transition-colors">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-brand-900 mb-2 group-hover:text-accent-800 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-brand-600 leading-normal">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
