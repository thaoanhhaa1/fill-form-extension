// Quét form và lấy thông tin các trường
class FormScanner {
    constructor() {
        this.init();
    }

    init() {
        this.scanBtn = document.getElementById('scanFormBtn');
        this.fillBtn = document.getElementById('fillFormBtn');
        this.fillWithAIBtn = document.getElementById('fillWithAIBtn');
        this.statusDiv = document.getElementById('status');
        this.bindEvents();
    }

    bindEvents() {
        this.scanBtn.addEventListener('click', () => this.scanCurrentForm());
        this.fillBtn.addEventListener('click', () => this.fillCurrentForm());
        this.fillWithAIBtn.addEventListener('click', () => this.fillWithAI());
    }

    async scanCurrentForm() {
        try {
            console.log('🔍 Bắt đầu quét form...');
            console.log('📍 Popup script đang chạy...');

            const [tab] = await chrome.tabs.query({
                active: true,
                currentWindow: true,
            });

            console.log('Tab hiện tại:', tab);

            if (!tab) {
                this.showStatus('Không thể truy cập tab hiện tại!', 'error');
                return;
            }

            console.log('Gửi message đến tab:', tab.id);
            console.log('Tab URL:', tab.url);

            // Kiểm tra xem content script có sẵn sàng không
            try {
                const response = await chrome.tabs.sendMessage(tab.id, {
                    action: 'ping',
                    message: 'Hello from popup!',
                });
                console.log('Ping response:', response);
            } catch (pingError) {
                console.log(
                    'Ping failed, content script not ready:',
                    pingError.message,
                );
            }

            // Gửi message đến content script để quét form
            const scanResponse = await chrome.tabs.sendMessage(tab.id, {
                action: 'scanForm',
            });
            console.log('Response từ content script:', scanResponse);

            this.showStatus(
                'Đã gửi yêu cầu quét form! Kiểm tra Console (F12)',
                'success',
            );
        } catch (error) {
            console.error('❌ Lỗi khi quét form:', error);
            this.showStatus(`Lỗi: ${error.message}`, 'error');
        }
    }

    async fillCurrentForm() {
        try {
            console.log('✏️ Bắt đầu điền form...');
            console.log('📍 Popup script đang chạy...');

            const [tab] = await chrome.tabs.query({
                active: true,
                currentWindow: true,
            });

            console.log('Tab hiện tại:', tab);

            if (!tab) {
                this.showStatus('Không thể truy cập tab hiện tại!', 'error');
                return;
            }

            console.log('Gửi message điền form đến tab:', tab.id);
            console.log('Tab URL:', tab.url);

            // Kiểm tra xem content script có sẵn sàng không
            try {
                const pingResponse = await chrome.tabs.sendMessage(tab.id, {
                    action: 'ping',
                    message: 'Hello from popup!',
                });
                console.log('Ping response:', pingResponse);
            } catch (pingError) {
                console.log(
                    'Ping failed, content script not ready:',
                    pingError.message,
                );
                this.showStatus(
                    'Content script chưa sẵn sàng! Hãy reload trang.',
                    'error',
                );
                return;
            }

            // Gửi message đến content script để điền form
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'fillForm',
            });
            console.log('Response từ content script:', response);

            this.showStatus(
                'Đã gửi yêu cầu điền form! Kiểm tra Console (F12)',
                'success',
            );
        } catch (error) {
            console.error('❌ Lỗi khi điền form:', error);
            this.showStatus(`Lỗi: ${error.message}`, 'error');
        }
    }

    async fillWithAI() {
        try {
            // Kiểm tra xem có API key không
            const apiKey = localStorage.getItem('geminiApiKey');
            if (!apiKey) {
                this.showStatus(
                    'Vui lòng cài đặt Gemini API key trong tab Cài đặt!',
                    'error',
                );
                return;
            }

            console.log('🤖 Bắt đầu điền form bằng AI...');
            this.showStatus('Đang sử dụng AI để điền form...', 'info');

            const [tab] = await chrome.tabs.query({
                active: true,
                currentWindow: true,
            });

            if (!tab) {
                this.showStatus('Không thể truy cập tab hiện tại!', 'error');
                return;
            }

            // Kiểm tra xem content script có sẵn sàng không
            try {
                const pingResponse = await chrome.tabs.sendMessage(tab.id, {
                    action: 'ping',
                    message: 'Hello from popup!',
                });
                console.log('Ping response:', pingResponse);
            } catch (pingError) {
                console.log(
                    'Ping failed, content script not ready:',
                    pingError.message,
                );
                this.showStatus(
                    'Content script chưa sẵn sàng! Hãy reload trang.',
                    'error',
                );
                return;
            }

            // Gửi message đến content script để điền form bằng AI
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'fillWithAI',
                apiKey: apiKey,
            });

            console.log('Response từ content script (AI):', response);
            this.showStatus(
                'Đã gửi yêu cầu điền form bằng AI! Kiểm tra Console (F12)',
                'success',
            );
        } catch (error) {
            console.error('❌ Lỗi khi điền form bằng AI:', error);
            this.showStatus(`Lỗi: ${error.message}`, 'error');
        }
    }

    showStatus(message, type = 'info') {
        this.statusDiv.textContent = message;

        // Thay đổi màu sắc theo type
        if (type === 'success') {
            this.statusDiv.style.background = 'rgba(76, 175, 80, 0.8)';
        } else if (type === 'error') {
            this.statusDiv.style.background = 'rgba(244, 67, 54, 0.8)';
        } else {
            this.statusDiv.style.background = 'rgba(255, 255, 255, 0.1)';
        }
    }
}

// Quản lý cài đặt và API key
class SettingsManager {
    constructor() {
        this.init();
    }

    init() {
        this.apiKeyInput = document.getElementById('geminiApiKey');
        this.saveBtn = document.getElementById('saveApiKeyBtn');
        this.testBtn = document.getElementById('testApiKeyBtn');
        this.apiStatusDiv = document.getElementById('apiStatus');
        this.settingsStatusDiv = document.getElementById('settingsStatus');

        this.bindEvents();
        this.loadSavedApiKey();
    }

    bindEvents() {
        this.saveBtn.addEventListener('click', () => this.saveApiKey());
        this.testBtn.addEventListener('click', () => this.testApiKey());
    }

    loadSavedApiKey() {
        const savedApiKey = localStorage.getItem('geminiApiKey');
        if (savedApiKey) {
            this.apiKeyInput.value = savedApiKey;
            this.showApiStatus('API key đã được lưu', 'valid');
        }
    }

    saveApiKey() {
        const apiKey = this.apiKeyInput.value.trim();

        if (!apiKey) {
            this.showSettingsStatus('Vui lòng nhập API key!', 'error');
            return;
        }

        // Lưu vào localStorage
        localStorage.setItem('geminiApiKey', apiKey);

        this.showSettingsStatus('API key đã được lưu thành công!', 'success');
        this.showApiStatus('API key đã được lưu', 'valid');

        console.log('💾 API key đã được lưu vào localStorage');
    }

    async testApiKey() {
        const apiKey = this.apiKeyInput.value.trim();

        if (!apiKey) {
            this.showSettingsStatus(
                'Vui lòng nhập API key trước khi kiểm tra!',
                'error',
            );
            return;
        }

        this.showSettingsStatus('Đang kiểm tra API key...', 'info');

        try {
            // Test API key bằng cách gọi một request đơn giản
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
            );

            if (response.ok) {
                this.showSettingsStatus(
                    'API key hợp lệ! Kết nối thành công.',
                    'success',
                );
                this.showApiStatus('API key hợp lệ', 'valid');
            } else {
                throw new Error(
                    `HTTP ${response.status}: ${response.statusText}`,
                );
            }
        } catch (error) {
            console.error('❌ Lỗi khi kiểm tra API key:', error);
            this.showSettingsStatus(
                `API key không hợp lệ: ${error.message}`,
                'error',
            );
            this.showApiStatus('API key không hợp lệ', 'invalid');
        }
    }

    showApiStatus(message, type) {
        this.apiStatusDiv.textContent = message;
        this.apiStatusDiv.className = `api-status ${type}`;
        this.apiStatusDiv.style.display = 'block';
    }

    showSettingsStatus(message, type = 'info') {
        this.settingsStatusDiv.textContent = message;

        // Thay đổi màu sắc theo type
        if (type === 'success') {
            this.settingsStatusDiv.style.background = 'rgba(76, 175, 80, 0.8)';
        } else if (type === 'error') {
            this.settingsStatusDiv.style.background = 'rgba(244, 67, 54, 0.8)';
        } else {
            this.settingsStatusDiv.style.background =
                'rgba(255, 255, 255, 0.1)';
        }
    }
}

// Quản lý tab system
class TabManager {
    constructor() {
        this.init();
    }

    init() {
        this.tabButtons = document.querySelectorAll('.tab-button');
        this.tabContents = document.querySelectorAll('.tab-content');
        this.bindEvents();
    }

    bindEvents() {
        this.tabButtons.forEach((button) => {
            button.addEventListener('click', () =>
                this.switchTab(button.dataset.tab),
            );
        });
    }

    switchTab(tabName) {
        // Ẩn tất cả tab content
        this.tabContents.forEach((content) => {
            content.classList.remove('active');
        });

        // Bỏ active tất cả tab buttons
        this.tabButtons.forEach((button) => {
            button.classList.remove('active');
        });

        // Hiển thị tab được chọn
        const selectedTab = document.getElementById(`${tabName}-tab`);
        const selectedButton = document.querySelector(
            `[data-tab="${tabName}"]`,
        );

        if (selectedTab) selectedTab.classList.add('active');
        if (selectedButton) selectedButton.classList.add('active');
    }
}

// Khởi tạo các class khi DOM load xong
document.addEventListener('DOMContentLoaded', () => {
    new FormScanner();
    new SettingsManager();
    new TabManager();
});
