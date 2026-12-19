# Bàn giao 0.4.1

5/11 mục DONE trong PRODUCT_BACKLOG.md. Số mục hoàn thành không thể hiện tỷ lệ khối lượng.

| Pha | Trạng thái | Kết quả và bước kế |
|---|---|---|
|1|IN PROGRESS|Đã kiểm hai RAR, bản Blender, FBX, MTL, OBJ và ảnh nhúng. Chưa có mã demo V0.2 hay tài liệu cho phép công bố.|
|2|DONE|scripts/export_blend.py, prepare.mjs và lod.mjs tạo bốn GLB. Kiểm tra đường bao, ảnh nhúng và trục bánh đạt. Đã đối chiếu ảnh nguồn Cycles. Shader web là xấp xỉ.|
|3|DONE|Cài sạch, TypeScript, 4 ca unit và production build đều đạt.|
|4|IN REVIEW|Rig.tsx và Studio.tsx dùng camera, ba nguồn sáng HDR, hai nền, bóng tiếp xúc xấp xỉ. Cần kiểm tra cảm ứng thật.|
|5|IN PROGRESS|Viewer, Configurator và data/car.ts hỗ trợ cấu hình theo hash, xoay bánh, đèn bên hông trước và bảy điểm. Thiếu dữ liệu cơ khí, cabin và động cơ.|
|6|IN PROGRESS|Giao diện EN/VI, chụp PNG, bảng chỉnh bánh trên điện thoại và thư viện WebP khi thiếu WebGL 2. Số liệu vẫn theo đề bài vì proxy trả 403 khi truy cập McLaren.|
|7|IN PROGRESS|Kiểm tra web và ngoại tuyến, gồm chọn chi tiết bánh và đổi góc xoay. Cần đo trên GPU thật.|
|8|BLOCKED|Có bản chạy riêng trong Cloud và HTML ngoại tuyến. Chưa có bằng chứng cấp phép công bố lên Vercel.|

Tại phiên Cloud này, bản sao nguồn nằm trong /workspace/scratch/working/work. GLB và bản đồ ánh sáng nằm ở /workspace/scratch/working/final. Gói của chủ tài nguyên ở /workspace/AutoVerse-720S-v0.4.1.zip. Ảnh, High và Ultra riêng trong /workspace/AutoVerse/v0.4. Không có tài nguyên xe trên GitHub.

Tiếp theo, xác minh giấy phép và thông số hãng, đối chiếu V0.2 nếu có, thử GPU thật và đánh giá độ phản chiếu của kính. Xem ASSET_AUDIT.md trước khi thay đổi vật liệu hoặc tách thêm cơ khí.

Trong phiên Cloud thiếu WebGL 2, Chromium mở giao diện tiếng Việt ở chế độ ảnh. WebGL 2 đã thử riêng bằng Playwright với SwiftShader. Cả 13 ảnh WebP dùng chung một xe ở mức Medium. Không tính đổi ảnh là tính năng xoay tự do.
