# Hướng dẫn Quản lý Đơn Hàng - Admin Panel

## Tính Năng Chính

### 1. Xem Danh Sách Đơn Hàng
- **Vị trí**: Tab "Quản lý Đơn Hàng" trong Admin Panel
- **Hiển thị**:
  - Mã đơn hàng
  - Họ tên khách hàng
  - Số điện thoại
  - Địa chỉ giao hàng
  - Tổng tiền
  - Trạng thái hiện tại (hiển thị bằng màu sắc)

### 2. Lọc Đơn Hàng Theo Trạng Thái
- **Các trạng thái có sẵn**:
  - **Đang xử lý (Processing)** - Màu cam
  - **Đang giao hàng (Shipping)** - Màu xanh
  - **Đã giao (Delivered)** - Màu xanh lá
  - **Đã hủy (Cancelled)** - Màu đỏ

- **Cách sử dụng**:
  1. Chọn trạng thái từ dropdown "Lọc theo trạng thái"
  2. Danh sách sẽ cập nhật tự động

### 3. Xem Chi Tiết Đơn Hàng
- **Cách mở**:
  1. Click nút "Xem Chi Tiết" trên hàng của đơn hàng cần xem
  2. Một cửa sổ modal sẽ mở ra

- **Thông tin hiển thị**:
  - **Thông tin khách hàng**:
    - Họ và tên
    - Số điện thoại
    - Địa chỉ giao hàng
  
  - **Sách trong đơn hàng**:
    - Tên sách
    - Số lượng
    - Giá đơn vị
    - Tổng tiền cho mỗi sách
  
  - **Thông tin đơn hàng**:
    - Mã đơn
    - Ngày đặt hàng
    - Tổng tiền
    - Trạng thái hiện tại
  
  - **Lịch sử trạng thái**:
    - Các lần thay đổi trạng thái
    - Thời gian thay đổi

### 4. Thay Đổi Trạng Thái Đơn Hàng
- **Cách thay đổi**:
  1. Mở chi tiết đơn hàng (xem phần 3)
  2. Chọn trạng thái mới từ dropdown "Thay đổi trạng thái"
  3. Click nút "Cập nhật trạng thái"
  4. Xác nhận khi có popup

- **Quy tắc chuyển trạng thái**:
  - **Processing** → có thể chuyển sang: **Shipping**, **Cancelled**
  - **Shipping** → có thể chuyển sang: **Delivered**, **Cancelled**
  - **Delivered** → trạng thái cuối cùng (không thể thay đổi)
  - **Cancelled** → trạng thái cuối cùng (không thể thay đổi)

- **Thông báo**:
  - Mỗi khi thay đổi trạng thái sẽ có thông báo toast xác nhận
  - Lịch sử thay đổi sẽ được ghi lại tự động

## Dữ Liệu Mẫu

Hệ thống có sẵn 4 đơn hàng mẫu để test:

1. **ORD001** - Nguyễn Văn A (Đang xử lý)
   - 1x Think & Grow Rich + 2x Quẳng gánh lo đi
   - Tổng: 340.000đ

2. **ORD002** - Trần Thị B (Đang giao hàng)
   - 1x Who Moved My Cheese?
   - Tổng: 90.000đ

3. **ORD003** - Lê Văn C (Đã giao)
   - 1x Success Through A Positive Mental Attitude + 1x The Lexus and the Olive Tree
   - Tổng: 230.000đ

4. **ORD004** - Nguyễn Văn A (Đã hủy)
   - 2x The Road Ahead
   - Tổng: 190.000đ

## Truy Cập Admin Panel

**Thông tin đăng nhập**:
- **Tên đăng nhập**: admin
- **Mật khẩu**: admin123

**Đường dẫn**: Truy cập vào `admin.html`

## Ghi Chú

- Tất cả đơn hàng được lưu trong localStorage của browser
- Lịch sử thay đổi trạng thái được ghi lại tự động với timestamp
- Modal có thể đóng bằng cách:
  - Click nút X ở góc trên phải
  - Click ngoài vùng modal
  - Chọn trạng thái mới và cập nhật (modal sẽ tự động đóng)
