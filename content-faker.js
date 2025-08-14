// Content script sử dụng Faker.js để fill form chuyên nghiệp
console.log('🚀 Content script với Faker.js đang được load...');

// Import Faker.js từ CDN (vì extension không thể dùng npm trực tiếp)
const loadFaker = async () => {
    try {
        // Load Faker.js từ CDN
        const script = document.createElement('script');
        script.src =
            'https://cdn.jsdelivr.net/npm/@faker-js/faker@8.3.1/dist/faker.min.js';
        script.onload = () => {
            console.log('✅ Faker.js đã được load thành công!');
            initFormScanner();
        };
        script.onerror = () => {
            console.log('⚠️ Không thể load Faker.js, sử dụng fallback data');
            initFormScannerWithFallback();
        };
        document.head.appendChild(script);
    } catch (error) {
        console.log('⚠️ Lỗi load Faker.js, sử dụng fallback data');
        initFormScannerWithFallback();
    }
};

class FormScanner {
    constructor() {
        console.log('🔧 FormScanner constructor được gọi');
        this.faker = null;
        this.init();
    }

    async init() {
        console.log('🚀 FormScanner content script đã được khởi tạo!');
        console.log('📍 URL hiện tại:', window.location.href);
        console.log('📄 Document ready state:', document.readyState);

        // Lắng nghe message từ popup
        chrome.runtime.onMessage.addListener(
            (request, sender, sendResponse) => {
                console.log('📨 Nhận message:', request);
                console.log('👤 Sender:', sender);

                if (request.action === 'scanForm') {
                    console.log('✅ Bắt đầu quét form...');
                    this.scanForm();
                    sendResponse({ success: true });
                } else if (request.action === 'fillForm') {
                    console.log('✅ Bắt đầu điền form với Faker.js...');
                    this.fillFormWithFaker();
                    sendResponse({ success: true });
                } else if (request.action === 'ping') {
                    console.log('🏓 Ping received:', request.message);
                    sendResponse({
                        success: true,
                        message: 'Pong from content script!',
                    });
                } else {
                    console.log('❌ Action không được hỗ trợ:', request.action);
                    sendResponse({
                        success: false,
                        error: 'Action không được hỗ trợ',
                    });
                }

                return true; // Giữ connection để async response
            },
        );

        console.log('👂 Đã đăng ký listener cho messages');

        // Không tự động quét form khi load trang
        // Chỉ quét khi user click nút "🔍 Quét form hiện tại"

        // Không tự động điền form khi load trang
        // Chỉ điền khi user click nút "🎲 Điền dữ liệu ngẫu nhiên"
    }

    // Hàm điền dữ liệu sử dụng Faker.js
    async fillFormWithFaker() {
        try {
            console.log('🎲 Bắt đầu điền dữ liệu với Faker.js...');
            console.log('='.repeat(50));

            // Đảm bảo Faker.js đã sẵn sàng
            if (!this.faker && window.faker) {
                this.faker = window.faker;
                // Set locale tiếng Việt
                this.faker.setLocale('vi');
            }

            const forms = document.querySelectorAll('form');

            if (forms.length === 0) {
                console.log('❌ Không tìm thấy form nào trên trang này!');
                this.showNotification(
                    'Không có dữ liệu để điền form!',
                    'error',
                );
                return;
            }

            let totalFilled = 0;

            forms.forEach((form, formIndex) => {
                console.log(`📝 FORM ${formIndex + 1}:`);

                // Điền các trường input
                const inputs = form.querySelectorAll(
                    'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="search"], input[type="password"], input[type="number"], .ant-input-number-input',
                );
                inputs.forEach((input, index) => {
                    const fieldName =
                        input.name || input.id || `input_${index + 1}`;
                    const oldValue = input.value;

                    // Tạo dữ liệu với Faker.js
                    const fakeData = this.generateFakeData(
                        fieldName,
                        input.type,
                    );

                    // Điền dữ liệu vào input
                    input.value = fakeData;

                    // Trigger change event
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));

                    console.log(
                        `   📥 INPUT ${
                            index + 1
                        }: "${fieldName}" → "${fakeData}"`,
                    );
                    totalFilled++;
                });

                // Điền các trường textarea
                const textareas = form.querySelectorAll('textarea');
                textareas.forEach((textarea, index) => {
                    const fieldName =
                        textarea.name || textarea.id || `textarea_${index + 1}`;
                    const oldValue = textarea.value;

                    // Tạo dữ liệu với Faker.js
                    const fakeData = this.generateFakeData(
                        fieldName,
                        'textarea',
                    );

                    // Điền dữ liệu vào textarea
                    textarea.value = fakeData;

                    // Trigger change event
                    textarea.dispatchEvent(
                        new Event('input', { bubbles: true }),
                    );
                    textarea.dispatchEvent(
                        new Event('change', { bubbles: true }),
                    );

                    console.log(
                        `   📝 TEXTAREA ${
                            index + 1
                        }: "${fieldName}" → "${fakeData}"`,
                    );
                    totalFilled++;
                });

                // Điền các trường select (chọn option ngẫu nhiên nếu có)
                const selects = form.querySelectorAll('select');
                selects.forEach((select, index) => {
                    const fieldName =
                        select.name || select.id || `select_${index + 1}`;
                    const oldValue = select.value;

                    if (select.options.length > 1) {
                        // Chọn option ngẫu nhiên (bỏ qua option đầu tiên nếu nó rỗng)
                        const startIndex =
                            select.options[0].value === '' ? 1 : 0;
                        const randomIndex =
                            startIndex +
                            Math.floor(
                                Math.random() *
                                    (select.options.length - startIndex),
                            );
                        select.selectedIndex = randomIndex;
                        select.dispatchEvent(
                            new Event('change', { bubbles: true }),
                        );
                        console.log(
                            `   📋 SELECT ${index + 1}: "${fieldName}" → "${
                                select.options[randomIndex].text
                            }"`,
                        );
                    } else if (select.options.length === 1) {
                        // Chọn option duy nhất
                        select.selectedIndex = 0;
                        select.dispatchEvent(
                            new Event('change', { bubbles: true }),
                        );
                        console.log(
                            `   📋 SELECT ${index + 1}: "${fieldName}" → "${
                                select.options[0].text
                            }"`,
                        );
                    } else {
                        console.log(
                            `   📋 SELECT ${
                                index + 1
                            }: "${fieldName}" → Không có options`,
                        );
                    }
                    totalFilled++;
                });

                console.log('─'.repeat(30));
                console.log('');
            });

            console.log(
                `✅ Hoàn thành điền form với Faker.js! Đã điền ${totalFilled} trường.`,
            );
            console.log('💡 Mở Console (F12) để xem chi tiết');

            // Hiển thị thông báo thành công
            this.showNotification(
                `Đã điền ${totalFilled} trường form với dữ liệu chuyên nghiệp!`,
                'success',
            );
        } catch (error) {
            console.error('❌ Lỗi khi điền form:', error);
            this.showNotification('Có lỗi khi điền form!', 'error');
        }
    }

    // Hàm tạo dữ liệu với Faker.js
    generateFakeData(fieldName, fieldType) {
        const name = fieldName.toLowerCase();

        // Nếu có Faker.js, sử dụng nó
        if (this.faker) {
            return this.generateWithFaker(name, fieldType);
        }

        // Fallback data nếu không có Faker.js
        return this.generateFallbackData(name, fieldType);
    }

    // Sử dụng Faker.js để tạo dữ liệu
    generateWithFaker(fieldName, fieldType) {
        try {
            const name = fieldName.toLowerCase();

            // Tên người
            if (
                name.includes('name') ||
                name.includes('fullname') ||
                name.includes('full_name')
            ) {
                return this.faker.person.fullName();
            }
            if (name.includes('firstname') || name.includes('first_name')) {
                return this.faker.person.firstName();
            }
            if (name.includes('lastname') || name.includes('last_name')) {
                return this.faker.person.lastName();
            }

            // Email
            if (name.includes('email') || name.includes('mail')) {
                return this.faker.internet.email();
            }

            // Số điện thoại
            if (
                name.includes('phone') ||
                name.includes('tel') ||
                name.includes('mobile')
            ) {
                return this.faker.phone.number('09########');
            }

            // Địa chỉ
            if (name.includes('address') || name.includes('street')) {
                return this.faker.location.streetAddress();
            }
            if (name.includes('city')) {
                return this.faker.location.city();
            }
            if (name.includes('zip') || name.includes('postal')) {
                return this.faker.location.zipCode();
            }

            // Công ty
            if (name.includes('company') || name.includes('organization')) {
                return this.faker.company.name();
            }

            // Chức vụ
            if (
                name.includes('job') ||
                name.includes('position') ||
                name.includes('title')
            ) {
                return this.faker.person.jobTitle();
            }

            // Mô tả
            if (name.includes('description') || name.includes('desc')) {
                return this.faker.lorem.paragraph();
            }
            if (
                name.includes('message') ||
                name.includes('comment') ||
                name.includes('note')
            ) {
                return this.faker.lorem.sentence();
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
            if (
                name.includes('date') ||
                name.includes('birthday') ||
                name.includes('birthdate')
            ) {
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

            // Số
            if (name.includes('age')) {
                return this.faker.number.int({ min: 18, max: 80 }).toString();
            }
            if (name.includes('salary') || name.includes('income')) {
                return this.faker.number
                    .int({ min: 10000000, max: 100000000 })
                    .toString();
            }
            if (name.includes('quantity') || name.includes('amount')) {
                return this.faker.number.int({ min: 1, max: 99 }).toString();
            }
            if (name.includes('price') || name.includes('cost')) {
                return this.faker.number
                    .int({ min: 10000, max: 1000000 })
                    .toString();
            }
            if (name.includes('year')) {
                return this.faker.number
                    .int({ min: 1980, max: 2024 })
                    .toString();
            }
            if (name.includes('month')) {
                return this.faker.number.int({ min: 1, max: 12 }).toString();
            }
            if (name.includes('day')) {
                return this.faker.number.int({ min: 1, max: 31 }).toString();
            }

            // Dựa trên loại field
            switch (fieldType) {
                case 'email':
                    return this.faker.internet.email();
                case 'tel':
                case 'phone':
                    return this.faker.phone.number('09########');
                case 'url':
                    return this.faker.internet.url();
                case 'date':
                    return this.faker.date.past().toISOString().split('T')[0];
                case 'textarea':
                    return this.faker.lorem.paragraph();
                case 'password':
                    return this.faker.internet.password();
                case 'number':
                    // Tạo số hợp lý dựa trên tên field
                    if (name.includes('age'))
                        return this.faker.number
                            .int({ min: 18, max: 80 })
                            .toString();
                    if (name.includes('quantity') || name.includes('amount'))
                        return this.faker.number
                            .int({ min: 1, max: 99 })
                            .toString();
                    if (name.includes('price') || name.includes('cost'))
                        return this.faker.number
                            .int({ min: 10000, max: 1000000 })
                            .toString();
                    if (name.includes('year'))
                        return this.faker.number
                            .int({ min: 1980, max: 2024 })
                            .toString();
                    if (name.includes('month'))
                        return this.faker.number
                            .int({ min: 1, max: 12 })
                            .toString();
                    if (name.includes('day'))
                        return this.faker.number
                            .int({ min: 1, max: 31 })
                            .toString();
                    return this.faker.number
                        .int({ min: 1, max: 100 })
                        .toString(); // Số từ 1-100 mặc định
                default:
                    return this.faker.lorem.sentence();
            }
        } catch (error) {
            console.log('⚠️ Lỗi Faker.js, sử dụng fallback:', error);
            return this.generateFallbackData(fieldName, fieldType);
        }
    }

    // Fallback data nếu không có Faker.js
    generateFallbackData(fieldName, fieldType) {
        const name = fieldName.toLowerCase();

        // Dữ liệu mẫu cho các trường phổ biến
        const sampleData = {
            // Tên người
            name: [
                'Nguyễn Văn An',
                'Trần Thị Bình',
                'Lê Hoàng Cường',
                'Phạm Minh Dũng',
                'Vũ Thị Em',
            ],
            fullname: [
                'Nguyễn Văn An',
                'Trần Thị Bình',
                'Lê Hoàng Cường',
                'Phạm Minh Dũng',
                'Vũ Thị Em',
            ],
            firstname: [
                'An',
                'Bình',
                'Cường',
                'Dũng',
                'Em',
                'Phương',
                'Hương',
                'Minh',
            ],
            lastname: [
                'Nguyễn',
                'Trần',
                'Lê',
                'Phạm',
                'Vũ',
                'Hoàng',
                'Đặng',
                'Bùi',
            ],

            // Email
            email: [
                'user123@gmail.com',
                'test456@yahoo.com',
                'demo789@hotmail.com',
                'sample@outlook.com',
            ],

            // Số điện thoại
            phone: [
                '0901234567',
                '0912345678',
                '0923456789',
                '0934567890',
                '0945678901',
            ],
            tel: [
                '0901234567',
                '0912345678',
                '0923456789',
                '0934567890',
                '0945678901',
            ],
            mobile: [
                '0901234567',
                '0912345678',
                '0923456789',
                '0934567890',
                '0945678901',
            ],

            // Địa chỉ
            address: [
                '123 Đường ABC, Quận 1, TP.HCM',
                '456 Đường XYZ, Quận 2, TP.HCM',
                '789 Đường DEF, Quận 3, TP.HCM',
            ],
            street: ['123 Đường ABC', '456 Đường XYZ', '789 Đường DEF'],
            city: ['TP.HCM', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng'],

            // Công ty
            company: [
                'Công ty ABC',
                'Tập đoàn XYZ',
                'Doanh nghiệp DEF',
                'Công ty GHI',
            ],
            organization: [
                'Công ty ABC',
                'Tập đoàn XYZ',
                'Doanh nghiệp DEF',
                'Công ty GHI',
            ],

            // Chức vụ
            job: [
                'Nhân viên',
                'Quản lý',
                'Giám đốc',
                'Trưởng phòng',
                'Chuyên viên',
            ],
            position: [
                'Nhân viên',
                'Quản lý',
                'Giám đốc',
                'Trưởng phòng',
                'Chuyên viên',
            ],
            title: [
                'Nhân viên',
                'Quản lý',
                'Giám đốc',
                'Trưởng phòng',
                'Chuyên viên',
            ],

            // Mô tả
            description: [
                'Mô tả chi tiết về sản phẩm/dịch vụ',
                'Thông tin bổ sung',
                'Ghi chú quan trọng',
            ],
            message: [
                'Tin nhắn của bạn',
                'Nội dung cần gửi',
                'Thông tin liên hệ',
            ],
            comment: ['Bình luận của bạn', 'Ý kiến đóng góp', 'Phản hồi'],
            note: [
                'Ghi chú quan trọng',
                'Lưu ý cần thiết',
                'Thông tin bổ sung',
            ],

            // Tìm kiếm
            search: [
                'Từ khóa tìm kiếm',
                'Nội dung cần tìm',
                'Thông tin quan trọng',
            ],
            query: [
                'Từ khóa tìm kiếm',
                'Nội dung cần tìm',
                'Thông tin quan trọng',
            ],

            // URL
            url: [
                'https://example.com',
                'https://demo.org',
                'https://test.net',
            ],
            website: [
                'https://example.com',
                'https://demo.org',
                'https://test.net',
            ],

            // Ngày tháng
            date: ['2024-01-15', '2024-02-20', '2024-03-25', '2024-04-30'],
            birthday: ['1990-05-15', '1985-08-20', '1995-12-25', '1988-03-10'],
            birthdate: ['1990-05-15', '1985-08-20', '1995-12-25', '1988-03-10'],
        };

        // Tìm kiếm dữ liệu mẫu phù hợp
        for (const [key, values] of Object.entries(sampleData)) {
            if (name.includes(key) || key.includes(name)) {
                return values[Math.floor(Math.random() * values.length)];
            }
        }

        // Nếu không tìm thấy dữ liệu mẫu, tạo dữ liệu ngẫu nhiên dựa trên loại field
        switch (fieldType) {
            case 'email':
                return `user${Math.floor(Math.random() * 1000)}@example.com`;
            case 'tel':
            case 'phone':
                return `09${Math.floor(Math.random() * 100000000)}`;
            case 'url':
                return `https://example${Math.floor(Math.random() * 100)}.com`;
            case 'date':
                const year = 1980 + Math.floor(Math.random() * 30);
                const month = 1 + Math.floor(Math.random() * 12);
                const day = 1 + Math.floor(Math.random() * 28);
                return `${year}-${month.toString().padStart(2, '0')}-${day
                    .toString()
                    .padStart(2, '0')}`;
            case 'textarea':
                return `Đây là nội dung mẫu cho trường ${fieldName}. Bạn có thể thay đổi nội dung này theo ý muốn.`;
            case 'number':
                // Tạo số hợp lý dựa trên tên field
                if (name.includes('age'))
                    return (18 + Math.floor(Math.random() * 47)).toString();
                if (name.includes('quantity') || name.includes('amount'))
                    return (1 + Math.floor(Math.random() * 99)).toString();
                if (name.includes('price') || name.includes('cost'))
                    return (
                        10000 + Math.floor(Math.random() * 990000)
                    ).toString();
                if (name.includes('year'))
                    return (1980 + Math.floor(Math.random() * 44)).toString();
                if (name.includes('month'))
                    return (1 + Math.floor(Math.random() * 12)).toString();
                if (name.includes('day'))
                    return (1 + Math.floor(Math.random() * 31)).toString();
                return (1 + Math.floor(Math.random() * 100)).toString(); // Số từ 1-100 mặc định
            default:
                return `Dữ liệu mẫu cho ${fieldName}`;
        }
    }

    // Các hàm khác giữ nguyên...
    scanForm() {
        try {
            console.log('🔍 Bắt đầu quét form...');
            console.log('='.repeat(50));

            const forms = document.querySelectorAll('form');

            if (forms.length === 0) {
                console.log('❌ Không tìm thấy form nào trên trang này!');
                return;
            }

            console.log(`📋 Tìm thấy ${forms.length} form trên trang:`);
            console.log('');

            forms.forEach((form, formIndex) => {
                console.log(`📝 FORM ${formIndex + 1}:`);
                console.log(`   URL: ${window.location.href}`);
                console.log(`   Action: ${form.action || 'Không có'}`);
                console.log(`   Method: ${form.method || 'GET'}`);
                console.log('');

                // Quét các trường input
                const inputs = form.querySelectorAll('input');
                if (inputs.length > 0) {
                    console.log(`   📥 INPUT FIELDS (${inputs.length}):`);
                    inputs.forEach((input, index) => {
                        this.logFieldInfo(input, index + 1, 'input');
                    });
                    console.log('');
                }

                // Quét các trường textarea
                const textareas = form.querySelectorAll('textarea');
                if (textareas.length > 0) {
                    console.log(`   📝 TEXTAREA FIELDS (${textareas.length}):`);
                    textareas.forEach((textarea, index) => {
                        this.logFieldInfo(textarea, index + 1, 'textarea');
                    });
                    console.log('');
                }

                // Quét các trường select
                const selects = form.querySelectorAll('select');
                if (selects.length > 0) {
                    console.log(`   📋 SELECT FIELDS (${selects.length}):`);
                    selects.forEach((select, index) => {
                        this.logFieldInfo(select, index + 1, 'select');
                    });
                    console.log('');
                }

                // Quét các trường khác
                const otherFields = form.querySelectorAll(
                    'button, datalist, fieldset, legend, label',
                );
                if (otherFields.length > 0) {
                    console.log(
                        `   🔧 OTHER ELEMENTS (${otherFields.length}):`,
                    );
                    otherFields.forEach((field, index) => {
                        this.logFieldInfo(
                            field,
                            index + 1,
                            field.tagName.toLowerCase(),
                        );
                    });
                    console.log('');
                }

                console.log('─'.repeat(30));
                console.log('');
            });

            console.log('✅ Hoàn thành quét form!');
            console.log('💡 Mở Console (F12) để xem chi tiết');
        } catch (error) {
            console.error('❌ Lỗi khi quét form:', error);
        }
    }

    logFieldInfo(field, index, type) {
        const name = field.name || 'Không có';
        const id = field.id || 'Không có';
        const type_attr = field.type || 'Không có';
        const placeholder = field.placeholder || 'Không có';
        const value = field.value || 'Không có';
        const required = field.required ? 'Có' : 'Không';
        const disabled = field.disabled ? 'Có' : 'Không';

        console.log(`      ${index}. ${type.toUpperCase()}:`);
        console.log(`         Name: "${name}"`);
        console.log(`         ID: "${id}"`);
        console.log(`         Type: "${type_attr}"`);
        console.log(`         Placeholder: "${placeholder}"`);
        console.log(`         Value: "${value}"`);
        console.log(`         Required: ${required}`);
        console.log(`         Disabled: ${disabled}`);

        // Thông tin bổ sung cho select
        if (type === 'select') {
            const options = Array.from(field.options);
            console.log(`         Options: ${options.length} lựa chọn`);
            options.forEach((option, optIndex) => {
                console.log(
                    `            ${optIndex + 1}. "${option.text}" (value: "${
                        option.value
                    }")`,
                );
            });
        }

        // Thông tin bổ sung cho label
        if (type === 'label') {
            const forAttr = field.getAttribute('for');
            const text = field.textContent.trim();
            console.log(`         For: "${forAttr || 'Không có'}"`);
            console.log(`         Text: "${text}"`);
        }

        console.log('');
    }

    // Hiển thị thông báo
    showNotification(message, type = 'info') {
        // Xóa thông báo cũ nếu có
        const existingNotification = document.querySelector(
            '.form-scanner-notification',
        );
        if (existingNotification) {
            existingNotification.remove();
        }

        // Tạo thông báo mới
        const notification = document.createElement('div');
        notification.className = `form-scanner-notification form-scanner-${type}`;
        notification.textContent = message;

        // Style cho thông báo
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: 'bold',
            zIndex: '10000',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            transition: 'all 0.3s ease',
            maxWidth: '300px',
            wordWrap: 'break-word',
        });

        // Màu sắc theo type
        if (type === 'success') {
            notification.style.background = '#4CAF50';
        } else if (type === 'error') {
            notification.style.background = '#F44336';
        } else {
            notification.style.background = '#2196F3';
        }

        // Thêm vào trang
        document.body.appendChild(notification);

        // Tự động ẩn sau 3 giây
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.opacity = '0';
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 3000);
    }
}

// Khởi tạo FormScanner
console.log('🎯 Bắt đầu khởi tạo FormScanner với Faker.js...');
try {
    loadFaker();
} catch (error) {
    console.error('❌ Lỗi khi khởi tạo FormScanner:', error);
    // Fallback nếu không load được Faker.js
    initFormScannerWithFallback();
}

function initFormScanner() {
    try {
        new FormScanner();
        console.log('✅ FormScanner với Faker.js đã được khởi tạo thành công!');
    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo FormScanner với Faker.js:', error);
        initFormScannerWithFallback();
    }
}

function initFormScannerWithFallback() {
    try {
        // Sử dụng class cũ không có Faker.js
        console.log('🔄 Sử dụng FormScanner fallback...');
        // Có thể implement class fallback ở đây
    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo FormScanner fallback:', error);
    }
}
