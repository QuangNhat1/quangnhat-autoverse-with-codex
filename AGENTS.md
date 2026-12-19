# Bàn giao

Dùng checkout hiện có của QuangNhat1/quangnhat-autoverse-with-codex. Đọc docs/PROGRESS.md trước. Không ghi đè nguồn hay đưa tệp xe vào Git. Tắt autoexec khi dùng Blender, chỉ xử lý bản sao. Không gửi tài nguyên ra ngoài. Xác minh quyền trước phát hành.

Giữ dữ liệu xe riêng trong data. Không bật sơn theo tên phỏng đoán, không thêm mô hình thay thế. Khi đổi viewer, chạy các bước README và cập nhật tình trạng test, audit, backlog. Chỉ báo FPS sau khi đo với đúng xe.

Từ 0.4.0, dùng scripts/export_blend.py với bản sao hai tệp Blender và scripts/prepare.mjs trước khi nén. Giữ hash GLB cũ cho chức năng mở tệp cục bộ. Chạy tests/geometry.mjs, tests/showroom.mjs và tests/blend.mjs khi có tài nguyên riêng. Kiểm tra cả trường hợp thiếu mô hình với npm run browser. Không lưu portal URL của môi trường trong mã.
