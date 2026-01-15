// Content script để quét form và lấy thông tin các trường
class FormScanner {
    constructor() {
        this.init();
    }

    init() {
        // Lắng nghe message từ popup
        chrome.runtime.onMessage.addListener(
            (request, sender, sendResponse) => {
                if (request.action === 'scanForm') {
                    this.scanForm();
                    sendResponse({ success: true });
                } else if (request.action === 'fillForm') {
                    this.fillFormWithRandomData();
                    sendResponse({ success: true });
                } else if (request.action === 'fillWithAI') {
                    this.fillFormWithAI(
                        request.provider,
                        request.model,
                        request.apiKey,
                    );
                    sendResponse({ success: true });
                } else if (request.action === 'ping') {
                    sendResponse({
                        success: true,
                        message: 'Pong from content script!',
                    });
                } else {
                    sendResponse({
                        success: false,
                        error: 'Action không được hỗ trợ',
                    });
                }

                return true; // Giữ connection để async response
            },
        );
    }

    // Phát hiện và điền nội dung cho TinyMCE (nếu textarea được TinyMCE thay thế)
    setFieldValueSmart(field, value) {
        try {
            if (!field) return;

            // Nếu là textarea và có TinyMCE wrap
            if (field.tagName === 'TEXTAREA') {
                if (this.setTinyMCEContent(field, value)) {
                    return;
                }
            }

            // Mặc định: set trực tiếp và phát sự kiện
            field.value = value;
            field.dispatchEvent(new Event('input', { bubbles: true }));
            field.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (e) {
            try {
                field.value = value;
                field.dispatchEvent(new Event('input', { bubbles: true }));
                field.dispatchEvent(new Event('change', { bubbles: true }));
            } catch (_) {}
        }
    }

    // Cố gắng set nội dung vào iframe của TinyMCE (v4/v5+)
    setTinyMCEContent(textareaEl, html) {
        try {
            if (!textareaEl || textareaEl.tagName !== 'TEXTAREA') return false;

            // 1) Thử theo id legacy: <iframe id="<id>_ifr">
            const id = textareaEl.id || '';
            let iframe = null;
            if (id) {
                iframe = document.getElementById(`${id}_ifr`);
            }

            // 2) Thử tìm theo khối bao TinyMCE (tox- hoặc mce-)
            if (!iframe) {
                const container =
                    textareaEl.closest('.tox-tinymce, .mce-tinymce') ||
                    textareaEl.parentElement?.querySelector?.(
                        '.tox-tinymce, .mce-tinymce',
                    );
                if (container) {
                    iframe = container.querySelector('iframe');
                }
            }

            // 3) Fallback: tìm iframe rich text gần nhất
            if (!iframe) {
                iframe =
                    textareaEl.parentElement?.querySelector?.(
                        'iframe[title*="Rich Text"], .tox-edit-area iframe',
                    ) || document.querySelector('.tox-edit-area iframe');
            }

            if (!iframe || !iframe.contentDocument) return false;

            const doc = iframe.contentDocument;
            const body = doc.body;
            if (!body) return false;

            // Focus rồi set nội dung HTML
            body.focus();
            body.innerHTML = html || '';

            // Kích hoạt các sự kiện để framework bắt được thay đổi
            body.dispatchEvent(new InputEvent('input', { bubbles: true }));
            body.dispatchEvent(new Event('change', { bubbles: true }));
            body.dispatchEvent(
                new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
            );
            body.dispatchEvent(
                new KeyboardEvent('keyup', { key: ' ', bubbles: true }),
            );

            // Đồng bộ về textarea ẩn (TinyMCE thường sync ngược, nhưng ta chủ động cập nhật)
            textareaEl.value = html || '';
            textareaEl.dispatchEvent(new Event('input', { bubbles: true }));
            textareaEl.dispatchEvent(new Event('change', { bubbles: true }));

            return true;
        } catch (e) {
            return false;
        }
    }

    // Hàm điền dữ liệu ngẫu nhiên vào form
    fillFormWithRandomData() {
        try {
            const forms = document.querySelectorAll('form');

            if (forms.length === 0) {
                this.showNotification(
                    'Không có dữ liệu để điền form!',
                    'error',
                );
                return;
            }

            let totalFilled = 0;

            forms.forEach((form, formIndex) => {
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

                    // Điền dữ liệu ngẫu nhiên (hỗ trợ TinyMCE nếu có)
                    this.setFieldValueSmart(textarea, randomData);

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
                    } else if (select.options.length === 1) {
                        // Chọn option duy nhất
                        select.selectedIndex = 0;
                        select.dispatchEvent(
                            new Event('change', { bubbles: true }),
                        );
                    }
                    totalFilled++;
                });
            });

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
            const forms = document.querySelectorAll('form');

            if (forms.length === 0) {
                return;
            }
        } catch (error) {
            console.error('❌ Lỗi khi quét form:', error);
        }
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
            const forms = document.querySelectorAll('form');

            if (forms.length === 0) {
                return;
            }

            let totalFilled = 0;

            forms.forEach((form) => {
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

                    totalFilled++;
                });

                // Điền các trường textarea
                const textareas = form.querySelectorAll('textarea');
                textareas.forEach((textarea, index) => {
                    const fieldName =
                        textarea.name || textarea.id || `textarea_${index + 1}`;
                    const oldValue = textarea.value;

                    // Điền tên field (hỗ trợ TinyMCE nếu có)
                    this.setFieldValueSmart(textarea, fieldName);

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
                    }
                    totalFilled++;
                });
            });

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

    // Hàm điền form bằng AI (Gemini hoặc OpenRouter)
    async fillFormWithAI(provider, model, apiKey) {
        try {
            const forms = document.querySelectorAll('form');

            if (forms.length === 0) {
                this.showNotification('Không có form để điền!', 'error');
                return;
            }

            // Quét form để lấy thông tin các trường
            const formData = await this.scanFormForAI();

            if (formData.length === 0) {
                this.showNotification('Không có trường nào để điền!', 'error');
                return;
            }

            // Gọi AI API để tạo dữ liệu
            const aiData = await this.generateDataWithAI(
                formData,
                provider,
                model,
                apiKey,
            );

            if (!aiData || aiData.length === 0) {
                this.showNotification('Không thể tạo dữ liệu từ AI!', 'error');
                return;
            }

            // Điền dữ liệu AI vào form
            let totalFilled = 0;
            for (const form of forms) {
                for (const fieldData of aiData) {
                    const field = form.querySelector(
                        `[name="${fieldData.name}"], [id="${fieldData.name}"]`,
                    );
                    if (!field || !fieldData.value) continue;

                    // Chỉ áp dụng đặc biệt cho Ant Select
                    const isAntSelect =
                        field.parentElement &&
                        field.parentElement.classList &&
                        field.parentElement.classList.contains(
                            'ant-select-selection-search',
                        );

                    if (isAntSelect) {
                        const ok = await this.selectAntOptionByAria(
                            field,
                            fieldData.value,
                        );
                        if (ok) totalFilled++;
                        continue;
                    }

                    // Mặc định: có hỗ trợ TinyMCE nếu là textarea
                    this.setFieldValueSmart(field, fieldData.value);
                    totalFilled++;
                }
            }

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
    async scanFormForAI() {
        const formData = [];
        const forms = document.querySelectorAll('form');

        forms.forEach(async (form) => {
            // Quét input fields
            const inputs = form.querySelectorAll(
                'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="search"], input[type="number"], .ant-input-number-input',
            );
            inputs.forEach(async (input) => {
                // Chỉ áp dụng cho Ant Select: parent trực tiếp là ant-select-selection-search
                const isAntSelectSearchParent =
                    input.parentElement &&
                    input.parentElement.classList &&
                    input.parentElement.classList.contains(
                        'ant-select-selection-search',
                    );

                const name =
                    input.name || input.id || `input_${formData.length + 1}`;
                const type = input.type || 'text';
                const placeholder = input.placeholder || '';

                if (isAntSelectSearchParent) {
                    // 1) Mở dropdown chắc chắn
                    try {
                        const selector = input
                            .closest('.ant-select')
                            ?.querySelector?.('.ant-select-selector');
                        if (selector) selector.click();
                        else input.click();
                        input.focus();
                        input.dispatchEvent(
                            new KeyboardEvent('keydown', {
                                key: 'ArrowDown',
                                bubbles: true,
                            }),
                        );
                    } catch (e) {}

                    // Chờ dropdown mount vào DOM
                    await new Promise((resolve) => setTimeout(resolve, 200));

                    // 2) Lấy element list theo aria-controls hoặc theo dropdown đang hiển thị
                    const inputId = input.id || null;
                    let options = [];
                    const ariaControls = input.getAttribute('aria-controls');
                    let listEl =
                        (ariaControls &&
                            document.getElementById(ariaControls)) ||
                        (inputId && document.getElementById(`${inputId}_list`));
                    if (!listEl) {
                        listEl = document.querySelector(
                            '.ant-select-dropdown:not(.ant-select-dropdown-hidden)',
                        );
                    }

                    // 3) Lấy children và đọc aria-label/text
                    if (listEl) {
                        const candidates = listEl.querySelectorAll(
                            '[role="option"], [aria-label]',
                        );
                        const nodes = candidates.length
                            ? Array.from(candidates)
                            : Array.from(listEl.children);
                        options = nodes
                            .map((el) => {
                                const label =
                                    el.getAttribute('aria-label') || '';
                                const contentEl =
                                    el.querySelector?.(
                                        '.ant-select-item-option-content',
                                    ) || el.firstElementChild;
                                const value = (
                                    contentEl?.textContent ||
                                    el.textContent ||
                                    ''
                                ).trim();
                                return { value, label };
                            })
                            .filter((o) => !!(o.value || o.label));
                    }

                    // 1.x) Đóng dropdown sau khi đã thu thập options
                    try {
                        const selector = input
                            .closest('.ant-select')
                            ?.querySelector?.('.ant-select-selector');
                        if (selector) selector.click();
                        else input.click();
                        // Fallback: ESC, blur, outside click
                        document.dispatchEvent(
                            new KeyboardEvent('keydown', {
                                key: 'Escape',
                                bubbles: true,
                            }),
                        );
                        document.dispatchEvent(
                            new KeyboardEvent('keyup', {
                                key: 'Escape',
                                bubbles: true,
                            }),
                        );
                        if (
                            document.activeElement &&
                            document.activeElement instanceof HTMLElement
                        ) {
                            document.activeElement.blur();
                        }
                        input.blur && input.blur();
                        document.body &&
                            document.body.dispatchEvent &&
                            document.body.dispatchEvent(
                                new MouseEvent('mousedown', {
                                    bubbles: true,
                                    clientX: 0,
                                    clientY: 0,
                                }),
                            );
                        document.body &&
                            document.body.dispatchEvent &&
                            document.body.dispatchEvent(
                                new MouseEvent('mouseup', {
                                    bubbles: true,
                                    clientX: 0,
                                    clientY: 0,
                                }),
                            );
                        document.body &&
                            document.body.dispatchEvent &&
                            document.body.dispatchEvent(
                                new MouseEvent('click', {
                                    bubbles: true,
                                    clientX: 0,
                                    clientY: 0,
                                }),
                            );
                    } catch (e) {}

                    // 4) Đưa options vào dữ liệu AI
                    formData.push({
                        name: name,
                        type: 'ant-select',
                        placeholder: placeholder,
                        required: input.required || false,
                        options: options,
                    });
                } else {
                    formData.push({
                        name: name,
                        type: type,
                        placeholder: placeholder,
                        required: input.required || false,
                    });
                }
            });

            await new Promise((resolve) => setTimeout(resolve, 300));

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

        await new Promise((resolve) => setTimeout(resolve, 300));

        return formData;
    }

    // Gọi AI API (Gemini hoặc OpenRouter) để tạo dữ liệu
    async generateDataWithAI(formFields, provider, model, apiKey) {
        try {
            // Tạo prompt cho AI
            const prompt = this.createPromptForAI(formFields);
            let aiText = '';

            if (provider === 'gemini') {
                // Sử dụng model được chọn hoặc default
                // Gemini API models thường có dạng "gemini-2.0-flash" hoặc "models/gemini-2.0-flash"
                // Nếu model không có prefix "models/", thêm vào nếu cần thiết, nhưng endpoint v1beta/models/{model}:generateContent
                // Tuy nhiên, logic cũ dùng hardcode `gemini-2.0-flash:generateContent`
                // Hãy cố gắng dùng model được truyền vào.
                // Nếu model chứa "models/", ta dùng nó. Nếu không, ta giả định nó là tên model.

                // Xử lý tên model cho Gemini API
                // API endpoint: https://generativelanguage.googleapis.com/v1beta/models/{MODEL_NAME}:generateContent
                let modelName = model || 'gemini-2.0-flash';
                if (modelName.startsWith('models/')) {
                    modelName = modelName.replace('models/', '');
                }

                const response = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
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
                    },
                );

                if (!response.ok) {
                    throw new Error(
                        `Gemini API Error ${response.status}: ${response.statusText}`,
                    );
                }

                const data = await response.json();
                if (
                    data.candidates &&
                    data.candidates[0] &&
                    data.candidates[0].content
                ) {
                    aiText = data.candidates[0].content.parts[0].text;
                } else {
                    throw new Error('Không thể parse response từ Gemini AI');
                }
            } else if (provider === 'openrouter') {
                const response = await fetch(
                    'https://openrouter.ai/api/v1/chat/completions',
                    {
                        method: 'POST',
                        headers: {
                            Authorization: `Bearer ${apiKey}`,
                            'Content-Type': 'application/json',
                            // 'HTTP-Referer': 'https://github.com/thaoanhhaa1/fill-form-extension', // Optional
                            // 'X-Title': 'Fill Form Extension', // Optional
                        },
                        body: JSON.stringify({
                            model: model || 'google/gemini-2.0-flash-001', // Default callback
                            messages: [
                                {
                                    role: 'user',
                                    content: prompt,
                                },
                            ],
                        }),
                    },
                );

                if (!response.ok) {
                    throw new Error(
                        `OpenRouter API Error ${response.status}: ${response.statusText}`,
                    );
                }

                const data = await response.json();
                if (
                    data.choices &&
                    data.choices[0] &&
                    data.choices[0].message
                ) {
                    aiText = data.choices[0].message.content;
                } else {
                    throw new Error(
                        'Không thể parse response từ OpenRouter AI',
                    );
                }
            } else {
                throw new Error(`Provider không được hỗ trợ: ${provider}`);
            }

            return this.parseAIResponse(aiText, formFields);
        } catch (error) {
            console.error(`❌ Lỗi khi gọi ${provider} API:`, error);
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
            if (
                field.type === 'ant-select' &&
                Array.isArray(field.options) &&
                field.options.length > 0
            ) {
                // In danh sách lựa chọn ở dạng label -> value để AI chọn đúng
                const optionLines = field.options
                    .map((o) => {
                        const label = o && (o.label || o.value);
                        const value = o && o.value;
                        return label && value
                            ? `${label} => ${value}`
                            : label || value || '';
                    })
                    .filter(Boolean)
                    .join('; ');
                if (optionLines) {
                    prompt += ` - Lựa chọn hợp lệ (label => value): ${optionLines}`;
                }
                prompt += ` - Trả về đúng value của lựa chọn (không trả về label)`;
            }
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
    11. Nếu type là "ant-select" → phải chọn một lựa chọn từ danh sách cung cấp và CHỈ TRẢ VỀ GIÁ TRỊ value của lựa chọn đó (không trả về label). 
    \n    Chỉ trả về JSON array, mỗi phần tử dạng:
    [{"name": "tên_trường", "value": "giá_trị_thực_tế"}]
    Không kèm giải thích hoặc text khác.`;

        return prompt;
    }

    // Chỉ áp dụng cho Ant Select: chọn option bằng aria-label
    async selectAntOptionByAria(inputEl, targetValue) {
        if (!inputEl) return false;

        const parentSearch = inputEl.parentElement;
        if (!parentSearch?.classList?.contains('ant-select-selection-search')) {
            return false;
        }

        const normalized = (s) => (s || '').toString().trim().toLowerCase();
        const targetNorm = normalized(targetValue);

        // 1. Mở dropdown với cách robust hơn
        const openDropdown = async () => {
            const selectWrapper = inputEl.closest('.ant-select');
            const selector = selectWrapper?.querySelector(
                '.ant-select-selector',
            );

            // Clear input trước
            inputEl.value = '';

            // Trigger focus events
            inputEl.focus();
            inputEl.dispatchEvent(new FocusEvent('focus', { bubbles: true }));

            // Click vào selector hoặc input
            if (selector) {
                selector.click();
                // Dispatch mousedown/mouseup cho chắc chắn
                selector.dispatchEvent(
                    new MouseEvent('mousedown', { bubbles: true }),
                );
                selector.dispatchEvent(
                    new MouseEvent('mouseup', { bubbles: true }),
                );
            } else {
                inputEl.click();
            }

            // Trigger keyboard event để mở
            inputEl.dispatchEvent(
                new KeyboardEvent('keydown', {
                    key: 'ArrowDown',
                    keyCode: 40,
                    which: 40,
                    bubbles: true,
                    cancelable: true,
                }),
            );

            // Đợi dropdown render
            await new Promise((resolve) => setTimeout(resolve, 100));
        };

        // 2. Tìm dropdown với nhiều selector
        const findOpenDropdown = () => {
            // Thử nhiều cách tìm dropdown
            const selectors = [
                '.ant-select-dropdown:not(.ant-select-dropdown-hidden)',
                '.ant-select-dropdown[style*="opacity: 1"]',
                '.ant-select-dropdown[style*="display: block"]',
                'div[role="listbox"]',
            ];

            for (const selector of selectors) {
                const dropdown = document.querySelector(selector);
                if (dropdown && dropdown.offsetParent !== null) {
                    return dropdown;
                }
            }
            return null;
        };

        // 3. Mở dropdown và retry nếu cần
        let retries = 3;
        let dropdown = null;

        while (retries > 0 && !dropdown) {
            await openDropdown();
            await new Promise((resolve) => setTimeout(resolve, 200));
            dropdown = findOpenDropdown();
            retries--;
        }

        if (!dropdown) {
            console.error('❌ Không thể mở dropdown sau nhiều lần thử');
            return false;
        }

        // 4. Helper functions cải tiến
        const collectOptionNodes = (root) => {
            const selectors = [
                '.ant-select-item-option:not(.ant-select-item-option-disabled)',
                '[role="option"]:not([aria-disabled="true"])',
                '.rc-virtual-list-holder .ant-select-item',
            ];

            let nodes = [];
            for (const selector of selectors) {
                nodes = [
                    ...nodes,
                    ...Array.from(root.querySelectorAll(selector)),
                ];
            }

            // Loại bỏ duplicates
            return [...new Set(nodes)];
        };

        const getNodeMatchScore = (node) => {
            // Lấy tất cả text có thể
            const texts = {
                dataValue: node.getAttribute('data-value'),
                title: node.getAttribute('title'),
                ariaLabel: node.getAttribute('aria-label'),
                visibleText: node.textContent?.trim(),
                contentText: node
                    .querySelector('.ant-select-item-option-content')
                    ?.textContent?.trim(),
            };

            // So sánh exact match trước
            for (const [key, text] of Object.entries(texts)) {
                if (normalized(text) === targetNorm) {
                    return 100;
                }
            }

            // Sau đó là contains
            for (const [key, text] of Object.entries(texts)) {
                if (text && normalized(text).includes(targetNorm)) {
                    return 50;
                }
            }

            return 0;
        };

        // 5. Tìm option - thử filter trước
        inputEl.value = targetValue;
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        inputEl.dispatchEvent(
            new InputEvent('input', {
                bubbles: true,
                cancelable: true,
                inputType: 'insertText',
                data: targetValue,
            }),
        );

        // Đợi filter
        await new Promise((resolve) => setTimeout(resolve, 300));

        // Refresh dropdown reference
        dropdown = findOpenDropdown() || dropdown;

        // Tìm best match
        let nodes = collectOptionNodes(dropdown);

        let best = null;
        let bestScore = 0;

        for (const node of nodes) {
            const score = getNodeMatchScore(node);
            if (score > bestScore) {
                best = node;
                bestScore = score;
            }
        }

        // 6. Click vào option nếu tìm thấy
        if (best && bestScore >= 50) {
            // Scroll into view
            best.scrollIntoView({ block: 'center', behavior: 'instant' });

            // Hover effect
            best.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
            best.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));

            await new Promise((resolve) => setTimeout(resolve, 50));

            // Click sequence đầy đủ
            best.dispatchEvent(
                new MouseEvent('mousedown', {
                    bubbles: true,
                    cancelable: true,
                    view: window,
                    button: 0,
                }),
            );

            best.dispatchEvent(
                new MouseEvent('mouseup', {
                    bubbles: true,
                    cancelable: true,
                    view: window,
                    button: 0,
                }),
            );

            best.click();

            // Hoặc dùng Enter nếu click không work
            const optionId = best.getAttribute('id');
            if (optionId) {
                inputEl.setAttribute('aria-activedescendant', optionId);
            }

            inputEl.dispatchEvent(
                new KeyboardEvent('keydown', {
                    key: 'Enter',
                    keyCode: 13,
                    which: 13,
                    bubbles: true,
                }),
            );

            await new Promise((resolve) => setTimeout(resolve, 100));

            // Trigger change events
            inputEl.dispatchEvent(new Event('change', { bubbles: true }));
            const selectWrapper = inputEl.closest('.ant-select');
            if (selectWrapper) {
                selectWrapper.dispatchEvent(
                    new Event('change', { bubbles: true }),
                );
            }

            return true;
        }

        // 7. Fallback: chọn option đầu tiên nếu có
        if (nodes.length > 0) {
            nodes[0].click();
            await new Promise((resolve) => setTimeout(resolve, 100));
            return true;
        }

        console.error('❌ Không thể select option');
        return false;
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
try {
    new FormScanner();
} catch (error) {
    console.error('❌ Lỗi khi khởi tạo FormScanner:', error);
}
