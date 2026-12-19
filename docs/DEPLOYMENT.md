# Chạy riêng và phát hành

Kho đích QuangNhat1/quangnhat-autoverse-with-codex, nhánh main. Các tệp xe, RAR và bản ngoại tuyến để ngoài Git. Ba GLB và hai HDRI cục bộ trong public/models bị bỏ qua bởi Git và .vercelignore. Tệp tĩnh vẫn truy cập được nếu máy chủ phục vụ chúng. Chạy trên loopback trong Cloud hoặc dùng HTTP Preview có xác thực chỉ dành cho chủ môi trường. Trường hợp thứ hai cần cấu hình cổng 3000 và bind 0.0.0.0 trong máy Cloud riêng. Không mở cổng công khai.

Sau khi tạo đủ tài nguyên theo ASSET_PIPELINE.md, chạy npm ci, npm run build, npm start -- -H 127.0.0.1. Xác minh GET / và các mô hình rồi chạy TEST_PLAN.md. Trang có thể khởi động từ checkout trống tài nguyên với tùy chọn xem GLB người dùng chọn.

Không phát hành HTML nhúng, ảnh, GLB hoặc triển khai Vercel trước khi kiểm tra giấy phép. Chưa có deployment công khai. Khi được phép, xác minh quyền dự án Vercel, chọn Next.js tại gốc với Node 24, chuẩn bị nơi lưu trữ được duyệt, kiểm tra HTTPS, SHA-256, cache, CORS, bộ nhớ và trình duyệt thật. Không tự chuyển tài nguyên sang dịch vụ bên ngoài.

Bản riêng 0.4.1 cần thêm bộ 13 ảnh trong public/models/views. Thư mục này nằm ngoài Git và Vercel. Khi chạy trong phiên Cloud không có HTTP Preview, máy chủ chỉ nghe loopback và cần khởi động lại sau khi máy ngủ.
