# Blog module: guide for template developers

**From:** the server session (`nodejs_core_for_landingpage`)
**For:** anyone building or updating a landing-page template (`indexHeaderHtml` / `indexBodyHtml`)
**Date:** 2026-10-21

Websites can now have a **blog**: categories and posts in several languages, with SEO. The server already writes the SEO tags into `<head>`. A template only has to **show** the blog pages.

A template without blog support keeps working. Blog URLs then just show the normal home page.

**Blog support is opt-in per template.** An admin must add the `blog` module to the template (`module/set_template_module`, see `TEMPLATE_MODULES.md`). Until then the server treats the blog as off on that template: `BLOG_PAGE` is `null` and no blog SEO tags are written. `window.TEMPLATE_MODULES` lists what the template supports, e.g. `["blog"]`.

---

## 1. What the server already does

When a visitor opens a blog URL on a website that has the blog turned on, the server:

- writes `<title>`, `meta description`, `keywords`, `robots`, `canonical`, Open Graph, Twitter tags and `hreflang` links into `<head>` (crawlers get them without running JavaScript)
- adds JSON-LD `BlogPosting` data on post pages
- answers **HTTP 404** for a post or category that doesn't exist
- serves a sitemap at **`/blog-sitemap.xml`**
- puts all the page data in **`window.BLOG_PAGE`**, so the template usually doesn't need an API call for the main content

**Don't** add your own `<title>`, `meta description` or `og:*` tags for blog pages. They would duplicate the server's tags.

---

## 2. Blog URLs

The default language has no prefix; every other language does.

| Page | Default language (e.g. `vi`) | Other language (e.g. `en`) |
|---|---|---|
| List | `/blog` | `/en/blog` |
| Category | `/blog/category/<slug>` | `/en/blog/category/<slug>` |
| Post | `/blog/<slug>` | `/en/blog/<slug>` |

The server sends the same template HTML for every URL. Your JavaScript decides what to show, using `window.BLOG_PAGE`.

---

## 3. `window.BLOG_PAGE`

It's set next to the existing `DATA`, `PUBLIC_KEY`, `CLIENT_ID` and `TEMPLATE_ID`.

| Value | Meaning |
|---|---|
| `null` | not a blog URL, or the blog is off for this website. Show the normal page. |
| `{ type: "list", ... }` | blog list page |
| `{ type: "category", category, ... }` | category page |
| `{ type: "post", post, ... }` | post page |
| `{ notFound: true, ... }` | the post or category doesn't exist, or the language isn't offered. The status is already 404. Show a "not found" message. |

Every non-null value has `type`, `lang` (language of this page), `slug`, `defaultLang` and `languages` (every language of the site). Found pages also have `seo` and `alternates`.

### Post page
```js
BLOG_PAGE = {
  type: "post", lang: "en", slug: "renting-a-motorbike-in-da-lat",
  defaultLang: "vi", languages: ["vi", "en"],
  post: {
    _id, lang, title, slug, summary,
    content,                 // cleaned HTML, safe to put in innerHTML
    path: "/en/blog/renting-a-motorbike-in-da-lat",
    url: "https://motogo.pdweb.io.vn/en/blog/renting-a-motorbike-in-da-lat",
    thumbnail, tags: [], publishedAt, updatedAt, viewCount,
    categories: [ { _id, parentId, name, slug, description, path, url } ]
  },
  seo: { metaTitle, metaDescription, keywords, canonicalUrl, ogImage, robots, ... },
  alternates: [
    { lang: "vi", slug, path: "/blog/kinh-nghiem-thue-xe-may-o-da-lat", url },
    { lang: "en", slug, path: "/en/blog/renting-a-motorbike-in-da-lat", url },
    { lang: "x-default", ... }
  ]
}
```

### Category page
`{ type: "category", lang, category: { _id, parentId, name, slug, description, path, url }, seo, alternates }`. The posts aren't included; load them with `get_published_posts` (section 4).

### List page
`{ type: "list", lang, seo: null, alternates: [ { lang, path, url } ] }`. Load the posts with `get_published_posts`.

---

## 4. Public API (only the public key is needed)

`POST /moduleapi/blog/<path>` with a JSON body, on the same host as the site, with header `publickey: PUBLIC_KEY`.

| Path | Body | Returns |
|---|---|---|
| `get_blog_setting` | – | `{ defaultLang, languages, postsPerPage }` |
| `get_categories` | `{ lang }` | `[ { _id, parentId, order, name, slug, description, path, url } ]`, active categories only. Build a tree from `parentId`. |
| `get_category_by_slug` | `{ lang, slug }` | `{ category, seo, alternates }` |
| `get_published_posts` | `{ lang, page?, limit? (≤50), categoryId? or categorySlug?, tag?, search? }` | `{ docs: [post without content], total, page, limit, pages, lang }`, newest first |
| `get_post_by_slug` | `{ lang, slug, countView?: 0 }` | `{ post (with content), seo, alternates }` |
| `get_sitemap_entries` | – | `[ { type, lang, url, lastmod } ]` |

Errors come back as `{ success: false, data: "CODE" }`. The main codes are `POST_NOT_FOUND`, `CATEGORY_NOT_FOUND`, `INVALID_LANGUAGE: xx` and `MODULE_NOT_ENABLED` (blog turned off).

```js
async function blogApi(path, body) {
  const res = await fetch('/moduleapi/blog/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', publickey: PUBLIC_KEY },
    body: JSON.stringify(body || {})
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.data);
  return json.data;
}
```

`get_post_by_slug` counts a view. The server already counted one when it rendered the page, so if you call it again for a page you got from `BLOG_PAGE`, send `countView: 0`.

---

## 5. Minimal example

```html
<main id="blog-root"></main>
<script>
(function () {
  var page = window.BLOG_PAGE;
  if (!page) return;                              // not a blog page: normal template
  var root = document.getElementById('blog-root');
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; };

  if (page.notFound) { root.innerHTML = '<h1>Not found</h1>'; return; }

  if (page.type === 'post') {
    var p = page.post;
    root.innerHTML =
      '<article class="blog-post">' +
        (p.thumbnail ? '<img class="blog-cover" src="' + esc(p.thumbnail) + '" alt="">' : '') +
        '<h1>' + esc(p.title) + '</h1>' +
        '<time datetime="' + esc(p.publishedAt) + '">' + new Date(p.publishedAt).toLocaleDateString(page.lang) + '</time>' +
        '<div class="blog-content">' + p.content + '</div>' +   // already cleaned by the server
      '</article>';
    return;
  }

  // list or category: load posts
  var body = { lang: page.lang, page: Number(new URLSearchParams(location.search).get('page')) || 1 };
  if (page.type === 'category') body.categoryId = page.category._id;
  blogApi('get_published_posts', body).then(function (r) {
    root.innerHTML = (page.category ? '<h1>' + esc(page.category.name) + '</h1>' : '') +
      r.docs.map(function (p) {
        return '<a class="blog-card" href="' + esc(p.path) + '">' +
          (p.thumbnail ? '<img src="' + esc(p.thumbnail) + '" alt="" loading="lazy">' : '') +
          '<h2>' + esc(p.title) + '</h2><p>' + esc(p.summary) + '</p></a>';
      }).join('') +
      (r.pages > 1 ? '<nav class="blog-pages">' + Array.from({ length: r.pages }, function (_, i) {
        return '<a href="?page=' + (i + 1) + '"' + (i + 1 === r.page ? ' aria-current="page"' : '') + '>' + (i + 1) + '</a>';
      }).join('') + '</nav>' : '');
  });
})();
</script>
```

---

## 6. Rules for good SEO

1. **Use normal links** (`<a href="{{post.path}}">`) and full page loads between blog pages. Every page then gets correct server-side tags. If your template changes pages without reloading, set `document.title = data.seo.metaTitle` yourself; crawlers will still read the server's version.
2. **Language switcher:** use `BLOG_PAGE.alternates`. It links to the **same post** in the other language, whose slug is different. Skip the `x-default` entry. If a language is missing from `alternates`, the post isn't translated into it: link to that language's `/blog` list instead.
3. **Use `post.path`, `category.path` and `alternates[].path`** from the API. Don't build blog URLs yourself.
4. **One `<h1>` per page:** the post title or the category name.
5. **Images:** give `thumbnail` a sensible size and `loading="lazy"` in lists.
6. **Sitemap:** `https://<site>/blog-sitemap.xml` lists every visible post and category in every language, except pages marked noindex. Link to it in the footer if you want, and submit it in Google Search Console.

---

## 7. Styling the post content

`post.content` is HTML from the CMS editor, cleaned by the server. Expect mostly these tags (plus layout tags such as `div` and `section`):
- text: `p`, `h1`–`h6`, `strong`/`b`, `em`/`i`, `u`, `s`, `sup`, `sub`, `span`, `br`, `hr`
- lists, links and quotes: `ul`, `ol`, `li`, `a`, `blockquote`
- code: `pre`, `code`
- tables
- media: `img`, `figure`, `figcaption`, `video`, `source`, and `iframe` from YouTube, Vimeo and Google Maps

Allowed inline styles are text-align, colors, bold/italic, and width/height. Give it base styles:

```css
.blog-content { line-height: 1.7; overflow-wrap: anywhere; }
.blog-content img, .blog-content video { max-width: 100%; height: auto; }
.blog-content iframe { width: 100%; aspect-ratio: 16 / 9; height: auto; border: 0; }
.blog-content table { display: block; overflow-x: auto; border-collapse: collapse; }
.blog-content blockquote { border-left: 3px solid currentColor; padding-left: 1em; opacity: .85; }
```

---

## 8. Check list for a template

- [ ] `BLOG_PAGE === null` → the template behaves exactly as before
- [ ] `/blog` and `/<other lang>/blog` list posts in the right language, with pagination
- [ ] `/blog/category/<slug>` shows the category name and its posts
- [ ] `/blog/<slug>` shows the title, date, cover image and content; images and videos fit on a phone
- [ ] `/blog/<wrong slug>` shows "not found"
- [ ] the language switcher on a post opens the same post in the other language
- [ ] the page source of a post has only one `<title>` and one `meta description` (the server's)
