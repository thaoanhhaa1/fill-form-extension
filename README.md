# 🚀 Form Auto Fill Extension

Extension Chrome/Edge để quét form và điền dữ liệu ngẫu nhiên một cách thông minh.

## ✨ Tính năng chính

### 🔍 **Quét Form**

-   **Chỉ hoạt động khi nhấn nút** "🔍 Quét form hiện tại"
-   Quét tất cả form trên trang web
-   Hiển thị thông tin chi tiết các trường input, textarea, select
-   Log thông tin vào Console (F12)
-   **KHÔNG tự động quét khi trang load**

### 🎲 **Điền Dữ Liệu Ngẫu Nhiên**

-   **Chỉ hoạt động khi nhấn nút** "🎲 Điền dữ liệu ngẫu nhiên"
-   Tự động nhận diện loại trường và điền dữ liệu phù hợp
-   Hỗ trợ nhiều loại dữ liệu: tên, email, số điện thoại, địa chỉ, công ty, chức vụ...
-   **KHÔNG tự động điền khi trang load**

## 🎯 Cách sử dụng

### **Bước 1: Cài đặt Extension**

1. Mở `chrome://extensions/` (Chrome) hoặc `edge://extensions/` (Edge)
2. Bật "Developer mode"
3. Click "Load unpacked" và chọn thư mục chứa extension
4. Click nút **🔄 Reload** nếu cần

### **Bước 2: Sử dụng Extension**

1. **Mở trang web có form** (ví dụ: `demo-random-data.html`)
2. **Click icon extension** trên thanh công cụ
3. **Chọn một trong hai chức năng:**

#### **🔍 Quét form hiện tại**

-   **Chỉ khi nhấn nút này** extension mới quét form
-   Hiển thị thông tin chi tiết tất cả form
-   Xem kết quả trong Console (F12)

#### **🎲 Điền dữ liệu ngẫu nhiên**

-   **Chỉ khi nhấn nút này** extension mới điền dữ liệu
-   Tự động điền vào tất cả trường form phù hợp
-   Hiển thị thông báo thành công

### **Bước 3: Các cách sử dụng khác**

#### **⌨️ Keyboard Shortcuts**

-   `Ctrl+Shift+S`: Quét form
-   `Ctrl+Shift+F`: Điền dữ liệu ngẫu nhiên

#### **🖱️ Context Menu (Click chuột phải)**

-   "Quét form và xem thông tin"
-   "Điền dữ liệu ngẫu nhiên"

## 📋 Dữ liệu được điền

### **👤 Thông tin cá nhân**

-   **Tên:** Nguyễn Văn An, Trần Thị Bình, Lê Hoàng Cường...
-   **Email:** user123@gmail.com, test456@yahoo.com...
-   **Số điện thoại:** 0901234567, 0912345678...
-   **Địa chỉ:** 123 Đường ABC, Quận 1, TP.HCM...

### **🏢 Thông tin công việc**

-   **Công ty:** Công ty ABC, Tập đoàn XYZ, Doanh nghiệp DEF...
-   **Chức vụ:** Nhân viên, Quản lý, Giám đốc, Trưởng phòng...
-   **Phòng ban:** Công nghệ thông tin, Nhân sự, Kinh doanh...

### **📝 Nội dung**

-   **Mô tả:** Mô tả chi tiết về sản phẩm/dịch vụ...
-   **Tin nhắn:** Tin nhắn của bạn, Nội dung cần gửi...
-   **Ghi chú:** Ghi chú quan trọng, Lưu ý cần thiết...

## 🧪 Test Extension

### **File demo có sẵn:**

-   `demo-random-data.html` - Trang demo với nhiều form khác nhau
-   `simple-test-fill.html` - Trang test đơn giản
-   `test-debug.html` - Trang debug

### **Cách test:**

1. Mở file demo trong Chrome/Edge
2. Click icon extension
3. Chọn "🎲 Điền dữ liệu ngẫu nhiên"
4. Xem kết quả: các input được điền dữ liệu ngẫu nhiên
5. Kiểm tra Console (F12) để xem log chi tiết

## ⚠️ Lưu ý quan trọng

### **🔒 Bảo mật**

-   Extension **KHÔNG** lưu trữ dữ liệu cá nhân
-   **KHÔNG** gửi dữ liệu ra ngoài
-   Chỉ hoạt động trên trang web hiện tại

### **🎯 Hoạt động**

-   **KHÔNG tự động quét** khi trang load
-   **Chỉ quét khi user click nút** "🔍 Quét form hiện tại"
-   **KHÔNG tự động điền** khi trang load
-   **Chỉ điền khi user click nút** "🎲 Điền dữ liệu ngẫu nhiên"
-   Mỗi lần click sẽ tạo ra dữ liệu khác nhau

### **🌐 Tương thích**

-   Hoạt động trên tất cả trang web có form
-   Hỗ trợ cả trang local (`file://`) và web (`http://`, `https://`)
-   Tương thích với Chrome, Edge và các trình duyệt Chromium

## 🛠️ Cấu trúc Extension

```
fill-form/
├── manifest.json          # Cấu hình extension
├── popup.html            # Giao diện popup
├── popup.js             # Logic popup
├── content.js           # Script chạy trên trang web
├── background.js        # Service worker
├── icons/               # Icon extension
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
├── demo-random-data.html # Trang demo chính
├── simple-test-fill.html # Trang test đơn giản
└── README.md            # Hướng dẫn này
```

## 🚨 Xử lý lỗi

### **Nếu extension không hoạt động:**

1. **Reload extension** trong `chrome://extensions/`
2. **Reload trang web** đang mở
3. **Kiểm tra Console** (F12) để xem lỗi
4. **Kiểm tra permissions** trong `chrome://extensions/`

### **Nếu không thấy log:**

1. Mở Console (F12)
2. Đảm bảo extension đã được reload
3. Kiểm tra tab "Console" có filter gì không
4. Thử trên trang demo `demo-random-data.html`

## 📞 Hỗ trợ

Nếu gặp vấn đề:

1. Kiểm tra Console (F12) để xem lỗi
2. Reload extension và trang web
3. Thử trên trang demo khác
4. Kiểm tra permissions của extension

---

**🎉 Chúc bạn sử dụng extension hiệu quả!**
