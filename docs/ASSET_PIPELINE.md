# Xử lý trên bản sao

1. Nhận đủ các phần theo số thứ tự, kiểm tra SHA-256 trước và sau ghép. Chỉ ghép nhị phân nếu tệp được cắt byte. Với RAR nhiều volume, giải nén từ part đầu bằng công cụ tương thích. Kiểm tra đường dẫn và dung lượng trước giải nén vào thư mục riêng ngoài Git.
2. Lưu bảng tên, dung lượng, hash và giấy phép. Đọc demo V0.2, đối chiếu loader, trục, texture và tên vật liệu với tài nguyên gốc.
3. Chạy từ thư mục dự án trên từng bản sao. Đọc JSON trong stdout. Script chỉ đếm mesh instance trước modifier trong scene hiện hành. MTL đi kèm OBJ. Kiểm tra thủ công liên kết ngoài, UDIM và thư viện Blender.

       blender -b --factory-startup --disable-autoexec -t 2 --python-exit-code 1 -P scripts/audit.py -- /path/copy.blend
       node_modules/.bin/gltf-transform inspect /path/copy.glb

4. So sánh render Eevee/Cycles cùng khung hình. Ưu tiên bản Blender đủ texture, hierarchy và pivot. Trích texture packed trên bản sao. Kiểm tra normals, UV, tỷ lệ mét, trục, mesh trùng, tách sơn và kính dùng chung vật liệu. Giữ studio nguồn để đối chiếu trước khi loại khỏi bản xuất.
5. Xuất Ultra GLB nhúng, kiểm tra PBR dưới hai studio. Thử Meshopt cho High. So sánh silhouette, logo, phanh, đèn và nội thất cùng camera trước khi chấp nhận. 10–25 MB là mục tiêu mềm. Chỉ thử LOD và KTX2 sau khi có baseline và bộ giải mã tương ứng.
6. Gắn cấu hình theo định danh tài nguyên đã duyệt, kiểm thử từng vùng sơn và pivot rồi mới mở tương tác. Chặn phát hành nếu còn thiếu quyền.

## Chuyển tệp lớn vào Cloud

Tải riêng [chia-tep.html](../scripts/chia-tep.html) bằng nút **Download raw file** trên GitHub. Mở bản đã lưu trong Chrome hoặc Edge. Chọn tệp gốc và **Lưu tất cả vào thư mục**. Nếu trình duyệt không cho chọn thư mục, dùng **Tải từng phần**. Gửi đủ bộ ZIP đánh số của cùng một lần chia, giữ nguyên từng ZIP. Trang chạy cục bộ, không cần máy chủ. Mỗi ZIP chứa tối đa 30 MiB dữ liệu và một đoạn mô tả ngắn.

Phía nhận dùng Python 3, truyền đường dẫn đích mới và các ZIP của một bộ. Ví dụ sau giả định đã đặt các ZIP vào thư mục riêng bên ngoài Git.

    mkdir -p /workspace/scratch/xe
    python3 scripts/join_parts.py /workspace/scratch/xe/Mclaren_final.rar /workspace/scratch/xe/AV-*.zip

Thứ tự tham số không quan trọng. Công cụ đọc số thứ tự, mã bộ, kích thước và SHA-256 từ ZIP, kiểm tra CRC, sau đó tạo tệp đích mới và in SHA-256 toàn tệp. So với hash độc lập của người gửi nếu có. Các kiểm tra này phát hiện lỗi truyền, không chứng minh nguồn gốc hay giấy phép. Không ghép trực tiếp các ZIP bằng cat. Công cụ không dùng cho bộ WinRAR nhiều volume.

Máy Cloud có libarchive 3.7.4. Để xem danh sách RAR, dùng Python với libarchive-c 5.3 đã cài ngoài kho. Nếu máy mới chưa có thư viện Python, cài bằng `python3 -m pip install --target /workspace/scratch/av-archive libarchive-c==5.3`.

    PYTHONPATH=/workspace/scratch/av-archive python3 - <<'PY'
    import libarchive
    with libarchive.file_reader('/workspace/scratch/xe/Mclaren_final.rar') as archive:
        for item in archive:
            print(item.size, repr(item.pathname))
    PY

Kiểm tra dung lượng, tên trùng, đường dẫn tuyệt đối, thành phần .. và liên kết trước khi trích xuất. Chưa xác định kiểu nén của tài nguyên thật.
