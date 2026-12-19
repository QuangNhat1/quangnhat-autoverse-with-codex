# Xuất xe từ Blender

Dùng Blender 4.3.2 với Python nhúng, Node 24 và npm ci từ gốc checkout. Đầu vào là hai bản sao .blend trong work. Bản gốc nằm ở /workspace/scratch/working/original. Khi chạy lại hãy chọn đường dẫn X chưa tồn tại ngoài Git. Tắt thực thi script tự động của tệp Blender.

    X=/workspace/scratch/working/final
    blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 -P scripts/export_blend.py -- /workspace/scratch/working/work "$X"
    node scripts/prepare.mjs "$X"
    node_modules/.bin/gltf-transform meshopt "$X/ultra.glb" "$X/high.glb" --quantize-position 16 --quantize-normal 12 --quantize-texcoord 14 --quantization-volume scene
    node scripts/lod.mjs "$X/ultra.glb" "$X/medium.glb"
    node scripts/lod.mjs "$X/ultra.glb" "$X/low.glb" --low
    node tests/geometry.mjs "$X"
    sha256sum "$X"/{ultra,high,medium,low}.glb

Kịch bản kiểm tra hash hai tệp, lấy HDRI 1K, đánh giá modifier, chuyển sang hệ trục chung, chọn đúng bảy mesh, gắn ảnh, tách bánh và đặt tâm. Không nhúng cảnh dựng. High dùng Meshopt, giữ toàn bộ tam giác. Medium giảm vùng dày của cụm bánh và lưới. Low giảm thêm vùng lớn ở thân. Một số UV ngoài [0,1] có chủ đích, bỏ qua lượng tử hóa UV đó. Dùng thêm đối số đường dẫn Ultra OBJ cũ cho tests/geometry.mjs để so đường bao.

Đối chiếu hash với data/car.ts trước khi đưa bản riêng vào ứng dụng. Nếu khác, kiểm tra lại pipeline, vật liệu và hình học. Không tự động tin cậy hash mới. Tệp Ultra mở riêng qua nút hình hộp. Để giữ bản cũ, dùng tên có số phiên bản.

    mkdir -p public/models
    for name in high.glb medium.glb low.glb market.hdr esplanade.hdr; do cp -n "$X/$name" "public/models/v4-$name"; done
    npm run build
    npm start -- -H 127.0.0.1

Giữ máy chủ đang chạy và dùng terminal thứ hai trong checkout. Lệnh render-views dùng Chromium và lấy ảnh từ canvas thật ở mức Medium. Dùng thư mục đích mới. Khi đã có đủ 13 ảnh, chép vào public/models/views, khởi động lại máy chủ để Next nhận tệp mới và tạo gói riêng.

    node scripts/render-views.mjs /workspace/scratch/working/views-new
    mkdir -p public/models/views
    cp -n /workspace/scratch/working/views-new/*.webp public/models/views/
    node scripts/offline.mjs /workspace/AutoVerse-720S-v0.4.1.html

Quy trình 0.3.0 dự phòng dùng scripts/export_720s.py với bản sao OBJ và đường dẫn Ultra mới. Tham khảo commit e63c01d để tái lập đầy đủ bộ cũ. Không chạy scripts/prepare.mjs với OBJ.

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

Kiểm tra dung lượng, tên trùng, đường dẫn tuyệt đối, thành phần .. và liên kết trước khi trích xuất. Hai bộ RAR đã nhận đọc được bằng libarchive.
