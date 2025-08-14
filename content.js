// Content script để quét form và lấy thông tin các trường
console.log('🚀 Content script đang được load...');

class FormScanner {
    constructor() {
        console.log('🔧 FormScanner constructor được gọi');
        this.init();
    }

    init() {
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
                    console.log('✅ Bắt đầu điền form...');
                    this.fillFormWithRandomData();
                    sendResponse({ success: true });
                } else if (request.action === 'fillWithAI') {
                    console.log('🤖 Bắt đầu điền form bằng AI...');
                    this.fillFormWithAI(request.apiKey);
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

    // Hàm điền dữ liệu ngẫu nhiên vào form
    fillFormWithRandomData() {
        try {
            console.log('🎲 Bắt đầu điền dữ liệu ngẫu nhiên vào form...');
            console.log('='.repeat(50));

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
                    'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="search"], input[type="number"], .ant-input-number-input',
                );
                inputs.forEach((input, index) => {
                    const fieldName =
                        input.name || input.id || `input_${index + 1}`;
                    const oldValue = input.value;

                    // Tạo dữ liệu ngẫu nhiên dựa trên tên field
                    const randomData = this.generateRandomData(
                        fieldName,
                        input.type,
                    );

                    // Điền dữ liệu ngẫu nhiên vào input
                    input.value = randomData;

                    // Trigger change event
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));

                    console.log(
                        `   📥 INPUT ${
                            index + 1
                        }: "${fieldName}" → "${randomData}"`,
                    );
                    totalFilled++;
                });

                // Điền các trường textarea
                const textareas = form.querySelectorAll('textarea');
                textareas.forEach((textarea, index) => {
                    const fieldName =
                        textarea.name || textarea.id || `textarea_${index + 1}`;
                    const oldValue = textarea.value;

                    // Tạo dữ liệu ngẫu nhiên cho textarea
                    const randomData = this.generateRandomData(
                        fieldName,
                        'textarea',
                    );

                    // Điền dữ liệu ngẫu nhiên vào textarea
                    textarea.value = randomData;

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
                        }: "${fieldName}" → "${randomData}"`,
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
                `✅ Hoàn thành điền form! Đã điền ${totalFilled} trường.`,
            );
            console.log('💡 Mở Console (F12) để xem chi tiết');

            // Hiển thị thông báo thành công
            this.showNotification(
                `Đã điền ${totalFilled} trường form với dữ liệu ngẫu nhiên!`,
                'success',
            );
        } catch (error) {
            console.error('❌ Lỗi khi điền form:', error);
            this.showNotification('Có lỗi khi điền form!', 'error');
        }
    }

    // Hàm tạo dữ liệu ngẫu nhiên
    generateRandomData(fieldName, fieldType) {
        const name = fieldName.toLowerCase();

        // Dữ liệu thực tế cho các trường phổ biến (không phải test data)
        const sampleData = {
            // Tên người Việt Nam thực tế
            name: [
                'Nguyễn Thị Lan Anh',
                'Trần Văn Hoàng',
                'Lê Thị Thu Trang',
                'Phạm Đức Minh',
                'Vũ Thị Hương',
                'Bùi Văn Quang',
                'Đặng Thị Mai Linh',
                'Hoàng Văn Tuấn',
            ],
            fullname: [
                'Nguyễn Thị Lan Anh',
                'Trần Văn Hoàng',
                'Lê Thị Thu Trang',
                'Phạm Đức Minh',
                'Vũ Thị Hương',
                'Bùi Văn Quang',
                'Đặng Thị Mai Linh',
                'Hoàng Văn Tuấn',
            ],
            firstname: [
                'Lan Anh',
                'Hoàng',
                'Thu Trang',
                'Đức Minh',
                'Hương',
                'Quang',
                'Mai Linh',
                'Tuấn',
                'Việt Anh',
                'Thanh Hương',
            ],
            lastname: [
                'Nguyễn',
                'Trần',
                'Lê',
                'Phạm',
                'Vũ',
                'Bùi',
                'Đặng',
                'Hoàng',
                'Phan',
                'Võ',
            ],

            // Email thực tế
            email: [
                'lananhnt92@gmail.com',
                'hoangtrvan@outlook.com',
                'thutrang.le@yahoo.com',
                'ducminh.pham@gmail.com',
                'huongvu85@hotmail.com',
                'quangbui.dev@gmail.com',
            ],

            // Số điện thoại Việt Nam thực tế
            phone: [
                '0987123456',
                '0912987654',
                '0903456789',
                '0945678123',
                '0978234567',
                '0934567890',
                '0901234567',
                '0938765432',
                '0965432109',
            ],
            tel: [
                '0987123456',
                '0912987654',
                '0903456789',
                '0945678123',
                '0978234567',
                '0934567890',
            ],
            mobile: [
                '0987123456',
                '0912987654',
                '0903456789',
                '0945678123',
                '0978234567',
                '0934567890',
            ],

            // Địa chỉ thực tế tại Việt Nam
            address: [
                '152 Đường Võ Văn Tần, Quận 3, TP.Hồ Chí Minh',
                '45 Phố Hàng Bạc, Quận Hoàn Kiếm, Hà Nội',
                '78 Đường 2/9, Quận Hải Châu, Đà Nẵng',
                '234 Đường Nguyễn Văn Linh, Quận 7, TP.Hồ Chí Minh',
                '67 Đường Kim Mã, Quận Ba Đình, Hà Nội',
                '123 Đường Lê Duẩn, Quận Thanh Khê, Đà Nẵng',
            ],
            street: [
                '152 Đường Võ Văn Tần',
                '45 Phố Hàng Bạc',
                '78 Đường 2/9',
                '234 Đường Nguyễn Văn Linh',
                '67 Đường Kim Mã',
            ],
            city: [
                'TP.Hồ Chí Minh',
                'Hà Nội',
                'Đà Nẵng',
                'Cần Thơ',
                'Hải Phòng',
                'Nha Trang',
                'Huế',
                'Vũng Tàu',
            ],

            // Công ty thực tế tại Việt Nam
            company: [
                'Công ty TNHH Samsung Electronics Việt Nam',
                'Tập đoàn FPT',
                'Ngân hàng TMCP Á Châu (ACB)',
                'Công ty CP Đầu tư Thế giới Di động',
                'Vingroup Joint Stock Company',
                'Công ty TNHH Intel Products Việt Nam',
                'Vietcombank',
                'Saigon Co.op',
            ],
            organization: [
                'Tập đoàn FPT',
                'Vingroup',
                'Vietcombank',
                'The Gioi Di Dong',
                'Samsung Vietnam',
                'Intel Vietnam',
            ],

            // Chức vụ thực tế
            job: [
                'Kỹ sư phần mềm',
                'Chuyên viên marketing',
                'Kế toán trưởng',
                'Nhân viên kinh doanh',
                'Quản lý dự án',
                'Chuyên viên nhân sự',
                'Thiết kế đồ họa',
                'Phân tích kinh doanh',
                'Quản lý sản phẩm',
            ],
            position: [
                'Senior Developer',
                'Marketing Manager',
                'Account Executive',
                'HR Specialist',
                'Project Coordinator',
                'Sales Representative',
            ],
            title: [
                'Kỹ sư',
                'Chuyên viên',
                'Quản lý',
                'Giám đốc',
                'Trưởng phòng',
                'Nhân viên',
                'Chuyên gia',
            ],

            // Mô tả thực tế
            description: [
                'Tôi có 5 năm kinh nghiệm trong lĩnh vực công nghệ thông tin và mong muốn phát triển sự nghiệp tại công ty.',
                'Với background về marketing digital, tôi có thể đóng góp hiệu quả cho team của công ty.',
                'Tôi quan tâm đến sản phẩm này và muốn tìm hiểu thêm về các tính năng và giá cả.',
            ],
            message: [
                'Xin chào, tôi muốn tìm hiểu về dịch vụ của công ty.',
                'Tôi quan tâm đến vị trí tuyển dụng này và muốn ứng tuyển.',
                'Vui lòng liên hệ với tôi để trao đổi thêm thông tin chi tiết.',
            ],
            comment: [
                'Sản phẩm rất tốt, chất lượng vượt mong đợi.',
                'Dịch vụ khách hàng chuyên nghiệp và nhiệt tình.',
                'Giao hàng nhanh, đóng gói cẩn thận.',
            ],
            note: [
                'Vui lòng giao hàng vào buổi chiều sau 2h.',
                'Liên hệ trước khi giao để xác nhận thời gian.',
                'Ưu tiên thanh toán bằng chuyển khoản.',
            ],

            // Tìm kiếm thực tế
            search: [
                'laptop dell gaming',
                'khóa học lập trình python',
                'nhà cho thuê quận 7',
                'việc làm marketing hcm',
            ],
            query: [
                'cách học tiếng anh hiệu quả',
                'kinh nghiệm du lịch đà lạt',
                'mua điện thoại iphone ở đâu uy tín',
            ],

            // URL thực tế
            url: [
                'https://fpt.com.vn',
                'https://vingroup.net',
                'https://thegioididong.com',
                'https://shopee.vn',
            ],
            website: [
                'https://fpt.com.vn',
                'https://vingroup.net',
                'https://vietcombank.com.vn',
                'https://acb.com.vn',
            ],

            // Ngày tháng hợp lý
            date: [
                '1985-03-15',
                '1990-07-22',
                '1988-12-05',
                '1992-05-18',
                '1987-09-30',
                '1995-01-12',
                '1989-11-08',
                '1991-04-25',
            ],
            birthday: [
                '1985-03-15',
                '1990-07-22',
                '1988-12-05',
                '1992-05-18',
                '1987-09-30',
                '1995-01-12',
                '1989-11-08',
                '1991-04-25',
            ],
            birthdate: [
                '1985-03-15',
                '1990-07-22',
                '1988-12-05',
                '1992-05-18',
                '1987-09-30',
                '1995-01-12',
                '1989-11-08',
                '1991-04-25',
            ],
        };

        // Tìm kiếm dữ liệu mẫu phù hợp
        for (const [key, values] of Object.entries(sampleData)) {
            if (name.includes(key) || key.includes(name)) {
                return values[Math.floor(Math.random() * values.length)];
            }
        }

        // Nếu không tìm thấy dữ liệu mẫu, tạo dữ liệu thực tế dựa trên loại field
        switch (fieldType) {
            case 'email':
                const firstNames = [
                    'duc',
                    'minh',
                    'hoan',
                    'linh',
                    'thanh',
                    'nam',
                    'anh',
                    'tuan',
                ];
                const lastNames = [
                    'nguyen',
                    'tran',
                    'le',
                    'pham',
                    'vu',
                    'hoang',
                ];
                const domains = [
                    'gmail.com',
                    'yahoo.com',
                    'outlook.com',
                    'hotmail.com',
                ];
                const randomFirst =
                    firstNames[Math.floor(Math.random() * firstNames.length)];
                const randomLast =
                    lastNames[Math.floor(Math.random() * lastNames.length)];
                const randomDomain =
                    domains[Math.floor(Math.random() * domains.length)];
                const randomYear = 85 + Math.floor(Math.random() * 15); // 1985-1999
                return `${randomFirst}${randomLast}${randomYear}@${randomDomain}`;
            case 'tel':
            case 'phone':
                // Tạo số điện thoại Việt Nam thực tế
                const prefixes = [
                    '098',
                    '097',
                    '096',
                    '094',
                    '091',
                    '088',
                    '086',
                    '084',
                    '083',
                    '082',
                ];
                const randomPrefix =
                    prefixes[Math.floor(Math.random() * prefixes.length)];
                const randomSuffix = Math.floor(
                    1000000 + Math.random() * 9000000,
                );
                return `0${randomPrefix.slice(1)}${randomSuffix}`;
            case 'url':
                const websites = [
                    'fpt.com.vn',
                    'vingroup.net',
                    'vietcombank.com.vn',
                    'acb.com.vn',
                    'techcombank.com',
                ];
                return `https://${
                    websites[Math.floor(Math.random() * websites.length)]
                }`;
            case 'date':
                const year = 1985 + Math.floor(Math.random() * 25); // 1985-2009
                const month = 1 + Math.floor(Math.random() * 12);
                const day = 1 + Math.floor(Math.random() * 28);
                return `${year}-${month.toString().padStart(2, '0')}-${day
                    .toString()
                    .padStart(2, '0')}`;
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
                    return (1980 + Math.floor(Math.random() * 44)).toString(); // 1980-2024
                if (name.includes('month'))
                    return (1 + Math.floor(Math.random() * 12)).toString();
                if (name.includes('day'))
                    return (1 + Math.floor(Math.random() * 31)).toString();
                return (1 + Math.floor(Math.random() * 100)).toString(); // Số từ 1-100 mặc định
            case 'textarea':
                const textareaContent = [
                    'Tôi có nhiều năm kinh nghiệm trong lĩnh vực này và mong muốn được đóng góp vào sự phát triển của công ty.',
                    'Với kỹ năng chuyên môn và tinh thần làm việc tích cực, tôi tin rằng mình có thể hoàn thành tốt công việc được giao.',
                    'Tôi quan tâm đến cơ hội này và hy vọng được trao đổi thêm với quý công ty về vị trí tuyển dụng.',
                ];
                return textareaContent[
                    Math.floor(Math.random() * textareaContent.length)
                ];
            default:
                // Tạo dữ liệu có ý nghĩa thay vì "Dữ liệu mẫu"
                if (name.includes('password')) return 'MatKhau123@';
                if (name.includes('username'))
                    return 'user' + (1000 + Math.floor(Math.random() * 9000));
                if (name.includes('age'))
                    return (18 + Math.floor(Math.random() * 47)).toString(); // 18-65
                if (name.includes('salary'))
                    return 15 + Math.floor(Math.random() * 85) + '000000'; // 15-100 triệu
                if (name.includes('quantity') || name.includes('amount'))
                    return (1 + Math.floor(Math.random() * 99)).toString(); // 1-100
                if (name.includes('price') || name.includes('cost'))
                    return (
                        10000 + Math.floor(Math.random() * 990000)
                    ).toString(); // 10,000-1,000,000
                return `Thông tin ${fieldName}`;
        }
    }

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

    // Hàm tiện ích để tìm kiếm field theo tên
    findFieldByName(fieldName) {
        const allFields = document.querySelectorAll('input, textarea, select');
        for (const field of allFields) {
            if (field.name === fieldName || field.id === fieldName) {
                return field;
            }
        }
        return null;
    }

    // Hàm điền tên của input vào chính input đó
    fillFormWithNames() {
        try {
            console.log('🔍 Bắt đầu điền tên input vào form...');
            console.log('='.repeat(50));

            const forms = document.querySelectorAll('form');

            if (forms.length === 0) {
                console.log('❌ Không tìm thấy form nào trên trang này!');
                return;
            }

            let totalFilled = 0;

            forms.forEach((form, formIndex) => {
                console.log(`📝 FORM ${formIndex + 1}:`);

                // Điền các trường input
                const inputs = form.querySelectorAll(
                    'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="search"], input[type="number"], .ant-input-number-input',
                );
                inputs.forEach((input, index) => {
                    const fieldName =
                        input.name || input.id || `input_${index + 1}`;
                    const oldValue = input.value;

                    // Điền tên field vào input
                    input.value = fieldName;

                    // Trigger change event để các script khác biết giá trị đã thay đổi
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));

                    console.log(
                        `   📥 INPUT ${
                            index + 1
                        }: "${fieldName}" → "${fieldName}"`,
                    );
                    totalFilled++;
                });

                // Điền các trường textarea
                const textareas = form.querySelectorAll('textarea');
                textareas.forEach((textarea, index) => {
                    const fieldName =
                        textarea.name || textarea.id || `textarea_${index + 1}`;
                    const oldValue = textarea.value;

                    // Điền tên field vào textarea
                    textarea.value = fieldName;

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
                        }: "${fieldName}" → "${fieldName}"`,
                    );
                    totalFilled++;
                });

                // Điền các trường select (chọn option đầu tiên nếu có)
                const selects = form.querySelectorAll('select');
                selects.forEach((select, index) => {
                    const fieldName =
                        select.name || select.id || `select_${index + 1}`;
                    const oldValue = select.value;

                    if (select.options.length > 0) {
                        // Chọn option đầu tiên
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
                `✅ Hoàn thành điền form! Đã điền ${totalFilled} trường.`,
            );
            console.log('💡 Mở Console (F12) để xem chi tiết');

            // Hiển thị thông báo thành công
            this.showNotification(
                `Đã điền ${totalFilled} trường form!`,
                'success',
            );
        } catch (error) {
            console.error('❌ Lỗi khi điền form:', error);
            this.showNotification('Có lỗi khi điền form!', 'error');
        }
    }

    // Hàm điền form bằng AI Gemini
    async fillFormWithAI(apiKey) {
        try {
            console.log('🤖 Bắt đầu điền form bằng AI Gemini...');
            console.log('='.repeat(50));

            const forms = document.querySelectorAll('form');

            if (forms.length === 0) {
                console.log('❌ Không tìm thấy form nào trên trang này!');
                this.showNotification('Không có form để điền!', 'error');
                return;
            }

            // Quét form để lấy thông tin các trường
            const formData = this.scanFormForAI();

            if (formData.length === 0) {
                console.log('❌ Không có trường nào để điền!');
                this.showNotification('Không có trường nào để điền!', 'error');
                return;
            }

            console.log('📋 Dữ liệu form để gửi cho AI:', formData);

            // Gọi Gemini API để tạo dữ liệu
            const aiData = await this.generateDataWithGemini(formData, apiKey);

            if (!aiData || aiData.length === 0) {
                console.log('❌ Không thể tạo dữ liệu từ AI!');
                this.showNotification('Không thể tạo dữ liệu từ AI!', 'error');
                return;
            }

            // Điền dữ liệu AI vào form
            let totalFilled = 0;
            forms.forEach((form, formIndex) => {
                console.log(`📝 FORM ${formIndex + 1}:`);

                aiData.forEach((fieldData, index) => {
                    const field = form.querySelector(
                        `[name="${fieldData.name}"], [id="${fieldData.name}"]`,
                    );
                    if (field && fieldData.value) {
                        const oldValue = field.value;
                        field.value = fieldData.value;

                        // Trigger change event
                        field.dispatchEvent(
                            new Event('input', { bubbles: true }),
                        );
                        field.dispatchEvent(
                            new Event('change', { bubbles: true }),
                        );

                        console.log(
                            `   🤖 ${fieldData.name}: "${oldValue}" → "${fieldData.value}"`,
                        );
                        totalFilled++;
                    }
                });
            });

            console.log(
                `✅ Hoàn thành điền form bằng AI! Đã điền ${totalFilled} trường.`,
            );
            this.showNotification(
                `Đã điền ${totalFilled} trường form bằng AI!`,
                'success',
            );
        } catch (error) {
            console.error('❌ Lỗi khi điền form bằng AI:', error);
            this.showNotification('Có lỗi khi điền form bằng AI!', 'error');
        }
    }

    // Quét form để lấy thông tin cho AI
    scanFormForAI() {
        const formData = [];
        const forms = document.querySelectorAll('form');

        forms.forEach((form) => {
            // Quét input fields
            const inputs = form.querySelectorAll(
                'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="search"], input[type="number"], .ant-input-number-input',
            );
            inputs.forEach((input) => {
                const name =
                    input.name || input.id || `input_${formData.length + 1}`;
                const type = input.type || 'text';
                const placeholder = input.placeholder || '';

                formData.push({
                    name: name,
                    type: type,
                    placeholder: placeholder,
                    required: input.required || false,
                });
            });

            // Quét textarea fields
            const textareas = form.querySelectorAll('textarea');
            textareas.forEach((textarea) => {
                const name =
                    textarea.name ||
                    textarea.id ||
                    `textarea_${formData.length + 1}`;
                const placeholder = textarea.placeholder || '';

                formData.push({
                    name: name,
                    type: 'textarea',
                    placeholder: placeholder,
                    required: textarea.required || false,
                });
            });
        });

        return formData;
    }

    // Gọi Gemini API để tạo dữ liệu
    async generateDataWithGemini(formFields, apiKey) {
        try {
            console.log('🤖 Đang gọi Gemini API...');

            // Tạo prompt cho AI
            const prompt = this.createPromptForAI(formFields);
            console.log('📝 Prompt cho AI:', prompt);

            // Gọi Gemini API
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        contents: [
                            {
                                parts: [
                                    {
                                        text: prompt,
                                    },
                                ],
                            },
                        ],
                    }),
                    headers: {
                        'X-goog-api-key': apiKey,
                    },
                },
            );

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}: ${response.statusText}`,
                );
            }

            const data = await response.json();
            console.log('🤖 Response từ Gemini:', data);

            // Parse response và tạo dữ liệu
            if (
                data.candidates &&
                data.candidates[0] &&
                data.candidates[0].content
            ) {
                const aiText = data.candidates[0].content.parts[0].text;
                return this.parseAIResponse(aiText, formFields);
            } else {
                throw new Error('Không thể parse response từ AI');
            }
        } catch (error) {
            console.error('❌ Lỗi khi gọi Gemini API:', error);
            throw error;
        }
    }

    // Tạo prompt cho AI
    createPromptForAI(formFields) {
        let prompt = `Bạn là một chuyên gia tạo dữ liệu thực tế cho form. 
    Nhiệm vụ của bạn là TẠO ĐẦY ĐỦ thông tin hợp lý cho TẤT CẢ các trường form sau, như thể đây là một người thật đang điền form.\n\n`;

        // Phân tích context từ tên các trường
        const fieldNames = formFields.map((f) => f.name.toLowerCase());
        let context = 'tại Việt Nam'; // Default context

        if (
            fieldNames.some(
                (name) =>
                    name.includes('company') ||
                    name.includes('business') ||
                    name.includes('organization'),
            )
        ) {
            context = 'làm việc tại một doanh nghiệp Việt Nam';
        } else if (
            fieldNames.some(
                (name) =>
                    name.includes('student') ||
                    name.includes('university') ||
                    name.includes('school'),
            )
        ) {
            context = 'là sinh viên Việt Nam';
        }

        prompt += `Ngữ cảnh: Thông tin của một người ${context}, dữ liệu phải trông thật và có thể kiểm chứng.\n\n`;
        prompt += `Danh sách các trường cần điền (điền tất cả, không được bỏ sót):\n`;

        formFields.forEach((field) => {
            prompt += `- ${field.name} (${field.type})`;
            if (field.placeholder) prompt += ` - Gợi ý: "${field.placeholder}"`;
            if (field.required) prompt += ` [Bắt buộc]`;
            prompt += `\n`;
        });

        prompt += `\nYêu cầu bắt buộc:
    1. Tất cả trường đều phải có giá trị, kể cả trường không bắt buộc.
    2. Tên, địa chỉ, thông tin cá nhân phải giống thật, sử dụng thông tin Việt Nam.
    3. Nếu là email → dùng định dạng hợp lệ, domain phổ biến (gmail.com, yahoo.com, outlook.com).
    4. Nếu là số điện thoại → dùng số Việt Nam đúng định dạng (VD: 0987654321).
    5. Nếu là ngày tháng → hợp lệ, logic với ngữ cảnh (VD: ngày sinh → tuổi 18-65).
    6. Nếu là địa chỉ → ghi cụ thể số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố.
    7. Nếu là nghề nghiệp hoặc mô tả → phù hợp với độ tuổi và ngữ cảnh.
    8. Các thông tin phải nhất quán (VD: sinh viên thì email có thể chứa tên trường, nghề nghiệp là "Sinh viên").
    9. Nếu type là "number" → tạo số hợp lý, không tạo số ngẫu nhiên vô nghĩa.
    10. Nếu có placeholder → dữ liệu phải phù hợp với gợi ý này.
    
    Chỉ trả về JSON array, mỗi phần tử dạng:
    [{"name": "tên_trường", "value": "giá_trị_thực_tế"}]
    Không kèm giải thích hoặc text khác.`;

        return prompt;
    }

    // Parse response từ AI
    parseAIResponse(aiText, formFields) {
        try {
            // Tìm JSON trong response
            const jsonMatch = aiText.match(/\[.*\]/s);
            if (jsonMatch) {
                const jsonData = JSON.parse(jsonMatch[0]);
                return jsonData;
            } else {
                // Fallback: tạo dữ liệu mẫu
                console.log(
                    '⚠️ Không thể parse JSON từ AI, sử dụng dữ liệu mẫu',
                );
                return this.createFallbackData(formFields);
            }
        } catch (error) {
            console.error('❌ Lỗi khi parse AI response:', error);
            return this.createFallbackData(formFields);
        }
    }

    // Tạo dữ liệu fallback nếu AI không hoạt động
    createFallbackData(formFields) {
        // Tạo một profile nhất quán cho người dùng
        const profiles = [
            {
                fullName: 'Nguyễn Văn Minh',
                firstName: 'Minh',
                lastName: 'Nguyễn',
                email: 'minhnguyen1985@gmail.com',
                phone: '0987654321',
                address: '123 Đường Lê Lợi, Quận 1, TP.Hồ Chí Minh',
                city: 'TP.Hồ Chí Minh',
                company: 'Công ty TNHH Công nghệ Việt',
                job: 'Kỹ sư phần mềm',
                age: '28',
            },
            {
                fullName: 'Trần Thị Hương',
                firstName: 'Hương',
                lastName: 'Trần',
                email: 'huongtran92@outlook.com',
                phone: '0912345678',
                address: '456 Đường Nguyễn Trãi, Quận Thanh Xuân, Hà Nội',
                city: 'Hà Nội',
                company: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam',
                job: 'Chuyên viên tín dụng',
                age: '31',
            },
            {
                fullName: 'Lê Hoàng Nam',
                firstName: 'Nam',
                lastName: 'Lê',
                email: 'namle.dev@yahoo.com',
                phone: '0901234567',
                address: '789 Đường Hùng Vương, Quận Hải Châu, Đà Nẵng',
                city: 'Đà Nẵng',
                company: 'Tập đoàn FPT',
                job: 'Nhà phát triển web',
                age: '26',
            },
        ];

        // Chọn ngẫu nhiên một profile
        const selectedProfile =
            profiles[Math.floor(Math.random() * profiles.length)];

        return formFields.map((field) => {
            const fieldName = field.name.toLowerCase();

            // Mapping thông minh dựa trên tên field
            if (
                fieldName.includes('name') &&
                !fieldName.includes('last') &&
                !fieldName.includes('first')
            ) {
                return { name: field.name, value: selectedProfile.fullName };
            } else if (
                fieldName.includes('firstname') ||
                fieldName.includes('first')
            ) {
                return { name: field.name, value: selectedProfile.firstName };
            } else if (
                fieldName.includes('lastname') ||
                fieldName.includes('last')
            ) {
                return { name: field.name, value: selectedProfile.lastName };
            } else if (fieldName.includes('email')) {
                return { name: field.name, value: selectedProfile.email };
            } else if (
                fieldName.includes('phone') ||
                fieldName.includes('tel') ||
                fieldName.includes('mobile')
            ) {
                return { name: field.name, value: selectedProfile.phone };
            } else if (fieldName.includes('address')) {
                return { name: field.name, value: selectedProfile.address };
            } else if (fieldName.includes('city')) {
                return { name: field.name, value: selectedProfile.city };
            } else if (
                fieldName.includes('company') ||
                fieldName.includes('organization')
            ) {
                return { name: field.name, value: selectedProfile.company };
            } else if (
                fieldName.includes('job') ||
                fieldName.includes('position') ||
                fieldName.includes('title')
            ) {
                return { name: field.name, value: selectedProfile.job };
            } else if (fieldName.includes('age')) {
                return { name: field.name, value: selectedProfile.age };
            } else {
                // Fallback tới phương thức cũ cho các trường không nhận dạng được
                return {
                    name: field.name,
                    value: this.generateRandomData(field.name, field.type),
                };
            }
        });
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
console.log('🎯 Bắt đầu khởi tạo FormScanner...');
try {
    new FormScanner();
    console.log('✅ FormScanner đã được khởi tạo thành công!');
} catch (error) {
    console.error('❌ Lỗi khi khởi tạo FormScanner:', error);
}
