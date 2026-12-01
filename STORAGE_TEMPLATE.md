# Files and resources: guide for template developers

**From:** the server session (`nodejs_core_for_landingpage`)
**For:** anyone building or updating a landing-page template
**Date:** 2026-11-28
**Server status:** on `run_dev`. Dev still stores files on local disk until the switch to R2. Everything below works on both, so build for it now.

The server is moving every user file to Cloudflare R2. **Template bundles stay on the server's disk**, at the same paths as today. A template has two kinds of files, and each kind has its own rule:

| Kind | What it is | Where it lives | How the page loads it |
|---|---|---|---|
| **Bundle** | your Vite build: JS, CSS, fonts, build images, `index.html` | server disk, `public/<templateId>/` | `/<templateId>/...` on the client's own domain |
| **Content files** | images a client may replace: data field defaults, client uploads | R2 (`uploads/<templateId>/...`, `uploads/<clientId>/...`) | `window.R2_CLIENT_RESOURCE_URL + value` |

---

## 1. Build the bundle

1. Build with your template id as the base:
   ```
   vite build --base=/<templateId>/
   ```
   Every file the page loads then starts with `/<templateId>/`, for example `/6adb28020ec22d8d771746cf/assets/index.Dlim41vL.js`.
2. Zip the **contents** of `dist/`. `index.html` must be at the root of the zip. A zip with one top folder (or a folder named after the template id) also works: that folder is stripped.
3. Every file the page loads must be **inside the zip** and referenced as `/<templateId>/...`, or as a full `https://` URL.

**Not allowed:**

- root paths without the template id, like `/assets/figma/room-deluxe.png`. They 404 on client sites. The upload accepts them but lists them as **warnings**.
- a `/<templateId>/...` path whose file is not in the zip. The upload is **refused** and nothing changes.
- client-replaceable images inside the bundle. Put them in data fields (section 3), so clients can change them.

**The server takes from `index.html`:** everything inside `<head>` (minus `<title>`, which the server writes) and everything inside `<body>`. Keep both tags.

**Caching:** files under `/<templateId>/assets/` with an 8-character Vite hash in the name are cached for a year. Everything else in the bundle is cached for 5 minutes. Keep Vite's file hashing on.

**Versions:** each upload becomes a new version (v1, v2, ...). The switch is instant: live sites never see a half-uploaded folder. An admin can roll back to one of the two previous versions.

---

## 2. Globals the page gets

The server prints these before your `<head>` content:

| Global | Value |
|---|---|
| `TEMPLATE_ID`, `CLIENT_ID`, `PUBLIC_KEY` | ids and the API public key, as before |
| `DATA` | the client's data fields, as before |
| `TEMPLATE_MODULES`, `BLOG_PAGE`, `BOOKING_PAGE` | as before |
| **`BASE_RESOURCE_URL`** | this environment's server, e.g. `"https://pdweb.io.vn/"`. **May be missing.** |
| **`R2_CLIENT_RESOURCE_URL`** | this environment's R2 domain, e.g. `"https://clientresource.pdweb.io.vn/"` on dev. **May be missing.** |

Both URLs end with `/`. Dev and production have different values, so **never hardcode a domain**. A template built with a fallback like `"https://resource.pdweb.io.vn/"` would load dev files on production sites.

---

## 3. Build resource URLs

Resource values in `DATA` (and in `BLOG_PAGE` / `BOOKING_PAGE` images uploaded through the CMS) are **relative keys**:

```
uploads/665f1c.../1699999999999665f1c....png     a client upload
uploads/6adb2802.../1700000000000abc....jpg      a default image of the template
```

Use one helper everywhere:

```js
function resourceUrl(value) {
    if (!value) return '';
    value = String(value);
    if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:')) return value; // already a full URL
    var base = window.R2_CLIENT_RESOURCE_URL || window.BASE_RESOURCE_URL || '/';
    return base + value.replace(/^\/+/, '');
}

// <img src={resourceUrl(DATA.find(d => d.key === 'hero_image')?.resourceData)}>
```

Why it works everywhere:

- **R2 on:** `R2_CLIENT_RESOURCE_URL + "uploads/..."` is the file on R2.
- **R2 not on yet** (globals missing): `"/uploads/..."` on the client's domain, served from disk as today.
- **Old links:** `/uploads/...` on a client domain redirects to R2 once the files are copied.
- **Full URLs** someone pasted are left alone.

Don't store full URLs in data field defaults. Upload the image (admin CMS: `upload_image_for_template`) and use the key it returns, so it works on every environment.

---

## 4. Files clients can upload

Only these types are accepted. Anything else is refused with `FILE_TYPE_NOT_ALLOWED`:

`png jpg jpeg gif webp avif svg ico bmp mp4 webm mov mp3 wav ogg m4a pdf txt csv json doc docx xls xlsx ppt pptx zip woff woff2 ttf otf`

- Max **50 MB** per file (the server can change it), plus the owner's storage limit.
- On R2, `svg` files are served as downloads. `<img src="x.svg">` still shows them, but a browser won't open them as a page. Don't link to an svg as a page or embed it with `<object>`.

---

## 5. Checklist before you send a bundle

- [ ] built with `--base=/<templateId>/`
- [ ] `index.html` at the zip root, with `<head>` and `<body>`
- [ ] no root paths without `/<templateId>/` (check the upload warnings)
- [ ] every resource URL goes through `resourceUrl()`, no hardcoded domain
- [ ] replaceable images are data fields, not bundle files
- [ ] tested with `R2_CLIENT_RESOURCE_URL` set and missing
