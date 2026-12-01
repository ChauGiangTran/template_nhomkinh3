# Hướng dẫn tổng thể triển khai project template mới

Tài liệu dùng làm hướng dẫn triển khai hoặc đầu vào cho AI khi xây dựng một project website template mới cho hệ thống PDTeam, theo cấu trúc React + Vite. Có thể sao chép riêng file này sang project mới.

Nội dung tổng hợp từ `TEMPLATE_CREATION_WORKFLOW.md`, `TEMPLATE_JSON_CONFIG.md`, `CLIENT_DATA_GUIDE.md` và cấu hình `vite.config.js` của project tham chiếu. Các tên page, route, lĩnh vực kinh doanh và dữ liệu ví dụ bên dưới phải được điều chỉnh theo project mới.

## 1. Thông tin đầu vào

Điền thông tin này trước khi triển khai:

| Thông tin | Giá trị cần cung cấp |
| --- | --- |
| Tên project / thương hiệu | `<PROJECT_NAME>` |
| Lĩnh vực và mục tiêu website | `<BUSINESS_DESCRIPTION>` |
| Thiết kế, màu sắc, font, logo, ảnh | `<DESIGN_REQUIREMENTS>` |
| Danh sách trang, route và chức năng | `<PAGES_AND_FEATURES>` |
| Template ID do hệ thống cấp | `<TEMPLATE_ID>` |
| API domain / resource domain | `<API_BASE_URL>` / `<API_RESOURCE_URL>` |
| File cấu hình nội dung | Ví dụ `src/assets/template.json` |
| Các form và tên field thực tế | `<CONTACT_FORMS_AND_FIELDS>` |
| Môi trường triển khai | Domain, cách phục vụ assets, cơ chế inject dữ liệu |

Nếu thiếu thông tin không cản trở dựng UI, dùng placeholder rõ ràng và ghi lại ở phần bàn giao. Không tự lấy ID, public key, khách hàng, nội dung hoặc payload của project cũ để dùng cho project mới. Template ID thật phải được cấu hình trước khi đóng gói bàn giao.

## 2. Nguyên tắc bắt buộc

1. Dựng UI tới đâu, tự động thêm/cập nhật `template.json` tới đó trong cùng lượt triển khai. Mỗi page, layout và nội dung cần quản trị vừa tạo phải có cấu hình tương ứng ngay; không đợi hoàn thành toàn bộ UI mới tổng hợp JSON.
2. Tạo `vite.config.js` ở root theo mẫu tại mục 4; assets build phải nằm trong thư mục mang Template ID.
3. Nội dung cần quản trị phải có field trong template JSON và được UI đọc qua adapter `clientData`.
4. Component không đọc trực tiếp `window.DATA`; adapter chịu trách nhiệm tìm dữ liệu, scope, normalize và fallback.
5. Mỗi batch chỉ chứa key của một layout; truyền đúng scope page/layout.
6. Có dữ liệu fallback để UI vẫn hiển thị khi thiếu dữ liệu hoặc API lỗi.
7. Đồng bộ route thật, `path` trong JSON và `getPageNameFromPath`.
8. Form liên hệ gửi qua API chung, có header `publickey`, payload theo field của project hiện tại.
9. Chỉ kết luận hoàn tất khi đã kiểm tra JSON, build, đường dẫn assets và runtime; ghi rõ phần chưa kiểm tra được.

## 3. Khảo sát hoặc khởi tạo project

### Project đã có code

- Đọc hướng dẫn trong repo, `package.json`, router, các page/component và cấu hình build.
- Kiểm tra trạng thái Git, giữ nguyên thay đổi không thuộc phạm vi công việc.
- Tìm adapter và helper hiện có trước khi tạo mới:

```sh
rg --files -g '!node_modules' -g '!dist' | rg '(^|/)(clientData|client-data|client_data|pageScope|page-scope|page_scope)\.(js|jsx|ts|tsx)$'
rg -n 'getClientDataValues|getClientData|getImageUrl|sendContactRequest|window\.DATA|getPageNameFromPath' src
```

Đọc file thật, xác nhận tên export và import bằng đường dẫn đúng. Không mặc định adapter luôn nằm ở `src/utils/clientData.js`, không tạo adapter trùng nếu đã có chức năng tương đương.

### Project tạo mới hoàn toàn

Khởi tạo React + Vite với các phiên bản dependency tương thích. Dùng package manager và lockfile thống nhất. Bổ sung router, Axios và thư viện giao diện theo nhu cầu; cấu hình Tailwind nếu thiết kế sử dụng Tailwind.

Cấu trúc gợi ý:

```text
project/
├── index.html
├── package.json
├── vite.config.js
├── static/
│   ├── manifest.xml
│   └── vite.svg
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── assets/template.json
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   └── utils/
│       ├── clientData.js
│       └── pageScope.js
└── NEW_PROJECT_MASTER_GUIDE.md
```

Đây là cấu trúc gợi ý cho repo mới; repo đã có cấu trúc riêng thì tích hợp theo cấu trúc đó.

## 4. Bắt buộc tạo `vite.config.js`

Tạo file thật tại root project mới, cùng cấp với `package.json`. Không chỉ mô tả cấu hình trong tài liệu và không để nguyên cấu hình Vite mặc định.

Mẫu dưới đây giữ cấu trúc build của project tham chiếu. Thay `REPLACE_WITH_TEMPLATE_ID` bằng Template ID thật:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteStaticCopy } from "vite-plugin-static-copy";

const TEMPLATE_ID = "REPLACE_WITH_TEMPLATE_ID";

export default defineConfig({
  base: "/",
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: "static/manifest.xml",
          dest: TEMPLATE_ID,
        },
        {
          src: "static/vite.svg",
          dest: TEMPLATE_ID,
        },
      ],
    }),
  ],
  build: {
    outDir: "dist",
    assetsDir: `${TEMPLATE_ID}/assets`,
    rollupOptions: {
      output: {
        entryFileNames: `${TEMPLATE_ID}/assets/[name].[hash].js`,
        chunkFileNames: `${TEMPLATE_ID}/assets/[name].[hash].js`,
        assetFileNames: `${TEMPLATE_ID}/assets/[name].[hash][extname]`,
      },
    },
  },
});
```

Điều kiện đi kèm:

- Có dependency `vite`, `@vitejs/plugin-react`, `vite-plugin-static-copy` với phiên bản tương thích. Không sao chép mù quáng phiên bản từ project cũ.
- `package.json` dùng `"type": "module"` để thống nhất với mẫu ESM trên.
- Có scripts `dev: vite`, `build: vite build`, `preview: vite preview`.
- Tạo đủ `static/manifest.xml` và `static/vite.svg` trước khi build. Nếu đổi tên icon, cập nhật cả copy target lẫn đường dẫn tham chiếu.
- Manifest phải theo cấu trúc hệ thống tiếp nhận yêu cầu. Mẫu tối thiểu của project tham chiếu là `<manifest><name>PROJECT_NAME</name></manifest>`; thay tên cho project mới.
- `TEMPLATE_ID` trong Vite phải đồng nhất với `FALLBACK_TEMPLATE_ID` trong adapter và Template ID của bản triển khai. Giá trị `window.TEMPLATE_ID` chỉ chọn dữ liệu lúc chạy, không đổi thư mục assets đã build.
- Không dùng ID cố định của project tham chiếu. Khi thay ID, build lại và kiểm tra các tham chiếu chứa ID cũ.
- Với `base: "/"`, server cần phục vụ assets từ `/<TEMPLATE_ID>/...`. Nếu môi trường dùng subpath khác, phải điều chỉnh và kiểm tra đồng bộ base, router, đường dẫn assets theo môi trường đó.

Kết quả build dự kiến:

```text
dist/
├── index.html
└── <TEMPLATE_ID>/
    ├── manifest.xml
    ├── vite.svg
    └── assets/
        ├── index.<hash>.js
        ├── index.<hash>.css
        └── ...các chunk và assets được Vite xuất ra
```

Assets được inline có thể không có file riêng. File trong `public/` không tự đi qua quy tắc đặt tên Rollup; nếu thêm thư mục này, kiểm tra riêng vị trí output. Không mặc định ảnh local nào cũng được chuyển vào thư mục Template ID.

Sửa `index.html` nguồn khi cần title, metadata, favicon hoặc script inject. Không sửa trực tiếp `dist/index.html` vì lần build sau sẽ ghi đè.

## 5. Xác định page, route và layout

Lập bảng theo chức năng thực tế trước khi viết JSON. Ví dụ tổng quát:

| page_name | path | layouts |
| --- | --- | --- |
| `Home` | `/` | `Header`, `Hero`, `FeatureGrid`, `Footer` |
| `Services` | `/services` | `Header`, `ServiceList`, `Footer` |
| `ServiceDetail` | `/services/:serviceId` | `Header`, `ServiceDetailInfo`, `Footer` |
| `Contact` | `/contact` | `Header`, `ContactForm`, `ContactInfo`, `Footer` |

- `page_name`: PascalCase hoặc tên rõ nghĩa, khớp scope UI.
- `path`: bắt đầu bằng `/`, khớp route thật; tham số động dùng `:paramName`.
- `layout_name`: PascalCase theo section/component.
- `key`: snake_case, nên có prefix theo layout, ví dụ `hero_title`.
- Danh sách dùng tên số nhiều; ảnh dùng hậu tố `_image`, `_logo`, `_icon`, `_resource`; link dùng `_url`, `_link`, `_href`.
- Nếu Header/Footer lấy dữ liệu theo page, phải có layout tương ứng trong từng page cần dùng. Xác định rõ page nào dùng `HeaderHero` thay cho `Header` nếu thiết kế có biến thể.

## 6. Tạo template JSON

### Cập nhật liên tục trong quá trình dựng UI

Khởi tạo `src/assets/template.json` ngay khi bắt đầu dựng UI, tối thiểu với `{ "pages": [] }` (hoặc dùng file cấu hình đã xác định của repo hiện có). Sau đó thực hiện theo từng page/section:

1. Khi tạo page/route, thêm ngay `page_name`, `path`, `layouts` tương ứng.
2. Khi dựng section/component nội dung, thêm ngay layout và các `data_fields` cần quản trị: text, ảnh, link, danh sách, cấu hình hiển thị hoặc field form.
3. Dùng nội dung đang dựng làm giá trị mặc định trong JSON, đặt đúng `key`, `valueType` và data key ngay từ đầu.
4. Kiểm tra schema của phần vừa thêm rồi nối phần UI đó qua `clientData` khi adapter đã sẵn sàng. Nếu đang dựng UI tĩnh trước, JSON vẫn phải cập nhật ngay và ghi lại phần chưa nối adapter.
5. Khi sửa tên, đổi nội dung mặc định, thêm/bớt field, xóa section hoặc đổi route, cập nhật JSON và các nơi sử dụng liên quan trong cùng lượt sửa. Với layout dùng chung, kiểm tra các page còn sử dụng trước khi xóa.
6. Trước khi chuyển sang phần tiếp theo, kiểm tra JSON parse được và phần UI vừa làm đã có đủ cấu hình tương ứng.

Đây là công việc tự động đi kèm mỗi lần tạo/sửa UI, không cần chờ người dùng nhắc tạo JSON riêng. Áp dụng vòng lặp **dựng một phần UI → cập nhật JSON của phần đó → kiểm tra và nối dữ liệu → tiếp tục phần kế tiếp**. Bước rà soát cuối chỉ kiểm tra tính đầy đủ và nhất quán, không phải thời điểm bắt đầu tạo JSON.

### Schema và kiểu dữ liệu

Root có `pages`; mỗi page có `page_name`, `path`, `layouts`; mỗi layout có `layout_name`, `data_fields`. Các danh sách này luôn là array. Mỗi field cấp `data_fields` có `key`, `valueType` và data key tương ứng.

| valueType | Data key | Nội dung |
| --- | --- | --- |
| `0` | `stringData` | Text, label, title, description, slug, màu CSS, class key |
| `1` | `numberData` | Số, giá, phần trăm, count, rating, khoảng cách |
| `2` | `booleanData` | Bật/tắt, hiển thị/ẩn |
| `3` | `urlData` | Route, anchor, URL ngoài, `mailto:`, `tel:`, URL video/embed |
| `4` | `resourceData` | Ảnh, logo, icon key, asset ID, media resource |
| `5` | `objectData` | Object cấu hình đơn như style, CTA, SEO |
| `6` | `objectDate` | Dữ liệu ngày giờ có cấu trúc |
| `7` | `arrayString` | Danh sách string |
| `9` | `arrayObject` | Danh sách object như menu, card, dịch vụ, gallery |

Không tự bổ sung type `8`. Number phải là số, boolean phải là boolean; không lưu chúng bằng string. Link dùng `urlData`, ảnh/icon/resource dùng `resourceData`.

### Ví dụ template hợp lệ

```json
{
  "pages": [
    {
      "page_name": "Home",
      "path": "/",
      "layouts": [
        {
          "layout_name": "Hero",
          "data_fields": [
            { "key": "hero_title", "valueType": 0, "stringData": "Tên thương hiệu" },
            { "key": "hero_image", "valueType": 4, "resourceData": "uploads/hero.jpg" },
            { "key": "hero_cta_url", "valueType": 3, "urlData": "#services" },
            { "key": "hero_tags", "valueType": 7, "arrayString": ["Uy tín", "Tận tâm"] },
            {
              "key": "hero_style",
              "valueType": 5,
              "objectData": {
                "backgroundColor": { "valueType": 0, "stringData": "#ffffff" },
                "overlayOpacity": { "valueType": 1, "numberData": 0.4 },
                "showOverlay": { "valueType": 2, "booleanData": true }
              }
            }
          ]
        },
        {
          "layout_name": "ServiceList",
          "data_fields": [
            {
              "key": "service_items",
              "valueType": 9,
              "arrayObject": [
                {
                  "id": { "valueType": 0, "stringData": "service-01" },
                  "title": { "valueType": 0, "stringData": "Dịch vụ mẫu" },
                  "image": { "valueType": 4, "resourceData": "uploads/service.jpg" },
                  "url": { "valueType": 3, "urlData": "#contact" },
                  "tags": { "valueType": 7, "arrayString": ["Nổi bật"] }
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

Ví dụ chỉ minh họa schema; khi triển khai phải bổ sung đủ các page/layout đã chốt và tạo section đích cho các anchor nếu sử dụng chúng.

### Quy tắc object, array và resource

- Mỗi property của item trong `arrayObject` phải là typed field có `valueType` và data key phù hợp. Áp dụng tương tự cho property cấu hình trong `objectData` theo mẫu trên.
- Danh sách chỉ gồm chuỗi dùng `arrayString`, không dùng `arrayObject`.
- `objectDate` giữ cấu trúc ngày giờ, ví dụ `{ "iso": "2026-10-05", "display": "05/10/2026", "timezone": "Asia/Ho_Chi_Minh" }`. Ngày chỉ để hiển thị text có thể dùng type `0`.
- `resourceData` có thể là URL đầy đủ, upload path, local asset path, asset ID, icon key hoặc chuỗi rỗng chờ thay ảnh. Kiểm tra adapter có hỗ trợ cách biểu diễn đã chọn.
- Ảnh/resource dạng đường dẫn dùng `getImageUrl`. Icon key như `camera` cần map qua thư viện icon; asset ID cần cơ chế resolve tương ứng, không mặc định mọi resource đều là URL ảnh.
- Nội dung và cấu hình có thể quản trị phải được thể hiện trong JSON; không giữ nội dung chính chỉ trong mock data rồi bỏ qua kết nối CMS.

Validate cú pháp sau khi tạo file, điều chỉnh đường dẫn nếu tên file khác:

```sh
node --input-type=module -e 'import fs from "node:fs"; JSON.parse(fs.readFileSync("src/assets/template.json", "utf8")); console.log("JSON parse OK");'
```

Parse thành công chỉ xác nhận cú pháp. Cần kiểm tra riêng cấu trúc, đúng kiểu dữ liệu, typed field lồng nhau và sự khớp nhau với route/layout/key trong UI.

## 7. Chuẩn bị adapter `clientData`

Nếu project có adapter, đọc và tái sử dụng API thật. Nếu project mới chưa có, tạo adapter hoặc đưa adapter đã được kiểm chứng vào rồi điều chỉnh cấu hình; không tạo helper rỗng hoặc chỉ đọc mock data.

### Dữ liệu backend inject

Backend khai báo dữ liệu trước script React. Ví dụ cấu trúc, các giá trị đều là placeholder:

```html
<script>
  window.TEMPLATE_ID = "TEMPLATE_ID_FROM_BACKEND";
  window.CLIENT_ID = "CLIENT_ID_FROM_BACKEND";
  window.PUBLIC_KEY = "PUBLIC_KEY_FROM_BACKEND";
  window.DATA = [
    {
      key: "hero_title",
      valueType: 0,
      stringData: "Nội dung riêng của khách hàng",
      layoutId: "LAYOUT_ID_FROM_BACKEND",
      usingOnPages: ["PAGE_ID_FROM_BACKEND"]
    }
  ];
</script>
```

Dữ liệu động phải được backend serialize an toàn khi nhúng vào HTML. Không đặt secret phía server vào bundle frontend. Khi chạy local chưa có dữ liệu inject, adapter dùng `window.TEMPLATE_ID || FALLBACK_TEMPLATE_ID`; cấu hình fallback ID theo project mới.

### Hợp đồng xử lý dữ liệu

1. Tìm các key trong `window.DATA` theo scope được yêu cầu.
2. Nếu đủ key, trả kết quả ngay, không gọi API lấy default.
3. Nếu thiếu, chỉ bổ sung các key thiếu từ default; không ghi đè dữ liệu khách hàng đã có.
4. Normalize theo `valueType`, parse `defaultValue` dạng JSON string khi cần và unwrap typed object lồng nhau.
5. Giữ đúng thứ tự key đầu vào. Key không tồn tại trả `""`, hoặc `null` ở chế độ full object.
6. Cache default value, page, layout và request đang chạy để tránh gọi trùng. Cache phải phù hợp với template/scope đang dùng.

Các API cần có hoặc có chức năng tương đương:

```js
getClientDataValues(keys, { pageName, layoutName }, returnFull = false);
getClientData(key, returnFull = false, { pageName, layoutName });
getImageUrl(value);
sendContactRequest(payload); // Khi có form contact.
```

- Ưu tiên batch `getClientDataValues` cho nhiều key trong cùng layout; layout khác dùng batch riêng.
- Có thể dùng `{ pageId, layoutId }` khi đã có ID chính xác.
- Ưu tiên ID truyền trực tiếp; nếu cần suy ra layout từ nhóm key trong dữ liệu inject thì phải kiểm tra đúng scope. Khi resolve default theo `layoutName`, dùng `pageName` để phân biệt layout trùng tên.
- `returnFull = true` dùng lấy metadata/debug; UI thông thường dùng giá trị đã normalize.
- Type `1` chuyển thành number, type `2` thành boolean đúng nghĩa; type `5`, `6`, `7`, `9` parse JSON string khi cần. Không dùng `Boolean("false")` làm phép chuyển đổi boolean.
- Text/link/resource sai kiểu trả chuỗi rỗng, array sai kiểu trả mảng rỗng. Unwrap từng property trong `arrayObject` để UI nhận object thường.
- `getImageUrl` cần xử lý chuỗi rỗng, sai kiểu, typed resource object, URL `http/https` và resource path. URL đầy đủ giữ nguyên; upload path nối resource domain. Xác minh riêng local path vì adapter có thể xem `/assets/...` là đường dẫn trên resource domain.

Khi triển khai adapter mới, xác nhận contract API thực tế cho default/page/layout từ backend hoặc adapter tham chiếu. Không tự suy đoán endpoint, response shape hay cách resolve ID.

## 8. Nối dữ liệu vào UI

Tạo fallback trước, sau đó cập nhật bằng dữ liệu hợp lệ. Ví dụ dành cho project có adapter tại `src/utils/clientData.js` và component tại `src/components/HomeHero.jsx`:

```jsx
import { useEffect, useState } from "react";
import { getClientDataValues, getImageUrl } from "../utils/clientData";

export default function HomeHero() {
  const [content, setContent] = useState({
    title: "Tên thương hiệu",
    image: "",
    tags: ["Uy tín", "Tận tâm"],
  });

  useEffect(() => {
    let active = true;

    async function loadContent() {
      try {
        const [title, image, tags] = await getClientDataValues(
          ["hero_title", "hero_image", "hero_tags"],
          { pageName: "Home", layoutName: "Hero" }
        );
        if (!active) return;

        setContent((prev) => ({
          ...prev,
          title: typeof title === "string" && title.trim() ? title : prev.title,
          image: getImageUrl(image) || prev.image,
          tags: Array.isArray(tags) && tags.length &&
            tags.every((tag) => typeof tag === "string") ? tags : prev.tags,
        }));
      } catch (error) {
        // Giữ fallback khi tải dữ liệu thất bại.
        console.error("Không thể tải nội dung Hero", error);
      }
    }

    loadContent();
    return () => { active = false; };
  }, []);

  return (
    <section>
      <h1>{content.title}</h1>
      {content.image && <img src={content.image} alt={content.title} />}
      <ul>{content.tags.map((tag, index) => <li key={index}>{tag}</li>)}</ul>
    </section>
  );
}
```

Lưu ý khi áp dụng:

- Mẫu trên giữ fallback khi text/mảng rỗng. Nếu CMS cho phép chủ động xóa nội dung, xác định quy tắc phân biệt giá trị rỗng hợp lệ với key thiếu trước khi áp dụng.
- Không dùng `newValue || fallback` cho số/boolean vì sẽ làm mất `0` và `false`; kiểm tra đúng kiểu và tính hợp lệ.
- Không gọi `.startsWith()` trực tiếp trên dữ liệu chưa normalize; không render typed object trực tiếp vào JSX.
- Mỗi ảnh bên trong danh sách cũng phải được resolve đúng cách. Kiểm tra các property cần render trước khi dùng.
- Với scope phụ thuộc route, effect phải chạy lại khi scope thay đổi và bỏ qua kết quả request cũ. Luôn chặn cập nhật state sau unmount.

## 9. Tạo hoặc cập nhật `pageScope`

Tìm helper hiện có trước. Nếu chưa có, tạo ở vị trí utils/helpers phù hợp. Sinh mapping từ `page_name` và `path` đã chốt trong JSON.

Ví dụ tương ứng với bảng route tại mục 5:

```js
export const getPageNameFromPath = (pathname) => {
  if (pathname === "/") return "Home";
  if (/^\/contact\/?$/.test(pathname)) return "Contact";
  if (/^\/services\/?$/.test(pathname)) return "Services";
  if (/^\/services\/[^/]+\/?$/.test(pathname)) return "ServiceDetail";
  return "Home";
};
```

- Route tĩnh so khớp chính xác, ưu tiên trước route động có thể bắt cùng URL.
- `:paramName` tương ứng một segment `[^/]+`; escape ký tự đặc biệt của phần path tĩnh nếu tự sinh regex.
- Route cụ thể hơn đứng trước route tổng quát hơn; regex phải khớp toàn bộ pathname và cho phép trailing slash bằng `/?$`.
- Dùng `pathname` từ router, không dùng cả query/hash làm path để so khớp.
- Fallback chọn theo project, thường là `Home`; việc hiển thị trang 404 do router xử lý riêng.
- Navbar/Footer dùng pageName từ helper và layoutName đúng với page hiện tại; dữ liệu cần cập nhật khi chuyển route.
- Khi thêm/sửa page, cập nhật router, JSON và helper trong cùng lượt thay đổi. Không sao chép nguyên mapping của project tham chiếu.

## 10. Kết nối form liên hệ

Nếu có form contact, mọi form thuộc phạm vi này đều phải gửi tới:

```text
POST /moduleapi/contactme/send_contact_request
Header: publickey: window.PUBLIC_KEY
```

Trước khi nối API, liệt kê các form và tên field thật. Khai báo `form_fields` bằng `arrayObject` nếu form được quản trị qua JSON; mỗi item gồm các typed field như `name`, `label`, `placeholder`, `input_type`. `name` là key dùng để bind input và tạo payload.

Ví dụ một item trong `form_fields.arrayObject`:

```json
{
  "name": { "valueType": 0, "stringData": "fullName" },
  "label": { "valueType": 0, "stringData": "Họ và tên" },
  "placeholder": { "valueType": 0, "stringData": "Nhập họ và tên" },
  "input_type": { "valueType": 0, "stringData": "text" }
}
```

Nếu adapter chưa có helper gửi contact, bổ sung tương đương mẫu này vào adapter, dùng Axios và `API_BASE_URL` đã cấu hình:

```js
export const sendContactRequest = async (payload) => {
  const publicKey = window.PUBLIC_KEY;
  if (!publicKey) {
    throw new Error("Chưa có cấu hình gửi liên hệ. Vui lòng thử lại sau.");
  }

  const response = await axios.post(
    `${API_BASE_URL}/moduleapi/contactme/send_contact_request`,
    payload,
    { headers: { publickey: publicKey } }
  );
  return response.data;
};
```

Ví dụ nếu form thực tế có `fullName`, `phone`, `note`:

```js
await sendContactRequest({
  subject: "",
  fullName: formData.fullName,
  phone: formData.phone,
  note: formData.note,
});
```

- Payload phải theo field thật; không ép mọi template dùng `name`, `sdt`, `loinhan` hoặc payload của ví dụ trên.
- Nếu không có subject, có thể gửi `subject: ""`.
- Dùng controlled state hoặc lấy dữ liệu an toàn từ `FormData`; validate field bắt buộc và định dạng phù hợp trước khi gửi.
- Có trạng thái loading/success/error, khóa gửi lặp khi đang xử lý, bắt lỗi và hiển thị thông báo dễ hiểu.
- Không gửi nếu thiếu `window.PUBLIC_KEY`, trừ khi contract backend xác nhận cho phép rỗng.
- Chỉ báo thành công sau khi phản hồi đáp ứng quy ước thành công của API thực tế; không tự giả định response shape.
- Kiểm tra bằng môi trường test hoặc mock trước. Ghi rõ nếu chưa kiểm chứng gửi thật tới backend.

## 11. Quy trình triển khai theo thứ tự

1. Đọc đầu vào, khảo sát repo hoặc khởi tạo project, xác định package manager.
2. Chốt bảng page → route → layout và danh sách chức năng/form.
3. Tạo `vite.config.js`, static files, cấu hình Template ID và các scripts.
4. Khởi tạo `template.json` ngay khi bắt đầu dựng UI; xác định nội dung cần quản trị cho phần sắp triển khai.
5. Tìm/đọc hoặc triển khai adapter `clientData`, cấu hình domain, fallback ID, normalize, cache và scope.
6. Dựng lần lượt từng page/section; làm tới đâu tự thêm/cập nhật page, layout, field và default value trong `template.json` tới đó, validate phần vừa sửa rồi nối UI bằng batch, giữ fallback và xử lý lỗi.
7. Trong mỗi lượt thêm/sửa route, đồng bộ router, `path` trong JSON và `pageScope`; tiếp tục vòng lặp ở bước 6 cho phần UI tiếp theo.
8. Rà soát toàn bộ UI và JSON đã được cập nhật xuyên suốt quá trình, bổ sung phần còn thiếu và kiểm tra tính nhất quán.
9. Nối Navbar/Footer theo route và các form contact theo field thật.
10. Build, kiểm tra output, thử runtime và sửa lỗi trong phạm vi triển khai.
11. Bàn giao source, JSON, cấu hình và báo cáo kiểm tra. Upload/deploy khi nằm trong yêu cầu triển khai.

## 12. Kiểm tra và tiêu chí hoàn tất

Dùng package manager của repo, ví dụ với npm:

```sh
npm run build
npm run preview
```

Chạy lint/test nếu project có cấu hình tương ứng. Kiểm tra diff trước bàn giao nếu dùng Git:

```sh
git diff --check
git status --short
```

### JSON và dữ liệu

- [ ] JSON parse được; root/page/layout/data field đúng schema.
- [ ] `template.json` được tạo từ đầu và cập nhật cùng mỗi phần UI; mọi phần UI đã dựng đều có cấu hình nội dung cần quản trị tương ứng.
- [ ] `valueType` khớp data key và kiểu giá trị, kể cả field lồng nhau.
- [ ] Đủ page/layout/key mà UI đang dùng; không dùng lẫn dữ liệu project cũ.
- [ ] Route thật, JSON và `pageScope` khớp nhau, kể cả route động/trailing slash.
- [ ] Dữ liệu inject đủ key không gọi default; thiếu một phần chỉ bổ sung phần thiếu.
- [ ] Key trùng giữa page/layout vẫn lấy đúng scope, dữ liệu khách hàng không bị default ghi đè.
- [ ] `0`, `false`, chuỗi rỗng và mảng rỗng được xử lý đúng quy tắc đã chọn.

### Cấu hình Vite và đóng gói

- [ ] Có file thật `vite.config.js` tại root, theo mẫu mục 4.
- [ ] Template ID đã thay bằng ID thật và đồng nhất với adapter/backend.
- [ ] `dist/index.html` tham chiếu đúng JS/CSS trong `/<TEMPLATE_ID>/assets/` theo cấu hình base.
- [ ] Có `dist/<TEMPLATE_ID>/manifest.xml`, icon và assets cần thiết.
- [ ] Các URL ảnh/static file hoạt động khi chạy bản build; không chỉ kiểm tra dev server.
- [ ] Server triển khai hỗ trợ truy cập trực tiếp/reload route con của SPA.

### Runtime và form

- [ ] Các page chính và route động hiển thị được; chuyển trang cập nhật Header/Footer đúng scope.
- [ ] Không trắng màn hình, không có lỗi typed object trong JSX hoặc `startsWith is not a function`.
- [ ] API lỗi, thiếu key, dữ liệu sai kiểu vẫn giữ UI hoạt động.
- [ ] Kiểm tra giao diện mobile/desktop, điều hướng, ảnh, CTA và form theo thiết kế.
- [ ] Mỗi form gửi đúng endpoint, header `publickey` và payload theo tên field thật.
- [ ] Form có loading/success/error, không gửi lặp; thiếu public key báo lỗi thay vì crash.
- [ ] Build và các kiểm tra áp dụng đã chạy thành công; phần chưa kiểm chứng có ghi rõ.

### Bộ bàn giao

- Source UI và router hoàn chỉnh theo phạm vi.
- Template JSON dùng để cấu hình nội dung CMS.
- Adapter dữ liệu, route scope và helper contact nếu có form.
- `vite.config.js`, static files, scripts và lockfile phù hợp.
- Hướng dẫn chạy/build, thông tin cần cấu hình phía backend, kết quả kiểm tra và giới hạn còn lại.
- Bản `dist/` nếu yêu cầu bàn giao bản build; không mặc định commit thư mục build vào Git.

## 13. Mẫu yêu cầu dùng cho project tiếp theo

Sao chép đoạn dưới, điền thông tin và đính kèm file hướng dẫn này:

```text
Hãy triển khai project website template mới theo NEW_PROJECT_MASTER_GUIDE.md.

Thông tin project:
- Tên/thương hiệu: ...
- Lĩnh vực, mục tiêu và nội dung: ...
- Thiết kế/tham chiếu, màu, font, ảnh: ...
- Các trang, route và chức năng: ...
- Template ID: ...
- API domain / resource domain: ...
- Các form và tên field: ...
- Môi trường triển khai: ...

Yêu cầu thực hiện:
1. Khảo sát repo hoặc khởi tạo cấu trúc React + Vite phù hợp.
2. Chốt page/route/layout và khởi tạo template.json ngay từ đầu. Trong lúc dựng UI,
   làm tới đâu tự thêm/cập nhật page, layout, field và default value vào JSON tới đó,
   trong cùng lượt triển khai; không chờ làm xong toàn bộ UI hoặc chờ mình nhắc.
   Mỗi lần sửa/xóa UI cũng đồng bộ JSON, kiểm tra schema phần vừa sửa rồi nối dữ liệu.
3. Bắt buộc tạo file vite.config.js thật tương tự mẫu trong hướng dẫn:
   copy manifest/icon vào dist/<TEMPLATE_ID>/ và build JS/CSS/assets vào
   dist/<TEMPLATE_ID>/assets/, có hash trong tên file.
4. Dùng Template ID của project mới, đồng nhất cấu hình build và adapter.
5. Tái sử dụng hoặc triển khai clientData, nối UI theo batch và scope,
   normalize typed data, có fallback và xử lý lỗi.
6. Đồng bộ router, JSON, pageScope; Navbar/Footer theo đúng page.
7. Nếu có contact form, nối API chung với publickey và payload theo field thật.
8. Hoàn thiện UI, chạy các kiểm tra phù hợp, build và kiểm tra output/runtime.
9. Bàn giao file đã tạo/sửa, cách chạy và kết quả xác minh; ghi rõ phần còn thiếu.

Tích hợp các tài liệu chuyên biệt:

Ngoài NEW_PROJECT_MASTER_GUIDE.md, trước khi triển khai template phải kiểm tra và tuân thủ các file hướng dẫn chuyên biệt được cung cấp kèm theo (nếu có), ví dụ STORAGE_TEMPLATE.md, SEO_SETTING.md, BLOG_MODULE_GUIDE.md, CONTACT_MODULE_GUIDE.md...

Các tài liệu chuyên biệt quy định chi tiết cách tích hợp từng chức năng/module. Khi có quy định riêng, phải tuân thủ đúng phạm vi và trách nhiệm được xác định trong tài liệu đó. Không tự triển khai lại chức năng đã được backend đảm nhiệm.

Không sao chép ID hoặc nghiệp vụ riêng của project tham chiếu vào project mới.
```
