# Xử lý trên bản sao

1. Nhận đủ các phần theo số thứ tự, kiểm tra SHA-256 trước và sau ghép. Chỉ ghép nhị phân nếu tệp được cắt byte. Với RAR nhiều volume, giải nén từ part đầu bằng công cụ tương thích. Kiểm tra đường dẫn và dung lượng trước giải nén vào thư mục riêng ngoài Git.
2. Lưu bảng tên, dung lượng, hash và giấy phép. Đọc demo V0.2, đối chiếu loader, trục, texture và tên vật liệu với tài nguyên gốc.
3. Chạy từ thư mục dự án trên từng bản sao. Đọc JSON trong stdout. Script chỉ đếm mesh instance trước modifier trong scene hiện hành. MTL đi kèm OBJ. Kiểm tra thủ công liên kết ngoài, UDIM và thư viện Blender.

       blender -b --factory-startup --disable-autoexec -t 2 --python-exit-code 1 -P scripts/audit.py -- /path/copy.blend
       node_modules/.bin/gltf-transform inspect /path/copy.glb

4. So sánh render Eevee/Cycles cùng khung hình. Ưu tiên bản Blender đủ texture, hierarchy và pivot. Trích texture packed trên bản sao. Kiểm tra normals, UV, tỷ lệ mét, trục, mesh trùng, tách sơn và kính dùng chung vật liệu. Giữ studio nguồn để đối chiếu trước khi loại khỏi bản xuất.
5. Xuất Ultra GLB nhúng, kiểm tra PBR dưới hai studio. Thử Meshopt cho High. So sánh silhouette, logo, phanh, đèn và nội thất cùng camera trước khi chấp nhận. 10–25 MB là mục tiêu mềm. Chỉ thử LOD và KTX2 sau khi có baseline và bộ giải mã tương ứng.
6. Gắn cấu hình theo định danh tài nguyên đã duyệt, kiểm thử từng vùng sơn và pivot rồi mới mở tương tác. Chặn phát hành nếu còn thiếu quyền.
