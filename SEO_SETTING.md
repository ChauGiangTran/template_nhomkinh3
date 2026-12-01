# TASK: RÀ SOÁT VÀ ĐIỀU CHỈNH SEO THEO CƠ CHẾ SERVER-SIDE INJECTION

Hệ thống backend PDTeam đã có cơ chế quản lý SEO và tự động inject các thẻ metadata, favicon vào HTML trả về cho trình duyệt.

Do đó, frontend template React + Vite KHÔNG chịu trách nhiệm tạo hoặc quản lý các thẻ SEO này.

Hãy rà soát toàn bộ project và điều chỉnh theo các yêu cầu sau:

### 1. Loại bỏ SEO implementation không thuộc trách nhiệm frontend

- Không tự tạo `<title>`, `<meta name="description">`, Open Graph meta tags hoặc các SEO metadata khác trong `index.html`.
- Không tự khai báo favicon bằng `<link rel="icon">` hoặc các favicon link khác.
- Không tạo component `SEOHead`, `SEOManager` hoặc helper chuyên quản lý và cập nhật SEO metadata ở frontend.
- Nếu trước đó đã triển khai các chức năng trên, hãy loại bỏ phần code do frontend tự quản lý SEO.
- Không xóa hoặc ghi đè các thẻ metadata, favicon được backend inject.

### 2. Giữ nguyên cơ chế SEO của backend

- Backend là nguồn dữ liệu duy nhất chịu trách nhiệm quản lý và render SEO Header Settings.
- Các giá trị người dùng nhập trong CMS phải được backend xử lý và inject vào HTML.
- Frontend không gọi API riêng để lấy SEO Header Settings nếu backend đã xử lý việc này.
- Không tự tạo mockdata SEO để ghi đè hoặc thay thế dữ liệu SEO từ server.

### 3. Kiểm tra index.html

- Rà soát toàn bộ metadata và favicon đang khai báo trong `index.html`.
- Chỉ giữ các thành phần thực sự cần thiết cho ứng dụng và theo contract triển khai.
- Không tự thêm metadata SEO mặc định hoặc favicon mặc định.
- Đảm bảo frontend build không tạo ra metadata trùng lặp với phần backend inject.

### 4. Bảo toàn các chức năng không thuộc SEO

- Không thay đổi giao diện, layout, routing hoặc chức năng website.
- Không ảnh hưởng đến cơ chế template.json, clientData, mockdata của nội dung website và các module đang tích hợp.
- Không chỉnh sửa backend hoặc CMS trong phạm vi task này.
- Không xóa các cấu hình cần thiết khác chỉ vì chúng nằm trong index.html.

### 5. Kiểm tra và báo cáo

Sau khi sửa:

- Rà soát toàn bộ source code để xác nhận frontend không còn tự quản lý SEO metadata và favicon.
- Kiểm tra index.html nguồn và HTML sau build.
- Xác định rõ các thẻ SEO sẽ do backend inject, không nhầm lẫn với những thẻ còn lại của frontend.
- Kiểm tra không có duplicate metadata do frontend tạo ra.
- Chạy build và xử lý lỗi phát sinh.

Báo cáo các file đã sửa, các thành phần đã loại bỏ và kết quả kiểm tra.

**Nguyên tắc quan trọng: Backend quản lý SEO, frontend template chỉ cung cấp giao diện website. Không triển khai lại chức năng SEO mà backend đã đảm nhiệm.**