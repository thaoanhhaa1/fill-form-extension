# 🚀 Hướng dẫn sử dụng Faker.js trong Form Auto Fill Extension

## ✨ **Faker.js là gì?**

**Faker.js** là thư viện JavaScript chuyên nghiệp để tạo dữ liệu giả (fake data) chất lượng cao. Nó được sử dụng rộng rãi trong:

-   🧪 **Testing & Development**
-   📊 **Demo & Prototyping**
-   🔒 **Privacy Protection**
-   🎯 **Data Generation**

## 🎯 **Tại sao sử dụng Faker.js?**

### **✅ Ưu điểm:**

-   **🎭 Dữ liệu giống thật:** Tên, địa chỉ, email có logic và hợp lý
-   **🌍 Đa ngôn ngữ:** Hỗ trợ tiếng Việt, tiếng Anh và nhiều ngôn ngữ khác
-   **🔧 Dễ tùy chỉnh:** Có thể tạo dữ liệu theo pattern cụ thể
-   **📈 Cập nhật thường xuyên:** Thư viện được maintain tích cực
-   **⚡ Hiệu suất cao:** Tạo dữ liệu nhanh và ổn định

### **⚠️ Nhược điểm:**

-   **📦 Kích thước:** Tăng dung lượng extension
-   **🌐 Phụ thuộc CDN:** Cần internet để load thư viện
-   **🔒 Bảo mật:** Cần cẩn thận với dữ liệu nhạy cảm

## 🛠️ **Cài đặt và sử dụng**

### **Bước 1: Cài đặt dependencies**

```bash
npm install
```

### **Bước 2: Build extension**

```bash
npm run build
```

### **Bước 3: Load extension vào Chrome/Edge**

1. Mở `chrome://extensions/`
2. Bật "Developer mode"
3. Click "Load unpacked" → chọn thư mục `dist/`

## 📋 **Các loại dữ liệu được tạo**

### **👤 Thông tin cá nhân**

```javascript
// Tên đầy đủ
faker.person.fullName(); // "Nguyễn Văn An"

// Tên riêng
faker.person.firstName(); // "An"
faker.person.lastName(); // "Nguyễn"

// Email
faker.internet.email(); // "user123@gmail.com"

// Số điện thoại
faker.phone.number('09########'); // "0901234567"

// Username
faker.internet.userName(); // "user_123"

// Password
faker.internet.password(); // "aB3$kL9m"
```

### **🏢 Thông tin công việc**

```javascript
// Tên công ty
faker.company.name(); // "Công ty ABC"

// Chức vụ
faker.person.jobTitle(); // "Nhân viên phát triển"

// Ngành nghề
faker.company.buzzPhrase(); // "Công nghệ thông tin"
```

### **📍 Địa chỉ**

```javascript
// Địa chỉ đường
faker.location.streetAddress(); // "123 Đường ABC"

// Thành phố
faker.location.city(); // "TP.HCM"

// Mã bưu điện
faker.location.zipCode(); // "70000"
```

### **📝 Nội dung**

```javascript
// Đoạn văn
faker.lorem.paragraph(); // "Lorem ipsum dolor sit amet..."

// Câu
faker.lorem.sentence(); // "Lorem ipsum dolor sit amet."

// Từ
faker.lorem.word(); // "Lorem"
```

### **📅 Ngày tháng**

```javascript
// Ngày trong quá khứ
faker.date.past(); // 2023-05-15T10:30:00.000Z

// Ngày trong tương lai
faker.date.future(); // 2025-02-20T15:45:00.000Z

// Ngày gần đây
faker.date.recent(); // 2024-01-10T08:20:00.000Z
```

### **🔢 Số liệu**

```javascript
// Số nguyên
faker.number.int({ min: 18, max: 80 }); // 25

// Số thập phân
faker.number.float({ min: 0, max: 100 }); // 45.67

// Số điện thoại theo format
faker.phone.number('09########'); // "0901234567"
```

## 🎨 **Tùy chỉnh dữ liệu**

### **1. Set locale (ngôn ngữ)**

```javascript
// Tiếng Việt
faker.setLocale('vi');

// Tiếng Anh
faker.setLocale('en');

// Tiếng Nhật
faker.setLocale('ja');
```

### **2. Tạo dữ liệu theo pattern**

```javascript
// Số điện thoại theo format cụ thể
faker.phone.number('09########'); // "0901234567"
faker.phone.number('+84-9########'); // "+84-901234567"

// Mã bưu điện
faker.location.zipCode('#####'); // "12345"
faker.location.zipCode('A#A #A#'); // "A1A 1A1"
```

### **3. Tạo dữ liệu với giới hạn**

```javascript
// Số tuổi từ 18-80
faker.number.int({ min: 18, max: 80 });

// Lương từ 10-100 triệu
faker.number.int({ min: 10000000, max: 100000000 });

// Ngày trong 5 năm gần đây
faker.date.past({ years: 5 });
```

## 🔧 **Tích hợp vào extension**

### **1. Load Faker.js từ CDN**

```javascript
const loadFaker = async () => {
    const script = document.createElement('script');
    script.src =
        'https://cdn.jsdelivr.net/npm/@faker-js/faker@8.3.1/dist/faker.min.js';
    script.onload = () => {
        console.log('✅ Faker.js đã được load thành công!');
        initFormScanner();
    };
    document.head.appendChild(script);
};
```

### **2. Sử dụng trong form filling**

```javascript
generateFakeData(fieldName, fieldType) {
    const name = fieldName.toLowerCase();

    // Tên người
    if (name.includes('name') || name.includes('fullname')) {
        return this.faker.person.fullName();
    }

    // Email
    if (name.includes('email') || name.includes('mail')) {
        return this.faker.internet.email();
    }

    // Số điện thoại
    if (name.includes('phone') || name.includes('tel')) {
        return this.faker.phone.number('09########');
    }

    // Địa chỉ
    if (name.includes('address') || name.includes('street')) {
        return this.faker.location.streetAddress();
    }

    // Công ty
    if (name.includes('company') || name.includes('organization')) {
        return this.faker.company.name();
    }

    // Chức vụ
    if (name.includes('job') || name.includes('position')) {
        return this.faker.person.jobTitle();
    }

    // Mô tả
    if (name.includes('description') || name.includes('desc')) {
        return this.faker.lorem.paragraph();
    }

    // Tìm kiếm
    if (name.includes('search') || name.includes('query')) {
        return this.faker.lorem.word();
    }

    // URL
    if (name.includes('url') || name.includes('website')) {
        return this.faker.internet.url();
    }

    // Ngày tháng
    if (name.includes('date') || name.includes('birthday')) {
        return this.faker.date.past().toISOString().split('T')[0];
    }

    // Username
    if (name.includes('username') || name.includes('user')) {
        return this.faker.internet.userName();
    }

    // Password
    if (name.includes('password') || name.includes('pass')) {
        return this.faker.internet.password();
    }

    // Số tuổi
    if (name.includes('age')) {
        return this.faker.number.int({ min: 18, max: 80 }).toString();
    }

    // Lương
    if (name.includes('salary') || name.includes('income')) {
        return this.faker.number.int({ min: 10000000, max: 100000000 }).toString();
    }
}
```

## 🚨 **Xử lý lỗi và Fallback**

### **1. Kiểm tra Faker.js có sẵn**

```javascript
if (!this.faker && window.faker) {
    this.faker = window.faker;
    this.faker.setLocale('vi');
}
```

### **2. Fallback data**

```javascript
generateFakeData(fieldName, fieldType) {
    // Nếu có Faker.js, sử dụng nó
    if (this.faker) {
        return this.generateWithFaker(fieldName, fieldType);
    }

    // Fallback data nếu không có Faker.js
    return this.generateFallbackData(fieldName, fieldType);
}
```

### **3. Try-catch để xử lý lỗi**

```javascript
try {
    return this.faker.person.fullName();
} catch (error) {
    console.log('⚠️ Lỗi Faker.js, sử dụng fallback:', error);
    return this.generateFallbackData(fieldName, fieldType);
}
```

## 📊 **So sánh với các phương pháp khác**

| Phương pháp     | Ưu điểm                                       | Nhược điểm                    | Độ chuyên nghiệp |
| --------------- | --------------------------------------------- | ----------------------------- | ---------------- |
| **Faker.js**    | Dữ liệu giống thật, đa ngôn ngữ, dễ tùy chỉnh | Phụ thuộc CDN, kích thước lớn | ⭐⭐⭐⭐⭐       |
| **Dữ liệu mẫu** | Đơn giản, không phụ thuộc bên ngoài           | Ít đa dạng, khó maintain      | ⭐⭐⭐           |
| **Random data** | Nhanh, nhẹ                                    | Dữ liệu không logic, khó đọc  | ⭐⭐             |
| **Hardcoded**   | Ổn định, dễ kiểm soát                         | Cứng nhắc, khó thay đổi       | ⭐               |

## 🎯 **Best Practices**

### **1. Luôn có fallback data**

```javascript
// Đảm bảo extension hoạt động ngay cả khi Faker.js lỗi
if (this.faker) {
    return this.generateWithFaker(fieldName, fieldType);
} else {
    return this.generateFallbackData(fieldName, fieldType);
}
```

### **2. Xử lý lỗi gracefully**

```javascript
try {
    const fakeData = this.faker.person.fullName();
    return fakeData;
} catch (error) {
    console.warn('Faker.js error:', error);
    return 'Nguyễn Văn An'; // Fallback value
}
```

### **3. Cache Faker instance**

```javascript
constructor() {
    this.faker = null; // Sẽ được set khi Faker.js load xong
    this.init();
}
```

### **4. Validate dữ liệu trước khi điền**

```javascript
const fakeData = this.generateFakeData(fieldName, fieldType);
if (fakeData && fakeData.trim() !== '') {
    input.value = fakeData;
    // Trigger events...
}
```

## 🔍 **Debug và Testing**

### **1. Kiểm tra Faker.js đã load**

```javascript
console.log('Faker.js available:', !!window.faker);
console.log('Faker instance:', this.faker);
```

### **2. Test các loại dữ liệu**

```javascript
// Test trong console
console.log('Full name:', faker.person.fullName());
console.log('Email:', faker.internet.email());
console.log('Phone:', faker.phone.number('09########'));
```

### **3. Kiểm tra locale**

```javascript
console.log('Current locale:', faker.getLocale());
console.log('Available locales:', faker.getLocales());
```

## 📚 **Tài liệu tham khảo**

-   **📖 [Faker.js Documentation](https://fakerjs.dev/)**
-   **🐙 [GitHub Repository](https://github.com/faker-js/faker)**
-   **📦 [NPM Package](https://www.npmjs.com/package/@faker-js/faker)**
-   **🌐 [API Reference](https://fakerjs.dev/api/)**

## 🎉 **Kết luận**

**Faker.js** là lựa chọn tốt nhất để tạo dữ liệu giả chuyên nghiệp trong extension. Nó cung cấp:

-   ✅ **Dữ liệu chất lượng cao** giống thật
-   ✅ **Hỗ trợ đa ngôn ngữ** (tiếng Việt)
-   ✅ **Dễ tùy chỉnh** và mở rộng
-   ✅ **Cộng đồng lớn** và được maintain tích cực
-   ✅ **Fallback mechanism** để đảm bảo ổn định

Với việc tích hợp Faker.js, extension sẽ tạo ra dữ liệu form chuyên nghiệp, giống thật và dễ sử dụng hơn nhiều so với dữ liệu mẫu thông thường.
