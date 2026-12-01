/**
 * Ánh xạ pathname sang page_name theo schema template.json
 * @param {string} pathname
 * @returns {string} page_name
 */
export const getPageNameFromPath = (pathname) => {
  if (!pathname || pathname === "/") return "Home";
  if (/^\/blog\/?$/.test(pathname)) return "Blog";
  if (/^\/blog\/category\/[^/]+\/?$/.test(pathname)) return "BlogCategory";
  if (/^\/blog\/[^/]+\/?$/.test(pathname)) return "BlogPost";
  if (/^\/contact\/?$/.test(pathname)) return "Contact";
  if (/^\/articles\/?$/.test(pathname)) return "Articles";
  if (/^\/about\/?$/.test(pathname)) return "About";
  if (/^\/services\/?$/.test(pathname)) return "Services";
  return "Home";
};
