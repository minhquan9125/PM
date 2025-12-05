# Hướng Dẫn Nhanh - Quản Lý Đơn Hàng

## 📋 Đăng Nhập Admin
```
Tên đăng nhập: admin
Mật khẩu: admin123
URL: admin.html
```

## 🎯 Các Bước Sử Dụng

### 1️⃣ Mở Quản Lý Đơn Hàng
- Click tab **"Quản lý Đơn Hàng"** ở đầu trang admin

### 2️⃣ Xem Danh Sách Đơn Hàng
- Tất cả đơn hàng sẽ hiển thị dưới dạng bảng
- Bảng hiển thị:
  - 📌 Mã Đơn
  - 👤 Khách Hàng
  - 📱 SĐT
  - 📍 Địa chỉ
  - 💰 Tổng Tiền
  - 🔔 Trạng Thái (với màu sắc)

### 3️⃣ Lọc Đơn Hàng (Tùy Chọn)
- Chọn trạng thái từ dropdown ở trên cùng
- Danh sách sẽ cập nhật ngay lập tức

### 4️⃣ Xem Chi Tiết & Thay Đổi Trạng Thái
1. Click nút **"Xem Chi Tiết"** trên đơn hàng
2. Một popup sẽ mở ra hiển thị:
   - 👤 Thông tin khách hàng
   - 📚 Danh sách sách
   - 🧾 Thông tin đơn hàng
   - 📝 Lịch sử thay đổi
3. Chọn trạng thái mới từ dropdown **"Thay đổi trạng thái"**
4. Click **"Cập nhật trạng thái"**
5. Xác nhận khi được hỏi

### 5️⃣ Đóng Popup
- Click nút **X** ở góc phải
- Hoặc click ngoài vùng popup
- Hoặc cập nhật trạng thái (sẽ tự động đóng)

## 📊 Các Trạng Thái

| Trạng Thái | Màu | Ý Nghĩa |
|-----------|-----|---------|
| Processing | 🟠 Cam | Đang xử lý đơn hàng |
| Shipping | 🔵 Xanh | Đang giao hàng |
| Delivered | 🟢 Xanh lá | Đã giao thành công |
| Cancelled | 🔴 Đỏ | Đã hủy đơn |

## 💡 Mẹo

- **Thông báo Success**: Mỗi hành động thành công sẽ có thông báo ở góc màn hình
- **Xác nhận**: Mọi thay đổi trạng thái đều cần xác nhận qua dialog
- **Lịch sử**: Mỗi thay đổi được tự động ghi lại với thời gian chính xác
- **Dữ Liệu Mẫu**: Có 4 đơn hàng mẫu sẵn để test

## ⚠️ Lưu Ý

- Dữ liệu được lưu trong **localStorage** của browser
- Xóa cache/cookies sẽ mất dữ liệu
- Bạn có thể tạo đơn hàng mới thông qua checkout tại trang chủ
- Các đơn hàng từ khách hàng sẽ tự động thêm vào hệ thống

## 🔍 Xem Chi Tiết Đơn Hàng

Khi mở popup chi tiết, bạn sẽ thấy:

### Thông tin khách hàng
```
Họ và tên: [tên khách hàng]
Số điện thoại: [số điện thoại]
Địa chỉ: [địa chỉ giao hàng]
```

### Sách trong đơn hàng
```
| Sách | Số Lượng | Giá | Tổng |
|------|----------|-----|------|
```

### Thông tin đơn hàng
```
Mã đơn: [ID]
Ngày đặt: [ngày/giờ]
Tổng tiền: [số tiền]
Trạng thái hiện tại: [status]
```

### Lịch sử trạng thái
```
1. Processing - [ngày/giờ]
2. Shipping - [ngày/giờ]
3. ...
```

---

**Cần hỗ trợ? Xem ORDER_MANAGEMENT_GUIDE.md để biết thêm chi tiết!**
