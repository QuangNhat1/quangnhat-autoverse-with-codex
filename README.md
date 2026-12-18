# AutoVerse 3D · McLaren 720S

Bản kỹ thuật của studio WebGL 2. Chưa tích hợp xe. Chọn **Explore in 3D → Open local GLB** để đọc bản GLB 2.0 tự chứa trên thiết bị. Không gửi tệp tới máy chủ. Không mở trực tiếp RAR, Blender, Draco hay KTX2.

Dùng Node 24 và npm 11 tại thư mục gốc.

    npm ci
    npm run check
    npm test
    npm run build
    npm start -- -H 0.0.0.0

Mở cổng 3000. Khi phát triển dùng npm run dev thay cho build và start. Chạy npm run browser từ terminal khác khi server hoạt động, cần Blender và Chromium. Đặt CHROME nếu Chromium không ở /usr/bin/chromium.

Kéo để xoay, cuộn để zoom, kéo chuột phải để pan. Chọn camera, nền sáng hoặc tối, tự xoay hoặc chụp ảnh. Gallery giữ tối đa sáu ảnh trong phiên trang, nhấp để tải PNG. Tải lại trang sẽ xóa phiên. Tệp lớn có thể vượt bộ nhớ GPU.

Đọc [tiến độ](docs/PROGRESS.md), [kiểm kê](docs/ASSET_AUDIT.md) và [backlog](docs/PRODUCT_BACKLOG.md) trước khi tích hợp xe.

### Gửi tệp nguồn lớn cho phiên phát triển

Tải [công cụ chia tệp](scripts/chia-tep.html) xuống máy, mở bằng Chrome hoặc Edge, chọn tệp rồi chọn **Lưu tất cả vào thư mục**. Gửi đủ các ZIP đã đánh số của một lần chia. Xem [cách ghép và kiểm tra](docs/ASSET_PIPELINE.md#chuyển-tệp-lớn-vào-cloud).
