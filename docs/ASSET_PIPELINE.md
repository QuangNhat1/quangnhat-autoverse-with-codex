# Xử lý bản OBJ đã xác minh

Tệp gốc trong phiên Cloud ở /workspace/scratch/xe. Luôn dùng bản sao trong thư mục riêng và tắt Blender autoexec. Quy trình dưới đây chạy từ gốc repo với Blender 4.3.2, Python nhúng 3.13, Node 24 và npm ci. Đổi X thành thư mục đầu ra mới khi chạy lại. Đặt bản sao OBJ duy nhất tại đường dẫn đầu vào.

    X=/workspace/scratch/xe
    blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 -P scripts/export_720s.py -- "$X/work/Mclaren_final.obj" "$X/ultra.glb"
    node_modules/.bin/gltf-transform meshopt "$X/ultra.glb" "$X/high.glb" --quantize-position 16 --quantize-normal 12 --quantize-texcoord 14 --quantization-volume scene
    node scripts/lod.mjs "$X/ultra.glb" "$X/medium.glb"
    node scripts/lod.mjs "$X/ultra.glb" "$X/low.glb" --low
    node tests/geometry.mjs "$X"
    sha256sum "$X"/{ultra,high,medium,low}.glb

Đối chiếu SHA-256 với data/car.ts. Hai lần xuất Ultra trong môi trường này cho cùng hash. High giữ toàn bộ tam giác, lượng tử hóa thuộc tính và nén Meshopt. Bộ lọc pháp tuyến của Meshopt high dùng giới hạn nội bộ riêng. Medium giảm các primitive dày trên mâm, lốp, cùm phanh và lưới. Low giảm thêm các vùng lớn trên thân. So sánh lại ở góc gần trước khi chọn Low cho thiết bị khác.

Sau khi kiểm tra, đưa vào thư mục cục bộ được bỏ qua bởi Git. Tránh ghi đè tài nguyên đã có.

    mkdir -p public/models
    cp -n "$X"/{high,medium,low}.glb public/models/
    npm run build
    node scripts/offline.mjs /workspace/AutoVerse-720S.html

Bản HTML đóng gói cả ba mức, HDRI, React và CSS. Chỉ tạo bản riêng cho chủ tài nguyên. Tệp Ultra mở riêng qua nút hình hộp trong studio. Không bật điều khiển chỉ dựa vào tên tệp. Khi thay đổi hash phải xác minh lại vật liệu, trục, điểm tương tác và giấy phép trước khi cập nhật cấu hình.

Nếu nhận được nguồn khác, kiểm kê bằng scripts/audit.py, ưu tiên bản Blender có texture packed và hierarchy. Đối chiếu UV, shader và pivot dưới cùng góc chụp trước khi thay OBJ.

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
