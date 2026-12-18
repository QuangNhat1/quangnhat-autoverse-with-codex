# Kiểm thử

- npm test kiểm tra header thiếu, mesh trống, URI ngoài và metadata nhúng.
- npm run check và npm run build phải thoát 0.
- npm run browser tạo GLB tạm bằng Blender, kiểm tra chiều rộng trang chủ 390, 768 và 1366 px, chuyển VI, báo lỗi GLB hỏng, chọn camera, đổi nền, bật xoay, so pixel nền và tâm, chụp và kiểm tra liên kết PNG. Lỗi pageerror làm test thất bại.
- Chưa kiểm thử zoom, pan, cảm ứng, fullscreen, tải PNG xuống đĩa, WebGL bị tắt, Meshopt, context loss, GPU di động và thay tệp liên tục. Kiểm tra lại với xe, so ảnh gốc và từng vùng sơn trước nghiệm thu.

## Chia và ghép tệp

Chạy `node tests/parts.mjs` sau npm ci với Chromium và Python 3. Playwright phục vụ HTML từ bộ nhớ trong ngữ cảnh ngoại tuyến vì Chrome trên Cloud chặn đường dẫn file. Kiểm thử tải từng phần và ghi thư mục bằng bộ nhớ riêng của trình duyệt, thay hộp thoại chọn thư mục của hệ điều hành. Kiểm tra giới hạn 32 MiB mỗi ZIP, ghép sai thứ tự về đúng dữ liệu gốc, từ chối phần thiếu, trùng, khác bộ, lỗi CRC, sai SHA-256 và ghi đè. Dữ liệu thử là byte ngẫu nhiên, không dùng tài nguyên xe.
