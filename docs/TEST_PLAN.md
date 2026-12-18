# Kiểm thử

- npm test kiểm tra header thiếu, mesh trống, URI ngoài và metadata nhúng.
- npm run check và npm run build phải thoát 0.
- npm run browser tạo GLB tạm bằng Blender, kiểm tra chiều rộng trang chủ 390, 768 và 1366 px, chuyển VI, báo lỗi GLB hỏng, chọn camera, đổi nền, bật xoay, so pixel nền và tâm, chụp và kiểm tra liên kết PNG. Lỗi pageerror làm test thất bại.
- Chưa kiểm thử zoom, pan, cảm ứng, fullscreen, tải PNG xuống đĩa, WebGL bị tắt, Meshopt, context loss, GPU di động và thay tệp liên tục. Kiểm tra lại với xe, so ảnh gốc và từng vùng sơn trước nghiệm thu.
