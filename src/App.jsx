import React, { useMemo, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import Articles from "./components/Articles";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import FloatingContact from "./components/FloatingContact";
import BlogPage from "./components/BlogPage";
import { resolveBlogPageState } from "./utils/blogData";
import { getPageNameFromPath } from "./utils/pageScope";
import { useScrollReveal } from "./utils/useScrollReveal";

export default function App() {
  const [selectedService, setSelectedService] = useState("");
  const blogState = useMemo(() => resolveBlogPageState(), []);
  const currentPageName = useMemo(
    () =>
      typeof window !== "undefined"
        ? getPageNameFromPath(window.location.pathname)
        : "Home",
    []
  );

  // Activate scroll-driven reveal animations across the whole page
  useScrollReveal();

  const handleSelectService = (serviceName) => {
    setSelectedService(serviceName);
  };

  const isBlogPage = Boolean(blogState?.isBlogPage);

  return (
    <div className="min-h-screen flex flex-col bg-brand-50 text-brand-900 font-sans">
      {/* Header & Sticky Navigation */}
      <Header
        onSelectService={handleSelectService}
        isSubPage={isBlogPage}
        pageName={currentPageName}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {isBlogPage ? (
          <BlogPage blogState={blogState} />
        ) : (
          <>
            {/* 1. Hero Section */}
            <Hero />

            {/* 2. Giới thiệu Section: Năng lực xưởng, đội ngũ, quy trình */}
            <About />

            {/* 4. Bài Viết & Cẩm Nang Kỹ Thuật */}
            <Articles />

            {/* 5. Liên Hệ & Nhận Dự Toán (Tích hợp Form Contact) */}
            <Contact preselectedService={selectedService} />
          </>
        )}
      </main>

      {/* Footer */}
      <Footer isSubPage={isBlogPage} pageName={currentPageName} />

      {/* Floating Hotline & Zalo Support Buttons */}
      <FloatingContact />
    </div>
  );
}
