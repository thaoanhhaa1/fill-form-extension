// Quét form và lấy thông tin các trường
class FormScanner {
    constructor() {
        this.init();
    }

    init() {
        this.scanBtn = document.getElementById('scanFormBtn');
        this.fillBtn = document.getElementById('fillFormBtn');
        this.statusDiv = document.getElementById('status');
        this.bindEvents();
    }

    bindEvents() {
        this.scanBtn.addEventListener('click', () => this.scanCurrentForm());
        this.fillBtn.addEventListener('click', () => this.fillCurrentForm());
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

// Khởi tạo FormScanner
document.addEventListener('DOMContentLoaded', () => {
    new FormScanner();
});
