# TASK: Install & Configure 4 UI/UX Skills for Google Antigravity

Bạn đang làm việc trong repository hiện tại. Hãy tự động cài đặt và cấu hình 4 UI/UX Skills để phục vụ việc thiết kế, phát triển và tối ưu giao diện website.

## 1. Skills cần cài đặt

Cài đặt từ các repository GitHub chính thức sau:

1. **UI/UX Pro Max**
   - Repo: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
   - Vai trò: Design system, typography, color palette, layout, UI/UX best practices.

2. **Frontend Design (Anthropic)**
   - Repo: https://github.com/anthropics/claude-code/tree/main/plugins/frontend-design
   - Vai trò: Tạo giao diện có bản sắc, tránh thiết kế AI đại trà.

3. **Avoid AI Design**
   - Repo: https://github.com/funboy322/avoid-ai-design
   - Vai trò: Phát hiện và loại bỏ các AI design patterns rập khuôn.

4. **Web Design Guidelines (Vercel)**
   - Repo: https://github.com/vercel-labs/agent-skills
   - Skill: web-design-guidelines
   - Vai trò: Kiểm tra UI/UX, accessibility, responsive và chất lượng frontend.

## 2. Quy trình cài đặt

### Bước 1: Kiểm tra repository

- Xác định root directory và cấu trúc project.
- Kiểm tra các skills đã được cài đặt trước đó.
- Xác định đường dẫn cài đặt skills được phiên bản Google Antigravity hiện tại hỗ trợ.
- Ưu tiên cài đặt ở cấp repository để có thể đồng bộ qua Git.
- Không ghi đè hoặc xóa cấu hình hiện tại.

### Bước 2: Tải và cài đặt

- Truy cập từng GitHub repository, đọc README và hướng dẫn cài đặt mới nhất.
- Ưu tiên phương pháp cài đặt chính thức hỗ trợ Google Antigravity.
- Nếu không có, sử dụng cấu trúc Agent Skills tương thích.
- Chỉ lấy các thư mục và tài nguyên cần thiết cho skill.
- Bảo toàn SKILL.md, references, scripts và các tài nguyên bắt buộc.
- Không tự tạo nội dung thay thế nếu không tải được skill gốc.
- Không cài thêm package hoặc chạy remote installation script không cần thiết.
- Không sử dụng symlink trỏ ra ngoài repository.
- Kiểm tra các scripts trước khi thực thi.

Cấu trúc dự kiến (điều chỉnh theo hướng dẫn Antigravity thực tế):

.agents/
  skills/
    ui-ux-pro-max/
    frontend-design/
    avoid-ai-design/
    web-design-guidelines/

### Bước 3: Cấu hình phối hợp

Thiết lập hướng dẫn để agent ưu tiên sử dụng các skill theo quy trình:

1. UI/UX Pro Max: nghiên cứu và xác định design direction.
2. Frontend Design: triển khai giao diện.
3. Avoid AI Design: kiểm tra và loại bỏ AI Slop.
4. Web Design Guidelines: đánh giá UX, accessibility và responsive.

Nếu Antigravity hỗ trợ project-level agent instructions, hãy tích hợp quy trình trên bằng cách cập nhật file cấu hình phù hợp, giữ nguyên các quy tắc hiện có.

Không sửa trực tiếp nội dung gốc của các skill nếu không cần thiết.

## 3. Nguyên tắc UI/UX mặc định

Áp dụng những nguyên tắc sau khi thực hiện các tác vụ frontend:

- Tránh generic AI-generated UI.
- Không mặc định sử dụng gradient tím/xanh, glassmorphism hoặc bento grid.
- Không lạm dụng rounded cards, shadows và decorative icons.
- Ưu tiên typography có bản sắc và visual hierarchy rõ ràng.
- Màu sắc, bố cục và chuyển động phải phù hợp với thương hiệu.
- Ưu tiên thiết kế có chủ đích, nhất quán và dễ sử dụng.
- Tôn trọng design system hiện tại của dự án.
- Không tự ý thay đổi giao diện hiện tại chỉ vì đã cài skill.
- Không thay đổi business logic, API, database hoặc chức năng đang hoạt động.

Các nguyên tắc trên là hướng dẫn, không phải lệnh cấm tuyệt đối đối với một phong cách thiết kế.

## 4. Xác minh sau cài đặt

Thực hiện kiểm tra:

- Cả 4 skill tồn tại đúng vị trí.
- Các file SKILL.md hợp lệ và có metadata cần thiết.
- Các file tham chiếu và script phụ thuộc không bị thiếu.
- Antigravity có thể nhận diện từng skill theo cơ chế discovery được hỗ trợ.
- Không có thay đổi không liên quan đến việc cài skill.
- Không có xung đột với project instructions hoặc skills hiện tại.

Nếu cần reload/restart Antigravity để nhận diện skill, hãy thông báo rõ.

## 5. Báo cáo kết quả

Sau khi hoàn tất, trả về:

1. Tên và đường dẫn của 4 skill đã cài.
2. Nguồn GitHub và commit/version tương ứng.
3. Các file đã thêm hoặc chỉnh sửa.
4. Trạng thái xác minh của từng skill: PASS / FAIL / NOT VERIFIED.
5. Những thao tác thủ công còn cần thực hiện (nếu có).

**IMPORTANT:**
- Đây là tác vụ cài đặt và cấu hình skills, KHÔNG phải redesign website.
- Không chỉnh sửa UI components, CSS hoặc cấu trúc trang hiện tại.
- Không thực hiện deployment.
- Nếu một skill không tương thích, hãy báo cáo nguyên nhân thay vì giả vờ cài thành công.
- Tự thực hiện toàn bộ các bước có thể thực hiện an toàn trong repository hiện tại.