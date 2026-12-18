# Kiểm kê McLaren 720S

Đã ghép 2/2 phần cùng bộ 4fc3171d. CRC, kích thước và SHA-256 của từng phần đều hợp lệ. RAR v5 có một tệp thường duy nhất. Đã đọc bằng libarchive 3.7.4, lưu ngoài Git và làm việc trên bản sao.

| Tệp | Byte | SHA-256 |
|---|---:|---|
| Mclaren_final.rar | 58.236.332 | dad33a0cc82f98c1a3c0317141742b7750f4230de696b961439872c429db52d0 |
| Mclaren_final.obj | 369.502.879 | 7855aa3647814e5c57f7049a450acba24a02e82530b6cfb13f03047e74e1d983 |

OBJ ghi Blender 2.80, tên Mclaren_final_cycles.blend và tham chiếu Mclaren_final.mtl. RAR không có hai tệp này, bản Eevee, FBX, texture, GLB, demo hay giấy phép. Đã ghép đủ 5 phần Working.rar bộ fe77a4ec, kiểm tra CRC và SHA-256 từng phần. Đọc được cả bốn mục, đối chiếu SHA-256 bản sao với bản giải nén.

| Tệp | Byte | SHA-256 |
|---|---:|---|
| Working.rar | 154.037.221 | 5a2402f5a1a8c4b77f361b2d27978e9af9750bc3f4245398956c7c803acc3860 |
| Mclaren_final_cycles.blend | 61.527.912 | e7212849bdfc743dcf3effd0cf7635ebd37e72bb05f0b90471b67d37580cbe79 |
| Mclaren_final_eevee.blend | 59.433.916 | fce12ff5bdd1b45ebce8ec115ca5d111dbafa97edc3a17de0b7b99b422dddbc3 |
| Mclaren_final.fbx | 116.321.004 | f5f15c4d98e4844476ff5464767cb3af9d8c3ca6445018f0c881b936f5c4d090 |
| Mclaren_final.mtl | 3.759 | 61842db74b75e74617924a04b8a205480966fd324a1da0e1095ac4ff855fd915 |

Không có autoverse-demo.zip, mã V0.2, GLB cũ, âm thanh hoặc tài liệu quyền sử dụng trong hai gói.

## Nguồn làm việc

| Nguồn | Object | Mesh | Đỉnh | Mặt | Tam giác | Vật liệu | Ảnh nhúng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Cycles 2.80 |18|11|195.129|190.470|383.948|20|5|
| Eevee 2.80 |19|10|195.109|190.465|383.938|19|5|
| FBX 7400 |18|11|2.224.057|2.261.001|4.523.816|20|0|

Đếm toàn cảnh trước modifier trong Blender 4.3.2. Cả hai bản Blender không có armature hay action. Sau modifier, bảy mesh xe trùng số đỉnh, mặt, tam giác và hộp giới hạn giữa hai bản. Bản Cycles có thêm mặt phát sáng của studio. Chọn Cycles vì giữ đồ thị vật liệu, ảnh nhúng, camera và có thể render đối chiếu trên CPU. Đã render camera gốc 960 × 540, 12 mẫu, còn nhiễu. FBX tham chiếu ba ảnh thiếu khi nhập riêng. MTL khai báo 20 vật liệu, ba tên ảnh khác nhau, trong đó có hai đường dẫn tuyệt đối từ máy cũ.

Cả hai tệp Blender có cùng dữ liệu PNG stand (3.600 × 1.607, logo trên nắp trước), Untitled-1-01 (417 × 92, biển C&C STUDIO ở đuôi dù tên slot là FrontPlaqueImage), pilot_tire_sidewall_blurred (14.793 × 500, độ cao hông lốp) và JPEG Fabric04_nrm (4.096 × 4.096, sàn cũ, loại cùng sân khấu). HDRI 4.096 × 2.048 là leadenhall_market trong Cycles và royal_esplanade trong Eevee.

## Hình học

- OBJ có 11 object, 2.224.057 dòng vị trí, 1.848.283 normal, 2.250.160 tọa độ UV, 2.261.001 mặt, 158 đoạn l và 20 tên usemtl. Blender nhập 2.223.983 đỉnh và 4.523.816 tam giác sau tam giác hóa. Đếm dòng vị trí, đỉnh mesh và đỉnh GLB là ba phép đếm khác nhau.
- Blender 4.3.2 báo custom normals trên cả 11 mesh. Plane.034 không có lớp UV. Các mesh còn lại có một lớp UV. Có UV nằm ngoài [0,1] nên glTF Transform bỏ qua lượng tử hóa UV ngoài miền. Không kẹp UV. Không có ảnh. Không có mesh trùng hoàn toàn theo hash mảng vị trí, chưa kiểm từng mặt chồng lấn. Các đoạn l thuộc Plane.037 không được xuất thành đường trong GLB tam giác.
- Bỏ frame_Cube, frame.lamps.001_Cylinder.001, emissions_Plane.057 và stand_Plane.039 theo vị trí, kích thước và slot. Không loại stand.001_stand vì chứa huy hiệu. Dịch toàn bộ xe cùng một vector, không đổi tỷ lệ hay hình dáng. GLB hướng +Z, Y lên, sàn y=0. Kích thước nguồn khoảng 1,951 × 1,135 × 4,123 đơn vị kể cả gương. Không dùng làm số đo chính thức.
- Hai ảnh từ OBJ ở 0.3.0 dùng vật liệu tạm. Từ 0.4.0 các số trong bảng cũng áp dụng cho bản Cycles sau modifier, trước khi tách bánh.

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

Slot McLaren dùng chung cho sơn, chân gương, cùm phanh và cả sân khấu. Exporter tách theo object và slot. Bản 0.4.0 có 20 vật liệu. Sơn thân chỉ đổi AV_BodyPaint và AV_MirrorStems. Màu từ RGB.001 trong shader đang nối có sRGB gần #BF5D13, hai lớp Principled có độ nhám 0 và 0,216, hệ số trộn 0,396 và clearcoat 0,25. Xuất một lớp PBR có độ nhám xấp xỉ 0,0855. Giữ UV logo và biển. UV của Tyres đều bằng 0. Trên bản sao dùng phép chiếu cực và chuyển ảnh độ cao thành normal map 4.096 × 138 riêng cho hông lốp. Không áp dụng lên chi tiết cao su ở đuôi. Vật liệu procedural, đèn, kính đèn, cao su và phanh là xấp xỉ trên web.

Thân có một số trọng số vertex group sai lệch số thực sau modifier. Validate trên bản sao giữ nguyên số đỉnh, mặt và tam giác. Không xuất rig. Plane.031 có bốn vùng tách biệt. Chia theo dấu X và Z sau xuất, kiểm tra từng tam giác. Pivot xoay quanh X theo tâm hộp lốp, phía trước (±0,76293, 0,32703, 1,09195), phía sau (±0,77551, 0,32389, −1,33191). Đĩa, moay-ơ, mâm và lốp xoay, cùm phanh cố định. Đây là góc xem tĩnh. Tâm đĩa và lốp lệch dưới 0,002 đơn vị trong nguồn. Không suy diễn góc lái hoặc chuyển động xe.

AV_side_indicators chỉ nằm ở hai bên đầu xe, không đủ dữ liệu cho cả cụm xi nhan trước sau. Không có slot đèn phanh độc lập đã xác nhận. Chưa xác định được trục cửa, cánh gió, nắp khoang hành lý, cabin hay động cơ đầy đủ. Giữ các chức năng đó tắt.
