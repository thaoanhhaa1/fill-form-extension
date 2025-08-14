# 🚀 Form Auto Fill Extension

Extension Chrome/Edge chuyên nghiệp để quét form và điền dữ liệu thông minh với AI và Faker.js.

## ✨ Tính năng chính

### 🔍 **Quét Form Thông Minh**

-   **Quét khi nhấn nút** "🔍 Quét form hiện tại"
-   Phân tích tất cả form trên trang web
-   Hiển thị thông tin chi tiết: input, textarea, select
-   Log chi tiết vào Console (F12) cho developers
-   **Không tự động quét** - chỉ khi user yêu cầu

### 🎲 **Điền Dữ Liệu Ngẫu Nhiên**

-   **Dữ liệu Faker.js chuyên nghiệp** - giống thật, có logic
-   **Nhận diện thông minh** loại trường và context
-   **Dữ liệu Việt Nam** chính xác: tên, địa chỉ, công ty thật
-   **Fallback data** khi không có internet
-   **Không tự động điền** - chỉ khi user click

### 🤖 **Điền Dữ Liệu Bằng AI (Mới!)**

-   **Gemini AI** phân tích form và tạo dữ liệu thông minh
-   **Context-aware** - hiểu ngữ cảnh form (đăng ký, ứng tuyển, khảo sát...)
-   **Dữ liệu nhất quán** - tất cả thông tin hợp lý với nhau
-   **API key bảo mật** - lưu local, không gửi ra ngoài

## 🎯 Hướng dẫn sử dụng

### **Bước 1: Cài đặt và Build Extension**

#### **📦 Cài đặt dependencies**

```bash
npm install
```

#### **🔧 Build extension**

```bash
npm run build        # Build production
npm run dev          # Build development + watch
```

#### **🚀 Load vào trình duyệt**

1. Mở `chrome://extensions/` (Chrome) hoặc `edge://extensions/` (Edge)
2. Bật "Developer mode"
3. Click "Load unpacked" → chọn thư mục `dist/`
4. Reload extension nếu cần update

### **Bước 2: Sử dụng Extension**

#### **🎨 Giao diện có 2 tab:**

1. **📝 Tab Chính** - Các chức năng quét và điền form
2. **⚙️ Tab Cài đặt** - Cấu hình Gemini API key

#### **🔍 Quét form hiện tại**

-   Click để quét và phân tích tất cả form
-   Xem thông tin chi tiết trong Console (F12)
-   Hiển thị: name, type, placeholder, required...

#### **🎲 Điền dữ liệu ngẫu nhiên**

-   Sử dụng Faker.js tạo dữ liệu chuyên nghiệp
-   Tự động nhận diện loại trường (email, phone, name...)
-   Fallback về dữ liệu mẫu nếu không có internet

#### **🤖 Điền dữ liệu bằng AI**

-   Cần cài đặt Gemini API key trước
-   AI phân tích context và tạo dữ liệu nhất quán
-   Phù hợp với mọi loại form phức tạp

### **Bước 3: Cài đặt Gemini API**

#### **🔑 Lấy API key**

1. Truy cập [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Tạo API key mới
3. Copy API key

#### **⚙️ Cài đặt trong extension**

1. Click icon extension → Tab "⚙️ Cài đặt"
2. Dán API key vào ô "🔑 Gemini API Key"
3. Click "💾 Lưu API Key"
4. Click "🧪 Kiểm tra API Key" để test

### **Bước 4: Các cách sử dụng nâng cao**

#### **⌨️ Keyboard Shortcuts**

-   `Ctrl+Shift+S`: Quét form
-   `Ctrl+Shift+F`: Điền dữ liệu ngẫu nhiên

#### **🖱️ Context Menu (Click chuột phải)**

-   "Quét form và xem thông tin"
-   "Điền dữ liệu ngẫu nhiên"

#### **🧪 Test với demo pages**

-   `demo-random-data.html` - Trang demo chính
-   `demo-gemini-ai.html` - Test tính năng AI
-   `simple-test-fill.html` - Form đơn giản
-   `test-debug.html` - Debug extension

## 📋 Dữ liệu được tạo

### **🎲 Dữ liệu Faker.js (Chuyên nghiệp)**

#### **👤 Thông tin cá nhân**

-   **Tên:** Nguyễn Thị Lan Anh, Trần Văn Hoàng, Lê Thị Thu Trang...
-   **Email:** lananhnt92@gmail.com, hoangtrvan@outlook.com...
-   **Số điện thoại:** 0987123456, 0912987654 (đúng format VN)
-   **Địa chỉ:** 152 Đường Võ Văn Tần, Quận 3, TP.Hồ Chí Minh...

#### **🏢 Thông tin công việc**

-   **Công ty:** Samsung Electronics Việt Nam, Tập đoàn FPT, Vingroup...
-   **Chức vụ:** Kỹ sư phần mềm, Chuyên viên marketing, Quản lý dự án...
-   **Phòng ban:** Công nghệ thông tin, Nhân sự, Kinh doanh...

#### **📝 Nội dung thông minh**

-   **Mô tả:** "Tôi có 5 năm kinh nghiệm trong lĩnh vực công nghệ thông tin..."
-   **Tin nhắn:** "Xin chào, tôi muốn tìm hiểu về dịch vụ của công ty..."
-   **Ghi chú:** "Vui lòng liên hệ trước khi giao để xác nhận thời gian..."

### **🤖 Dữ liệu AI Gemini (Siêu thông minh)**

#### **🎯 Context-aware**

-   **Form đăng ký việc làm:** Tạo profile ứng viên phù hợp với vị trí
-   **Form khảo sát:** Trả lời logic theo topic của survey
-   **Form đăng ký khóa học:** Thông tin sinh viên thực tế

#### **🧠 Nhất quán toàn bộ**

-   **Tên và email match:** "Nguyễn Văn Minh" → "minhnguyen1985@gmail.com"
-   **Tuổi và kinh nghiệm hợp lý:** 28 tuổi → 5 năm kinh nghiệm
-   **Địa chỉ và company logic:** TP.HCM → công ty có trụ sở TP.HCM

### **🔄 Fallback Data (Luôn hoạt động)**

Khi Faker.js hoặc AI không khả dụng:

-   **Tên mẫu:** Nguyễn Văn Minh, Trần Thị Hương, Lê Hoàng Nam...
-   **Email backup:** user123@gmail.com, test456@yahoo.com...
-   **Data patterns:** Dữ liệu có logic, không random vô nghĩa

## 🧪 Test Extension

### **📁 Demo pages có sẵn:**

#### **🎲 Test Faker.js**

-   `demo-random-data.html` - Demo chính với nhiều loại form
-   `simple-test-fill.html` - Form đơn giản để test nhanh
-   `test-number-input.html` - Test input number và validation

#### **🤖 Test AI Gemini**

-   `demo-gemini-ai.html` - Demo tính năng AI (cần API key)
-   `test-gemini.html` - Test chi tiết AI với form phức tạp

#### **🔧 Debug & Dev**

-   `test-debug.html` - Debug extension, check logs
-   `debug-test.html` - Test lỗi và edge cases
-   `test-no-auto.html` - Verify không auto-fill

### **🚀 Cách test:**

#### **Test cơ bản (Faker.js)**

1. Build extension: `npm run build`
2. Load extension vào Chrome từ thư mục `dist/`
3. Mở file `demo-random-data.html`
4. Click icon extension → "🎲 Điền dữ liệu ngẫu nhiên"
5. Check Console (F12) để xem logs

#### **Test AI (cần API key)**

1. Cài đặt Gemini API key trong extension
2. Mở file `demo-gemini-ai.html`
3. Click "🤖 Điền dữ liệu bằng AI"
4. So sánh dữ liệu AI vs Faker.js

#### **Test development**

```bash
npm run dev          # Build + watch mode
# Sửa code → extension tự động rebuild
```

### **📊 Kiểm tra chất lượng dữ liệu**

✅ **Faker.js data quality:**

-   Email có format đúng và domain thực tế
-   Số điện thoại đúng format Việt Nam (09xxxxxxxx)
-   Tên người Việt Nam thực tế
-   Địa chỉ có số nhà, đường, quận/huyện, thành phố

✅ **AI data consistency:**

-   Tất cả thông tin cùng 1 profile logic
-   Email match với tên (VD: Minh → minhnguyen@...)
-   Tuổi phù hợp với kinh nghiệm làm việc
-   Địa chỉ phù hợp với công ty

## ⚠️ Lưu ý quan trọng

### **🔒 Bảo mật và Privacy**

-   **Extension KHÔNG thu thập dữ liệu cá nhân**
-   **API key chỉ lưu localStorage** - không gửi ra server khác
-   **Chỉ hoạt động trên tab hiện tại** - không access tab khác
-   **Dữ liệu tạo ra là fake** - không phải thông tin thật
-   **Open source** - code công khai, kiểm tra được

### **🎯 Cách hoạt động**

-   **Manual only** - KHÔNG tự động quét/điền khi load trang
-   **User trigger** - chỉ hoạt động khi user click nút cụ thể
-   **Permission minimal** - chỉ cần activeTab, storage, scripting
-   **Mỗi lần click** tạo dữ liệu mới khác nhau
-   **Respect form validation** - không điền trường disabled

### **🌐 Tương thích**

#### **Trình duyệt**

-   ✅ Chrome 88+ (Manifest V3)
-   ✅ Edge 88+ (Chromium-based)
-   ✅ Brave, Opera (Chromium-based)
-   ❌ Firefox (khác Manifest format)

#### **Trang web**

-   ✅ Tất cả trang web có form HTML
-   ✅ SPA (React, Vue, Angular) với proper DOM events
-   ✅ Local files (`file://`) và web (`http://`, `https://`)
-   ✅ Iframe forms (trong cùng domain)

#### **Form types**

-   ✅ HTML forms, input, textarea, select
-   ✅ CSS frameworks (Bootstrap, Tailwind, Ant Design...)
-   ✅ Custom components với standard events
-   ⚠️ Shadow DOM cần test riêng

## 🛠️ Cấu trúc dự án

### **📁 Source files**

```
fill-form/
├── 📦 package.json              # NPM dependencies & scripts
├── 🔧 webpack.config.js         # Webpack build config
├── 📋 manifest.json             # Extension manifest V3
├── 🎨 popup.html/js             # Extension popup UI
├── 🔧 background.js             # Service worker
├── 📄 content.js                # Main content script (fallback data)
├── 🤖 content-faker.js          # Content script với Faker.js
└── 📁 icons/                    # Extension icons (SVG)
```

### **📁 Demo & Test files**

```
├── 🎲 demo-random-data.html     # Demo chính - test Faker.js
├── 🤖 demo-gemini-ai.html       # Demo AI - test Gemini API
├── 🧪 simple-test-fill.html     # Test form đơn giản
├── 🔢 test-number-input.html    # Test input number
├── 🔧 test-debug.html           # Debug extension logs
├── 🚫 test-no-auto.html         # Verify không auto-fill
└── 📖 FAKER-GUIDE.md            # Hướng dẫn Faker.js chi tiết
```

### **📁 Build output**

```
dist/                            # Build folder (load vào Chrome)
├── 📋 manifest.json             # Copied manifest
├── 🎨 popup.html/js             # Compiled popup
├── 🔧 background.js             # Service worker
├── 📄 content.js                # Bundled content script + Faker.js
├── 📁 icons/                    # Extension icons
├── 🧪 demo-*.html               # Demo pages
└── 🔗 vendors.js                # Faker.js dependencies
```

### **🔗 Dependencies**

#### **📦 Production**

-   `@faker-js/faker@8.3.1` - Tạo dữ liệu fake chuyên nghiệp

#### **🛠️ Development**

-   `webpack@5.89.0` - Bundle source code
-   `webpack-cli@5.1.4` - Webpack command line
-   `copy-webpack-plugin@11.0.0` - Copy static files

### **⚙️ Build system**

#### **Scripts**

```bash
npm run build     # Production build → dist/
npm run dev       # Development build + watch mode
npm test          # Placeholder for tests
```

#### **Webpack features**

-   ✅ Bundle Faker.js vào content script
-   ✅ Copy static files (HTML, manifest, icons)
-   ✅ Development vs Production builds
-   ✅ Watch mode cho development
-   ✅ Source maps cho debugging

## 🚨 Troubleshooting

### **❌ Extension không hoạt động**

#### **🔧 Các bước kiểm tra:**

1. **Build lại extension:** `npm run build`
2. **Reload extension** trong `chrome://extensions/`
3. **Hard refresh trang web:** `Ctrl+Shift+R`
4. **Check permissions** - extension cần `activeTab`, `storage`, `scripting`
5. **Kiểm tra Console (F12)** - tìm lỗi JavaScript

#### **⚠️ Lỗi thường gặp:**

-   **Content script not ready:** Reload trang + extension
-   **Faker.js not loaded:** Check internet connection
-   **API key invalid:** Re-test API key trong Settings tab
-   **CORS errors:** Extensions không bị CORS, check other issues

### **🔍 Debug extension**

#### **📊 Check logs:**

```javascript
// Console commands để debug
console.log('Faker available:', !!window.faker);
console.log('Extension installed:', !!chrome.runtime);
console.log('Content script ready:', document.readyState);
```

#### **🧪 Test steps:**

1. Mở `test-debug.html`
2. Open Console (F12)
3. Click extension buttons
4. Check logs để identify issue

#### **📝 Common issues:**

-   **No forms found:** Trang không có `<form>` tags
-   **Fields not filling:** Input disabled hoặc readonly
-   **AI not working:** API key chưa set hoặc invalid
-   **Faker.js errors:** Network issue loading CDN

### **🆘 Support**

#### **🐛 Report bugs:**

1. **Console logs (F12)** - copy full error messages
2. **Extension version** - check trong `chrome://extensions/`
3. **Browser version** - Chrome/Edge version
4. **Page URL** - where the issue occurs
5. **Steps to reproduce** - exact steps

#### **📚 Resources:**

-   **📖 FAKER-GUIDE.md** - Faker.js chi tiết
-   **🧪 Demo pages** - test các tính năng
-   **💬 GitHub Issues** - báo lỗi và thảo luận

## 🎯 Tóm tắt

**Form Auto Fill Extension** là công cụ chuyên nghiệp để:

### **✨ Điểm nổi bật**

-   🎲 **Faker.js integration** - dữ liệu giống thật, chuẩn Việt Nam
-   🤖 **Gemini AI powered** - dữ liệu thông minh, nhất quán context
-   🔒 **Privacy-first** - không thu thập dữ liệu, chỉ hoạt động khi cần
-   🛠️ **Developer-friendly** - webpack build, source maps, debug tools
-   🧪 **Comprehensive testing** - nhiều demo page, coverage tốt

### **🚀 Use cases**

-   **QA Testing** - fill form nhanh cho test cases
-   **Demo & Prototyping** - dữ liệu thực tế cho presentation
-   **Development** - test form validation với data đa dạng
-   **Personal productivity** - điền form repetitive tasks

### **🎯 Roadmap**

-   [ ] Support Firefox (Manifest V2)
-   [ ] More AI providers (OpenAI, Claude)
-   [ ] Custom data templates
-   [ ] Form validation testing
-   [ ] Bulk form filling

---

## 📚 Tài liệu bổ sung

-   **📖 [FAKER-GUIDE.md](FAKER-GUIDE.md)** - Chi tiết Faker.js integration
-   **🎨 [Icons README](icons/README.md)** - Extension icons guide
-   **🔧 webpack.config.js** - Build configuration details

---

**🎉 Cảm ơn bạn đã sử dụng Form Auto Fill Extension!**

_Made with ❤️ for developers và QA testers_
