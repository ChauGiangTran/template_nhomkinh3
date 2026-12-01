# AGENTS.md - Quy định & Quy trình UI/UX cho Project

Tài liệu này định nghĩa quy trình phối hợp giữa 4 UI/UX Skills và các nguyên tắc thiết kế mặc định cho Google Antigravity trong repository này.

---

## 1. Quy trình phối hợp 4 UI/UX Skills

Khi thực hiện các tác vụ thiết kế, phát triển và tối ưu giao diện website, Agent tuân thủ quy trình 4 bước chuẩn sau:

```
┌────────────────────────┐      ┌────────────────────────┐
│ 1. UI/UX Pro Max       │ ───> │ 2. Frontend Design     │
│ (Nghiên cứu & Định hướng)│      │ (Triển khai giao diện) │
└────────────────────────┘      └────────────────────────┘
            │                                │
            ▼                                ▼
┌────────────────────────┐      ┌────────────────────────┐
│ 3. Avoid AI Design     │ ───> │ 4. Web Design          │
│ (Rà soát & Xóa AI Slop)│      │    Guidelines (Audit)  │
└────────────────────────┘      └────────────────────────┘
```

### Bước 1: UI/UX Pro Max (`ui-ux-pro-max`)
- **Vai trò:** Nghiên cứu & xác định design direction, design tokens, bảng màu, typography, layout, icons và biểu đồ.
- **Cách dùng:**
  - Tra cứu hướng dẫn bằng script:
    ```bash
    python3 .agents/skills/ui-ux-pro-max/scripts/search.py "<từ khóa tìm kiếm>"
    ```
  - Đọc `references/quick-reference.md` và `references/pro-rules.md` trong `.agents/skills/ui-ux-pro-max/` theo nhu cầu.
  - Thiết lập design system và phong cách phù hợp với loại hình sản phẩm trước khi code.

### Bước 2: Frontend Design (`frontend-design`)
- **Vai trò:** Triển khai giao diện có bản sắc riêng, gắn liền với ngữ cảnh thực tế của sản phẩm, tránh thiết kế AI đại trà.
- **Cách dùng:**
  - Tham khảo `.agents/skills/frontend-design/SKILL.md`.
  - Mở đầu bằng điểm đặc trưng nhất của sản phẩm thay vì các mẫu hero rập khuôn.
  - Chọn typography có chủ đích, thiết lập visual hierarchy rõ ràng.
  - Cấu trúc layout và nhịp điệu không gian phục vụ trực tiếp cho nội dung.

### Bước 3: Avoid AI Design (`avoid-ai-design`)
- **Vai trò:** Kiểm tra và loại bỏ các AI design patterns rập khuôn (cả first-order như gradient tím/xanh, Inter, 3 card tròn; và second-order như cream-terracotta, all-caps mono chrome).
- **Cách dùng:**
  - Chạy bộ scanner độc lập kiểm tra mã nguồn:
    ```bash
    node .agents/skills/avoid-ai-design/scripts/detect.mjs src/
    ```
  - Tra cứu danh mục 67 đặc điểm AI tại `.agents/skills/avoid-ai-design/references/ai-tells-catalog.md`.
  - Thay thế các lựa chọn mặc định bằng quyết định thiết kế có chủ đích.

### Bước 4: Web Design Guidelines (`web-design-guidelines`)
- **Vai trò:** Đánh giá toàn diện về UX, Accessibility (A11y), Responsive, Forms, Focus States và Motion.
- **Cách dùng:**
  - Đối chiếu mã nguồn theo quy chuẩn tại `.agents/skills/web-design-guidelines/references/guidelines.md`.
  - Kiểm tra các tiêu chuẩn: Accessibility (tương phản màu ≥ 4.5:1, `aria-label`, thẻ ngữ nghĩa, điều hướng bàn phím), Focus states, Forms (`autocomplete`, nhãn bấm được, phản hồi lỗi), và `prefers-reduced-motion`.

---

## 2. Nguyên tắc UI/UX mặc định

Khi thực hiện các tác vụ frontend trong dự án:

1. **Tránh generic AI-generated UI:** Không chấp nhận giao diện trung bình, thiếu cá tính thương hiệu.
2. **Không mặc định sử dụng gradient tím/xanh, glassmorphism hoặc bento grid:** Chỉ sử dụng khi brief hoặc thương hiệu yêu cầu rõ ràng.
3. **Không lạm dụng rounded cards, shadows và decorative icons:** Ưu tiên cấu trúc nội dung thực tế và nhịp điệu trực quan.
4. **Ưu tiên typography có bản sắc và visual hierarchy rõ ràng:** Ghép font có sự tương phản, phân cấp kích thước và khoảng cách hợp lý.
5. **Màu sắc, bố cục và chuyển động phải phù hợp với thương hiệu:** Sử dụng màu chủ đạo rõ ràng kèm màu nhấn có chủ đích.
6. **Ưu tiên thiết kế có chủ đích, nhất quán và dễ sử dụng:** Mỗi thành phần UI phải có mục đích phục vụ người dùng.
7. **Tôn trọng design system hiện tại của dự án:** Tuân thủ hướng dẫn tại `NEW_PROJECT_MASTER_GUIDE.md` và các quy ước hiện hữu của dự án.
8. **Không tự ý thay đổi giao diện hiện tại chỉ vì đã cài skill:** Chỉ tối ưu hoặc tái cấu trúc khi có yêu cầu cụ thể.
9. **Bảo toàn chức năng:** Không thay đổi business logic, API, database hoặc chức năng đang hoạt động.

> *Lưu ý: Các nguyên tắc trên là hướng dẫn định hướng chất lượng, không phải lệnh cấm tuyệt đối đối với một phong cách thiết kế cụ thể.*

