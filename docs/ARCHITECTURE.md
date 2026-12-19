# Kiến trúc

Next.js 16 App Router dựng vỏ giao diện. app/page.tsx điều khiển điều hướng, ngôn ngữ, cấu hình, trạng thái tải và sáu ảnh PNG trong bộ nhớ phiên. Canvas dùng chung giữa trang chủ và showroom. Không cần database hay dịch vụ tải tệp lên.

- data/car.ts định nghĩa Vehicle, SHA-256 của các GLB đã kiểm, vai trò vật liệu, tọa độ điểm và bánh xe. data/views.ts chứa hướng camera. Muốn thêm xe cần cung cấp cấu hình đã kiểm tra và nguồn tải riêng.
- components/assets.ts nhận phản hồi HTTP, tệp cục bộ hoặc dữ liệu nhúng ngoại tuyến. Tiến độ là phần trăm byte đọc được với kích thước đã biết. Giai đoạn giải mã và công việc GPU tiếp sau khi đọc 100%. Mã hủy lượt tải cũ khi đổi nguồn. Hash chỉ nhận diện phiên bản, không xác nhận giấy phép.
- components/glb.mjs kiểm tra sơ bộ GLB nhúng. Viewer chặn tải tài nguyên phụ từ mạng, giải mã Meshopt, giải phóng geometry và vật liệu khi tháo mô hình. GLB lạ chỉ được xem chung, dùng wrapper căn khung. Không bật cấu hình riêng nếu hash không khớp.
- components/Studio.tsx dùng EXR studio hoặc một trong hai HDR gốc đã thu nhỏ, lọc PMREM khi đổi nguồn sáng, đèn định hướng, nền studio và bóng tiếp xúc xấp xỉ theo tọa độ bánh. RoomEnvironment dự phòng khi tải ảnh lỗi. Không có phản xạ mặt sàn vật lý.
- components/Rig.tsx nội suy camera theo tọa độ cầu, dùng OrbitControls, chiếu điểm lên màn hình và lọc hướng nhìn. Không kiểm tra che khuất từng tam giác. Phần mềm render hoặc tùy chọn giảm chuyển động dùng chuyển cảnh tức thì.
- components/Configurator.tsx thay đổi màu và lớp phủ theo từng vai trò. Đèn chỉ thay đổi phát sáng bề mặt. Xi nhan hai bên đầu xe dùng bộ hẹn giờ 450 ms, dọn khi tắt hoặc gỡ mô hình. Bốn node cha theo cấu hình giữ trục xoay tách khỏi phép lượng tử hóa trên node con. Cùm phanh thuộc mesh cố định. Bản OBJ cũ vẫn mở cục bộ với năm điểm và không bật trục mới. Canvas giữ drawing buffer để chụp PNG. Render theo yêu cầu khi đứng yên.
- scripts/offline.mjs đóng gói cùng trang React bằng esbuild, CSS từ bản build Next.js, HDRI, ba GLB và thông báo thư viện trong một tệp HTML. Chỉ dùng để xem riêng.
