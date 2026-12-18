# Bàn giao 0.3.0

4/11 mục DONE trong PRODUCT_BACKLOG.md. Các mục có khối lượng khác nhau.

| Pha | Trạng thái | Kết quả và bước kế |
|---|---|---|
|1|IN PROGRESS|Đã ghép, đọc RAR và kiểm kê OBJ. Thiếu Working.rar, bản demo cũ và giấy phép.|
|2|IN REVIEW|scripts/export_720s.py, scripts/lod.mjs và tests/geometry.mjs tạo, kiểm tra bốn GLB. Cần so sánh với shader và texture gốc.|
|3|DONE|Next.js chạy với xe thật trong phiên Cloud, npm ci, TypeScript và build đạt.|
|4|IN REVIEW|components/Rig.tsx và Studio.tsx có camera, HDRI, hai nền, bóng xấp xỉ. Chờ thiết bị thật.|
|5|IN PROGRESS|data/car.ts, Viewer và Configurator bật theo hash. Đã tách sơn, mâm, cùm phanh, phát sáng và năm điểm. Chưa tách cơ khí, cabin hoặc động cơ.|
|6|IN PROGRESS|app/page.tsx và style.css dùng xe thật, EN/VI, tải PNG. Thông số vẫn theo đề bài vì proxy từ chối truy cập McLaren.|
|7|IN PROGRESS|Đã thử hình học, bản web và ngoại tuyến trong Chromium. SwiftShader chậm. Xem PERFORMANCE_REPORT.md.|
|8|BLOCKED|Đã có gói riêng. Chưa xác minh quyền công bố xe hoặc triển khai Vercel.|

Đầu vào và đầu ra riêng trong phiên Cloud ở /workspace/scratch/xe. Tệp gửi cho chủ xe ở /workspace/AutoVerse-720S.zip. Tệp trong Git không bao gồm mô hình. Ưu tiên kiểm tra Working.rar khi có, tìm MTL, bản Blender và texture gốc. Chưa biết gói đó có chứa gì.
