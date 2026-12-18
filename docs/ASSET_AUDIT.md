# Kiểm kê đầu vào

Kho QuangNhat1/quangnhat-autoverse-with-codex trống khi bắt đầu. Không có lịch sử hay mã V0.2 để so sánh. Văn bản yêu cầu đọc được (20.936 byte).

| Nguồn | Kết quả |
|---|---|
| Mclaren_final.rar, cả lần gửi lại | BLOCKED vì giới hạn chuyển 32 MiB mỗi tệp |
| Working.rar | BLOCKED cùng lý do |
| autoverse-demo.zip | Chỉ được nhắc trong đề bài, chưa nhận |
| Eevee, Cycles, FBX, OBJ, MTL, texture, GLB khoảng 118 MB | Chưa xác nhận tồn tại hoặc kích thước |

Chưa có số liệu mesh, polygon, triangle, UV, vật liệu, pivot, animation, ánh sáng hay nội thất của xe. Chưa xác định bản nào giữ nhiều dữ liệu nhất. Không lấy thông số của mẫu thử làm số liệu xe.

Máy có Node 24.22.3, npm 11.19.1, Blender CLI 4.3.2 và Chromium 156. Đã chạy thử glTF Transform 4.5.1 và scripts/audit.py trên GLB khối lập phương do Blender xuất riêng ngoài Git (1 mesh, 12 tam giác). Đã cài libarchive-c 5.3 trong /workspace/scratch/av-archive trên Cloud và đọc được một RAR thử nghiệm dạng lưu không nén có GLB 1.936 byte. Chưa thử với RAR của người dùng.
