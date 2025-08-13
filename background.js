// Background service worker
chrome.runtime.onInstalled.addListener(() => {
    console.log('Form Auto Fill Extension đã được cài đặt!');

    // Tạo context menu để quét form nhanh
    chrome.contextMenus.create({
        id: 'scanForm',
        title: 'Quét form và xem thông tin',
        contexts: ['page'],
    });

    // Tạo context menu để điền form
    chrome.contextMenus.create({
        id: 'fillForm',
        title: 'Điền dữ liệu ngẫu nhiên',
        contexts: ['page'],
    });
});

// Xử lý khi extension được click
chrome.action.onClicked.addListener((tab) => {
    // Mở popup khi click vào icon extension
    // Popup sẽ tự động mở theo manifest.json
});

// Lắng nghe message từ content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('📨 Background nhận message:', request);
    console.log('👤 Sender:', sender);
    console.log('📍 Sender tab ID:', sender.tab?.id);
    console.log('📍 Sender tab URL:', sender.tab?.url);
    console.log('📍 Sender frame ID:', sender.frameId);

    if (request.action === 'scanForm') {
        console.log('✅ Gửi message scanForm đến tab:', sender.tab.id);
        // Gửi message đến content script để quét form
        chrome.tabs.sendMessage(sender.tab.id, { action: 'scanForm' });
        sendResponse({ success: true });
        return true;
    } else if (request.action === 'fillForm') {
        console.log('✅ Gửi message fillForm đến tab:', sender.tab.id);
        // Gửi message đến content script để điền form
        chrome.tabs.sendMessage(sender.tab.id, { action: 'fillForm' });
        sendResponse({ success: true });
        return true;
    }

    console.log('❌ Action không được hỗ trợ:', request.action);
    sendResponse({ success: false, error: 'Action không được hỗ trợ' });
    return true;
});

// Context menu để quét form nhanh
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'scanForm') {
        chrome.tabs.sendMessage(tab.id, { action: 'scanForm' });
    } else if (info.menuItemId === 'fillForm') {
        chrome.tabs.sendMessage(tab.id, { action: 'fillForm' });
    }
});

// Keyboard shortcut
chrome.commands.onCommand.addListener((command) => {
    if (command === 'scan-form') {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, { action: 'scanForm' });
            }
        });
    } else if (command === 'fill-form') {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, { action: 'fillForm' });
            }
        });
    }
});

// Xử lý khi tab được cập nhật
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        // Có thể thêm logic tự động quét form ở đây
        // Ví dụ: quét form cho các trang đăng nhập cụ thể
        if (tab.url.includes('login') || tab.url.includes('signin')) {
            setTimeout(() => {
                chrome.tabs.sendMessage(tabId, { action: 'scanForm' });
            }, 2000);
        }
    }
});

// Xử lý storage changes (nếu cần)
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local') {
        console.log('Storage đã được cập nhật:', changes);
    }
});

// Xử lý khi extension được gỡ cài đặt
chrome.runtime.setUninstallURL('https://example.com/uninstall');
