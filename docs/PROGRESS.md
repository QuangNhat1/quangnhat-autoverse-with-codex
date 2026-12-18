# Bàn giao 0.1.0

3/11 mục DONE theo PRODUCT_BACKLOG.md. Số mục không biểu diễn phần trăm chất lượng xe.

| Pha | Trạng thái | Kết quả và bước kế |
|---|---|---|
|1|IN PROGRESS|docs/ASSET_AUDIT.md và PRD đã có. Cần đủ RAR và V0.2|
|2|BLOCKED|scripts/audit.py chạy với mẫu test. Chưa xử lý xe|
|3|IN PROGRESS|app, data, components cài sạch và build đạt. Chờ GLB thật|
|4|IN REVIEW|Viewer và điều khiển cơ bản chạy trên Chromium. Cần kiểm tra cảm ứng và HDRI|
|5|BLOCKED|Không bật đổi màu, hotspot, nội thất và cơ cấu xe khi chưa có mapping|
|6|IN PROGRESS|Trang chủ, thông số theo đề bài, thư viện và chuyển ngôn ngữ. Chờ nguồn hãng|
|7|IN PROGRESS|4/4 unit, browser, TypeScript, build đạt. npm audit 0 sau override glob cho Caporal. Chưa đo xe|
|8|IN PROGRESS|Đã chuẩn bị mã và hướng dẫn. Chưa phát hành web|

Tiếp theo nhận các phần tối đa 30 MiB hoặc đường dẫn được cấp quyền, đối chiếu hash, chạy quy trình ASSET_PIPELINE.md. Proxy hiện chặn cars.mclaren.com. Đề xuất quyền đọc trong bản nháp môi trường.

### Công cụ nhận tệp cho mục 02

Hai lượt tải Mclaren_final.rar tiếp theo vẫn vượt giới hạn 32 MiB. Đã có scripts/chia-tep.html chạy ngoại tuyến và scripts/join_parts.py. Xem ASSET_PIPELINE.md để ghép một bộ ZIP. Chưa nhận được byte nào của mô hình. Mục 02 vẫn BLOCKED.
