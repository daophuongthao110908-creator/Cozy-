# Cozy AI Marketing Agent — Hệ Thống Tự Động Hóa Nội Dung Trà Cozy

Ứng dụng web quản trị và tự động hóa sản xuất nội dung mạng xã hội ứng dụng kiến trúc **5 AI Agent** dành riêng cho thương hiệu **Trà Cozy** (sản phẩm trọng tâm: **Trà Cozy túi lọc**).

## 1. Cấu trúc dự án

- `index.html` — Giao diện Dashboard 5 khu vực (Tổng quan, AI Content Generator, Content Calendar, Approval Center, Analytics & Reports).
- `css/styles.css` — Hệ thống giao diện theo bảng màu Trà Cozy (Xanh lá trà `#2E6F40`, Trắng kem `#FAF8F2`, Vàng nhạt `#F4E3B2`, Xanh lá đậm `#143628`).
- `js/data.js` — Hồ sơ thương hiệu Trà Cozy, 3 nhóm khách hàng mục tiêu và bộ dữ liệu mẫu.
- `js/storage.js` — Lưu trữ dữ liệu bền vững bằng `localStorage` (tải lại trang không mất dữ liệu).
- `js/agents.js` — Kiến trúc 5 AI Agent độc lập (`CustomerInsightAgent`, `ContentStrategyAgent`, `AIContentCreatorAgent`, `ContentQualityControlAgent`, `MarketingPerformanceAgent`), hỗ trợ **OpenAI API** và **Chế độ Demo**.
- `js/charts.js` — Biểu đồ so sánh hiệu quả theo nhóm khách hàng và nền tảng.
- `js/app.js` — Bộ điều phối tương tác toàn bộ quy trình 9 bước.
- `start-server.ps1` — Script chạy local HTTP server nhanh trên Windows (tùy chọn).

## 2. Cách chạy ứng dụng

**Cách 1 (Nhanh nhất):**
Mở trực tiếp file `index.html` bằng trình duyệt Chrome, Edge hoặc Firefox.

**Cách 2 (Chạy qua Local Server trên Windows):**
Mở PowerShell tại thư mục dự án và chạy:
```powershell
powershell -ExecutionPolicy Bypass -File .\start-server.ps1
```

*(Tùy chọn)* Bấm nút **⚙️ Cấu hình API Key** ở góc trên bên phải để nhập OpenAI API Key (`gpt-4o-mini` / `gpt-4o`). Nếu không nhập Key, hệ thống tự động chạy **Chế độ Demo (Mô phỏng AI)**.
