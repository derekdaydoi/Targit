# Targit

Quản lý việc cá nhân, gọn và tối giản. Chạy trên trình duyệt máy tính lẫn điện thoại, cài được như app (PWA), dùng được khi không có mạng.

**Mở app:** https://derekdaydoi.github.io/Targit/

## Tính năng

- **Hôm nay**: việc quá hạn, việc hôm nay, việc đang làm, tiến độ trong ngày.
- **Ghi nhanh**: việc chợt nghĩ ra, chưa có dự án và chưa có hạn; xếp vào dự án hoặc đặt hạn sau.
- **Dự án**: màu riêng, ngày bắt đầu và kết thúc (thanh thời gian so với việc đã xong), lọc theo trạng thái, nhãn, ưu tiên; kéo thả để sắp xếp.
- **Lịch**: xem tháng hoặc tuần; kéo việc sang ngày khác để đổi hạn.
- **Đã xong**: nhóm theo ngày, bỏ đánh dấu, biểu đồ 7 ngày.
- **Tổng quan**: việc đang mở, quá hạn, xong trong 7 ngày, tỉ lệ xong đúng hạn, biểu đồ xu hướng, tải việc 7 ngày tới, tiến độ dự án, lưới 12 tuần, phân bổ ưu tiên.
- **Thêm việc** ở mọi tab: mở khung chi tiết để điền tên, hạn, giờ, nhắc, ưu tiên, dự án, nhãn. Đóng khi chưa có tên thì không lưu gì.
- **Thêm nhanh**: gõ tên rồi Enter, việc nhận sẵn ngày hoặc dự án của tab đang mở.
- **Nhắc việc** trong app, kèm thông báo của trình duyệt nếu được cho phép (khi app đang mở).
- **Xuất / Nhập JSON** (gộp vào hoặc thay toàn bộ).
- **Đồng bộ giữa các máy** (tuỳ chọn): tài khoản bằng email và mật khẩu, có quên mật khẩu.

## Phím tắt

| Phím | Việc |
|---|---|
| `N` | Thêm việc |
| `/` | Tìm việc |
| `1`–`6` | Tổng quan, Hôm nay, Ghi nhanh, Dự án, Lịch, Đã xong |
| `Alt` + `↑` / `↓` | Đổi thứ tự việc đang chọn |
| `Esc` | Đóng chi tiết, menu, tìm kiếm |

## Dữ liệu

- Lưu trong trình duyệt (`localStorage`, khoá `targit:v1`). Không đăng nhập thì dữ liệu chỉ ở máy đó.
- Đăng nhập thì dữ liệu đồng bộ qua Supabase. Mỗi tài khoản chỉ đọc và ghi được dữ liệu của chính mình (Row Level Security).
- Trên iPhone, hãy thêm Targit vào Màn hình chính để Safari không tự xoá dữ liệu sau một thời gian không dùng.

## Cấu trúc

```
index.html            giao diện và CSS (theme tokens)
app.js                toàn bộ logic, không framework, không build
sw.js                 service worker (chạy offline)
manifest.webmanifest  thông tin cài đặt PWA
icons/                biểu tượng app
```

Chạy thử tại máy: `python -m http.server 5180` trong thư mục này rồi mở http://localhost:5180.

---

© derekdaydoi
