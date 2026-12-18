# AutoVerse 3D · McLaren 720S

Bản 0.3.0 hiển thị xe từ Mclaren_final.obj của người dùng. WebGL 2 cung cấp góc nhìn 360°, hai studio, cấu hình vật liệu, đèn, năm điểm tương tác và thư viện PNG. Không cần tài khoản hay database.

**Tài nguyên xe riêng tư.** Kho này chứa mã, HDRI CC0 và công cụ chuyển đổi. Các GLB không nằm trên GitHub. Để tự mở xe cần đặt high.glb, medium.glb và low.glb đã xác minh trong public/models trước khi chạy. Xem [quy trình dựng từ OBJ](docs/ASSET_PIPELINE.md). Nếu chưa có tài nguyên, chọn Open local GLB. Tệp khác chỉ dùng được trình xem chung. Cấu hình theo bộ phận cần hash đúng trong data/car.ts.

## Chạy cục bộ

Node 24, npm 11 và trình duyệt hỗ trợ WebGL 2 trên localhost hoặc HTTPS.

    npm ci
    npm run check
    npm test
    npm run build
    npm start -- -H 127.0.0.1

Khi phát triển, dùng npm run dev -- -H 127.0.0.1 thay cho build và start. Chạy npm run browser sau khi server hoạt động. Xem [kiểm thử xe và bản ngoại tuyến](docs/TEST_PLAN.md).

## Bản xem riêng

Mở AutoVerse-720S.html đã giải nén bằng Chrome hoặc Edge trên máy bật tăng tốc đồ họa. Tệp nhúng sẵn ba mức chi tiết và HDRI. Không cần tải gì thêm.

Bấm VI để chuyển ngôn ngữ. Kéo để xoay, cuộn để zoom, kéo phải để pan. Tùy chỉnh sơn, mâm và cùm phanh trong Configurator. Dùng biểu tượng máy ảnh và mở Gallery để tải PNG. Tối đa sáu ảnh trong phiên, không lưu khi tải lại trang.

## Tiếp tục dự án

Đọc [tiến độ](docs/PROGRESS.md), [kiểm kê](docs/ASSET_AUDIT.md), [quyền sử dụng](docs/ASSET_LICENSES.md) và [backlog](docs/PRODUCT_BACKLOG.md). Để gửi thêm Working.rar hoặc demo lớn, tải [công cụ chia tệp](scripts/chia-tep.html), mở bằng Chrome hoặc Edge và gửi đủ các ZIP cùng bộ.
