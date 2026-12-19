# Báo cáo 0.4.0

## Hình học và dung lượng

| GLB | Byte | Đỉnh xuất | Tam giác | IoU thẳng / chéo / ngang so với Ultra |
|---|---:|---:|---:|---|
| Ultra |122.090.352|2.382.139|3.995.599|Mốc so sánh|
| High |19.409.004|2.382.139|3.995.599|99,9987% / 99,9965% / 99,9932%|
| Medium |9.403.960|1.220.196|1.630.757|99,9962% / 99,9923% / 99,9911%|
| Low |5.872.296|803.192|823.531|99,9647% / 99,9581% / 99,9575%|

tests/geometry.mjs giải mã bốn GLB, chiếu tam giác trực giao trên lưới 1024 × 540 rồi lấy diện tích giao chia diện tích hợp. Kính được tính là đặc. Ultra Cycles và Ultra OBJ 0.3.0 có cùng vùng phủ tại cả ba góc trên lưới này. Phép đo không đánh giá độ giống vật liệu, phản xạ hay chi tiết bên trong. Bộ mới có 11 mesh, 40 primitive, 20 vật liệu và ba ảnh nhúng. High giảm khoảng 84,1% dung lượng so với Ultra. Có lượng tử hóa vị trí và pháp tuyến.

## Đo trên Cloud

Chromium headless 156.0.8078.79, WebGL 2, ANGLE Vulkan SwiftShader trên Linux giới hạn 4 CPU. Thử tự xoay ở mức Low bằng tests/performance.mjs với viewport 960 × 640. Mẫu phản ánh nhịp callback requestAnimationFrame, không đo số khung GPU hiển thị.

- Vùng vẽ khi tự xoay 624 × 362, 11 khoảng trong 15,954 giây, khoảng 0,69 Hz. JS heap từ 49,34 đến 50,16 MB. Thử ngắn chưa đánh giá được rò rỉ bộ nhớ. DPR phần mềm 0,65 khi xoay tự động, 1 khi dừng.
- HTML ngoại tuyến 390 × 844 hoàn tất ảnh chụp đầu có xe sau 10,97 giây. Web 960 × 768 sau 10,42 giây. Thời gian tính cả nạp trang, kiểm tra pixel và chụp ảnh. Chưa đo riêng thời điểm hiển thị khung đầu tiên.
- Dùng WebGL phần mềm trên Cloud còn chậm. Ưu tiên máy có tăng tốc phần cứng. Chưa xác nhận mục tiêu 60 FPS desktop hoặc 30 FPS di động. Cần đo trung vị, p95, VRAM, thời gian hiển thị frame đầu và nhiều lần đổi mức chi tiết trên máy thật.

Bản 0.4.1 tài liệu hóa giới hạn khi không có WebGL 2. Đã chạy tests/stills.mjs ở 1366 px trên web và 390 px ngoại tuyến, cả hai đọc được đủ 13 WebP. Đã chạy lại chế độ 3D ngoại tuyến ở 390 px, chụp được ảnh trang chủ sau 9,59 giây. Số đo SwiftShader trên đây là của bản 0.4.0.
