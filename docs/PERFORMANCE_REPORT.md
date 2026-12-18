# Báo cáo 0.3.0

## Hình học và dung lượng

| GLB | Byte | Đỉnh xuất | Tam giác | IoU thẳng / chéo / ngang so với Ultra |
|---|---:|---:|---:|---|
| Ultra |121.440.868|2.374.228|3.995.599|Mốc so sánh|
| High |15.909.268|2.374.228|3.995.599|99,9962% / 99,9951% / 99,9932%|
| Medium |8.081.052|1.202.564|1.606.775|99,9849% / 99,9770% / 99,9801%|
| Low |5.025.164|798.242|816.362|99,9420% / 99,9462% / 99,9445%|

tests/geometry.mjs giải mã bốn GLB, chiếu tam giác trực giao lên lưới 1024 × 540, rồi lấy diện tích giao chia diện tích hợp. Mặt kính tính là đặc. Chỉ đo độ phủ hình học, không đo độ chính xác vật liệu, phản xạ hay chi tiết bên trong. Tất cả mức có 7 mesh, 28 primitive và 19 vật liệu. High giảm khoảng 86,9% dung lượng so với Ultra mà vẫn giữ số tam giác. Vị trí và pháp tuyến có lượng tử hóa.

## Đo trên Cloud

Chromium headless 156.0.8078.79, WebGL 2, ANGLE Vulkan SwiftShader trên CPU Linux giới hạn 4 CPU, viewport 960 × 640. Mức Low. Thử auto-rotation bằng tests/performance.mjs. Mẫu chỉ phản ánh nhịp callback requestAnimationFrame, không đo số khung GPU hiển thị thực tế.

- Trước điều chỉnh, vùng vẽ 960 × 558, 6 khoảng trong 15,85 giây, khoảng 0,38 Hz. Đã dừng tiến trình sau khi lấy mẫu vì kiểm tra UI tiếp theo chậm.
- Lần cuối, giảm mật độ điểm ảnh xuống 0,65 trong lúc tự xoay trên renderer phần mềm. Vùng vẽ 624 × 362, 9 khoảng trong 16,24 giây, khoảng 0,55 Hz. JS heap từ 40,56 đến 41,37 MB. Thử ngắn chưa đánh giá được rò rỉ bộ nhớ. Bật lại mật độ 1 khi dừng xoay.
- Trên cùng môi trường, thử HTML ngoại tuyến với viewport 390 × 844, chụp được trang chủ có xe sau khoảng 12 giây tính cả nạp trang, kiểm tra pixel và chụp ảnh. Không coi đây là thời gian hiển thị khung đầu tiên.

Phần mềm render trên Cloud vẫn rất chậm. Ưu tiên mở bản riêng trên máy có GPU và tăng tốc phần cứng. Chưa xác nhận 60 FPS desktop hay 30 FPS di động. Cần đo median, p95, thời gian tới frame đầu, VRAM, mười chu kỳ thay xe và so ảnh cận cảnh trên các thiết bị thật.
