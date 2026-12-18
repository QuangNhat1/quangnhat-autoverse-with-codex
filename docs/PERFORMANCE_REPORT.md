# Hiệu năng

Máy Linux Cloud giới hạn 4 CPU, Chromium headless 156.0.8078.79 với SwiftShader được cho phép, server Next production cục bộ. Navigation Timing loadEventEnd trang chủ 608,2 ms trong một lần chạy cuối, trước khi mở GLB. Không dùng số này để dự đoán thời gian tải xe.

Chưa đo FPS, VRAM hoặc bộ nhớ xe. Khi có tài nguyên, ghi GPU, DPR, kích thước GLB, thời gian tới frame đầu, median và p95 thời gian frame khi xoay 60 giây cho từng LOD. So sánh bộ nhớ sau 10 lần thay xe. Lặp trên desktop và điện thoại thật.
