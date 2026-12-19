# AutoVerse 3D · McLaren 720S

Bản 0.4.1 có hai nền studio, ba nguồn sáng HDR, bảy điểm trên xe, cấu hình sơn và bánh xe, ảnh PNG và giao diện Việt – Anh. Mô hình lấy từ Mclaren_final_cycles.blend trong Working.rar. Không cần tài khoản hay database.

**Tài nguyên riêng tư.** Git lưu mã, HDRI studio CC0 và công cụ chuyển đổi. Để mở xe tự động, cần đặt v4-high.glb, v4-medium.glb, v4-low.glb, v4-market.hdr và v4-esplanade.hdr trong public/models theo [quy trình Blender](docs/ASSET_PIPELINE.md). Nếu chưa có tài nguyên, chọn Open local GLB. Chỉ bật cấu hình theo bộ phận khi SHA-256 trùng với bản đã kiểm tra.

## Chạy cục bộ

Node 24, npm 11 và trình duyệt hỗ trợ WebGL 2 trên localhost hoặc HTTPS.

    npm ci
    npm run check
    npm test
    npm run build
    npm start -- -H 127.0.0.1

Khi phát triển, dùng npm run dev -- -H 127.0.0.1 thay cho build và start. Chạy npm run browser khi máy chủ hoạt động. Xem [kiểm thử](docs/TEST_PLAN.md).

## Demo riêng

Trong Cloud, mở trang chủ của ứng dụng trên cổng 3000. Nếu dùng bản ngoại tuyến, giải nén AutoVerse-720S-v0.4.1.zip rồi mở tệp HTML bằng Chrome hoặc Edge có tăng tốc đồ họa. Tệp nhúng ba mức chi tiết và ba nguồn sáng.

Chọn VI ở đầu trang. Kéo để xoay, cuộn để zoom, kéo chuột phải để pan. Trong Tùy chỉnh, chọn Sơn gốc và thử ánh sáng Leadenhall. Chọn Bánh trước trong menu camera rồi kéo Xoay bánh để xem mâm, đĩa phanh và lốp xoay quanh trục. Biểu tượng máy ảnh lưu tối đa sáu ảnh mỗi phiên. Mở Thư viện để tải PNG trước khi đóng trang.

Khi không thể mở WebGL 2, trang chuyển sang chế độ ảnh nếu có bộ kết xuất riêng trong public/models/views. Bạn có thể chọn tám góc xem, sáu màu xe và tải ảnh WebP. Bật WebGL 2 rồi tải lại để xoay tự do và tùy chỉnh vật liệu. Nếu không có cả ảnh lẫn WebGL 2, trang hiển thị thông báo lỗi.

## Tiếp tục dự án

Xem [tiến độ](docs/PROGRESS.md), [kiểm kê](docs/ASSET_AUDIT.md), [quyền sử dụng](docs/ASSET_LICENSES.md) và [backlog](docs/PRODUCT_BACKLOG.md). Nếu cần gửi demo V0.2 dung lượng lớn, có thể dùng [công cụ chia tệp](scripts/chia-tep.html).
