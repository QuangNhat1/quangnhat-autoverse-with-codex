# Kiểm kê McLaren 720S

Đã ghép 2/2 phần cùng bộ 4fc3171d. CRC, kích thước và SHA-256 của từng phần đều hợp lệ. RAR v5 có một tệp thường duy nhất. Đã đọc bằng libarchive 3.7.4, lưu ngoài Git và làm việc trên bản sao.

| Tệp | Byte | SHA-256 |
|---|---:|---|
| Mclaren_final.rar | 58.236.332 | dad33a0cc82f98c1a3c0317141742b7750f4230de696b961439872c429db52d0 |
| Mclaren_final.obj | 369.502.879 | 7855aa3647814e5c57f7049a450acba24a02e82530b6cfb13f03047e74e1d983 |

OBJ ghi Blender 2.80, tên Mclaren_final_cycles.blend và tham chiếu Mclaren_final.mtl. RAR không có hai tệp này, bản Eevee, FBX, texture, GLB, demo hay giấy phép. Working.rar chưa chuyển được nguyên tệp. Chưa nhận autoverse-demo.zip nên chưa đánh giá mã V0.2. Không suy ra nội dung của các gói đó từ OBJ.

## Hình học

- OBJ có 11 object, 2.224.057 dòng vị trí, 1.848.283 normal, 2.250.160 tọa độ UV, 2.261.001 mặt, 158 đoạn l và 20 tên usemtl. Blender nhập 2.223.983 đỉnh và 4.523.816 tam giác sau tam giác hóa. Đếm dòng vị trí, đỉnh mesh và đỉnh GLB là ba phép đếm khác nhau.
- Blender 4.3.2 báo custom normals trên cả 11 mesh. Plane.034 không có lớp UV. Các mesh còn lại có một lớp UV. Có UV nằm ngoài [0,1] nên glTF Transform bỏ qua lượng tử hóa UV ngoài miền. Không kẹp UV. Không có ảnh. Không có mesh trùng hoàn toàn theo hash mảng vị trí, chưa kiểm từng mặt chồng lấn. Các đoạn l thuộc Plane.037 không được xuất thành đường trong GLB tam giác.
- Bỏ frame_Cube, frame.lamps.001_Cylinder.001, emissions_Plane.057 và stand_Plane.039 theo vị trí, kích thước và slot. Không loại stand.001_stand vì chứa huy hiệu. Dịch toàn bộ xe cùng một vector, không đổi tỷ lệ hay hình dáng. GLB hướng +Z, Y lên, sàn y=0. Kích thước nguồn khoảng 1,951 × 1,135 × 4,123 đơn vị kể cả gương. Không dùng làm số đo chính thức.
- Hai góc Cycles chụp trên bản sao sau khi dựng lại vật liệu. Không có ảnh chuẩn gốc để chứng minh màu chính xác.

| Mesh nguồn | GLB | Tam giác Ultra |
|---|---|---:|
|Plane.022_Plane.010|MirrorsTrim|69.376|
|Plane.030_Plane.005|Body|679.888|
|Plane.031_Plane.035|Wheels|2.696.960|
|Plane.034_Plane.004|Indicators|3.648|
|Plane.037_Plane.003|Details|85.064|
|Plane.042_Plane.002|Grilles|459.424|
|stand.001_stand|Badges|1.239|

## Vật liệu và điều khiển

Slot McLaren dùng chung cho sơn, chân gương, cùm phanh và cả sân khấu. Exporter tách theo object và slot. 19 vật liệu PBR là bản dựng tạm. Màu thân chỉ thay AV_BodyPaint và AV_MirrorStems. Mâm, cùm phanh và hai nhóm phát sáng có định danh riêng. Kính cabin tối. Chưa có texture huy hiệu và biển số. Dữ liệu không chứng minh có nội thất hoặc động cơ hoàn chỉnh. Cửa, cánh gió và bốn bánh chưa có pivot riêng đáng tin cậy. Chưa mở chức năng cơ khí hoặc âm thanh.
