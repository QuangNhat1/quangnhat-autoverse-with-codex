# Kiểm thử 0.3.0

Từ gốc kho với Node 24 và Chromium 156. Các kiểm thử WebGL headless cho phép SwiftShader. Chạy trình duyệt trên localhost với server production ở cổng 3000.

| Lệnh | Phạm vi |
|---|---|
| npm ci, npm audit | Cài sạch, 0 lỗ hổng theo npm audit tại lần chạy. npm cảnh báo về postinstall esbuild, đã chạy được bundler. |
| npm run check, npm run build | TypeScript và production build. |
| npm test | 4/4 kiểm tra GLB, gồm header cụt, mesh trống, URI ngoài và dữ liệu nhúng. |
| npm run browser | Tệp sai và GLB tạm do Blender xuất. Đổi VI, camera và nền, tự xoay, kiểm tra pixel và thư viện. Kiểm tra tràn trang chủ ở 390, 768 và 1366 px. Không dùng mô hình thật ở test này. |
| node tests/geometry.mjs /workspace/scratch/xe | Giải mã cả bốn mức, kiểm tra số vật liệu, normal, bounds và ba mặt chiếu. |
| WIDTH=960 node tests/showroom.mjs | Dùng đúng xe trong Next.js, kiểm tra pixel cam và xanh, chọn lớp phủ, hotspot đèn, ảnh và tải PNG. |
| OFFLINE=/workspace/AutoVerse-720S.html node tests/showroom.mjs | Cùng kịch bản ở 390 × 844, Chromium không có mạng, không phát sinh yêu cầu HTTP ngoài HTML do Playwright trả từ bộ nhớ. Chrome Cloud chặn file URL nên chưa thử nhấp đúp tệp trên máy người dùng. |
| node tests/performance.mjs | Ẩn UI, Escape, toàn màn hình, tự xoay và đo callback. Chi tiết trong PERFORMANCE_REPORT.md. |

Đã xem ảnh High tại 1366 × 768, nền tối, thân cam và xanh, điểm tương tác và nền sáng góc sau. Tệp ZIP ngoại tuyến qua unzip -t và HTML trích ra trùng từng byte với tệp đầu vào. Chưa xác minh pan, zoom hay cử chỉ đa điểm trên thiết bị thật, trình duyệt ngoài Chromium, trường hợp mất WebGL, sử dụng VRAM dài hạn hoặc độ giống vật liệu gốc.

## Chia và ghép tệp

Chạy `node tests/parts.mjs` sau npm ci với Chromium và Python 3. Playwright phục vụ HTML từ bộ nhớ trong ngữ cảnh ngoại tuyến vì Chrome trên Cloud chặn đường dẫn file. Kiểm thử tải từng phần và ghi thư mục bằng bộ nhớ riêng của trình duyệt, thay hộp thoại chọn thư mục của hệ điều hành. Kiểm tra giới hạn 32 MiB mỗi ZIP, ghép sai thứ tự về đúng dữ liệu gốc, từ chối phần thiếu, trùng, khác bộ, lỗi CRC, sai SHA-256 và ghi đè. Dữ liệu thử là byte ngẫu nhiên, không dùng tài nguyên xe.
