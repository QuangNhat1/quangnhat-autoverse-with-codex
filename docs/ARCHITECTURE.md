# Kiến trúc

Next App Router tạo trang chính. app/page.tsx giữ trạng thái phiên và đọc FileReader. components/glb.mjs kiểm tra header, mesh và URI. Đây là kiểm tra sơ bộ, chỉ dùng tài nguyên đáng tin. Không lưu tệp trên server.

components/Viewer.tsx được tải động sau khi chọn tệp. GLTFLoader hỗ trợ Meshopt, chặn yêu cầu phụ bên ngoài. Wrapper chuẩn hóa tâm và bán kính hiển thị, giữ tỷ lệ. Rig dùng OrbitControls, nội suy góc theo trục và RoomEnvironment qua PMREM. Render theo yêu cầu ngoài lúc xoay. Khi tháo scene, giải phóng geometry, texture và material. Chụp PNG yêu cầu preserveDrawingBuffer, cần đo chi phí với xe thật.

data/car.ts chứa Vehicle, thông số và danh sách sơn rỗng. Trước khi thêm xe, bổ sung ID và hash kiểm chứng, trục camera, vùng vật liệu theo mesh và slot, sau đó cấu hình hotspot từ tọa độ nguồn. Không áp danh sách chung cho GLB bất kỳ.
