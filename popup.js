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
        this.mainProviderSelect = document.getElementById('mainAiProvider');
        this.mainModelValue = document.getElementById('mainAiModel'); // Hidden input
        this.modelSearchInput = document.getElementById('modelSearchInput'); // Visible input
        this.modelWrapper = document.getElementById('aiModelWrapper');
        this.modelList = document.getElementById('aiModelList');
        this.allModels = [];

        // Debug: Kiểm tra xem các elements có được tìm thấy không
        console.log('🔧 Debug init:');
        console.log('  - mainProviderSelect:', this.mainProviderSelect);
        console.log('  - mainModelValue:', this.mainModelValue);
        console.log('  - modelSearchInput:', this.modelSearchInput);
        console.log(
            '  - mainProviderSelect value:',
            this.mainProviderSelect?.value,
        );
        console.log('  - mainModelValue value:', this.mainModelValue?.value);

        this.bindEvents();
        // Load saved provider và models (async)
        this.loadSavedProvider().catch((error) => {
            console.error('Lỗi khi load provider:', error);
        });
    }

    async loadSavedProvider() {
        const savedProvider =
            localStorage.getItem('selectedProvider') || 'gemini';

        // Đồng bộ provider với tab chính
        if (this.mainProviderSelect) {
            this.mainProviderSelect.value = savedProvider;
        }

        // Đồng bộ provider với tab settings
        const settingsProviderSelect = document.getElementById('aiProvider');
        if (settingsProviderSelect) {
            settingsProviderSelect.value = savedProvider;
        }

        // Đợi updateModelOptions hoàn thành trước khi set model
        await this.updateModelOptions().catch((error) => {
            console.error('Lỗi khi load models:', error);
        });

        const savedModel = localStorage.getItem('selectedModel');
        if (savedModel && this.mainModelValue) {
            // Kiểm tra xem model có tồn tại trong options không
            const modelExists = this.allModels.find(
                (model) => model.value === savedModel,
            );

            if (modelExists) {
                this.mainModelValue.value = savedModel;
                if (this.modelSearchInput) {
                    this.modelSearchInput.value = modelExists.label;
                }
            }
        }
    }

    async updateModelOptions() {
        if (!this.mainProviderSelect || !this.modelSearchInput) return;

        const provider = this.mainProviderSelect.value;

        // Hiển thị loading state
        this.modelSearchInput.disabled = true;
        this.modelSearchInput.value = '';
        this.modelSearchInput.placeholder = 'Đang tải models...';
        this.mainModelValue.value = '';
        this.modelList.innerHTML = '';

        try {
            this.allModels = [];

            if (provider === 'gemini') {
                this.allModels = await this.fetchGeminiModels();
            } else if (provider === 'openrouter') {
                this.allModels = await this.fetchOpenRouterModels();
            }

            // Reset placeholder
            this.modelSearchInput.placeholder = 'Chọn hoặc tìm kiếm model...';
            this.modelSearchInput.disabled = false;

            this.renderModelOptions();
        } catch (error) {
            console.error('❌ Lỗi khi tải models:', error);
            const errorMessage = error.message.includes('API key')
                ? 'Vui lòng cài đặt API key'
                : 'Lỗi khi tải models';

            this.modelSearchInput.placeholder = errorMessage;
            this.modelSearchInput.value = '';
            this.modelSearchInput.disabled = false; // Vẫn cho phép click để có thể sửa api key? No, maybe disable or specific error state.
        }
    }

    renderModelOptions() {
        if (!this.modelList) return;

        const searchTerm = this.modelSearchInput.value.toLowerCase().trim();
        // Only filter if the current input doesn't match a valid label exactly (user is typing)
        // Or simple: always filter based on input, but handle the case when an item is selected.
        // Actually, for a search dropdown, if focused and typing, we filter.

        // Check if we are currently editing (focus) or just displaying selected value
        const isFocus = document.activeElement === this.modelSearchInput;

        let filteredModels = this.allModels;

        // Only filter if user is actively searching (focus) and has typed something
        // But we need to distinguish between "Displaying selected value" and "Searching".
        // A simple way: If document.activeElement is input, use value to filter.
        // If not, show all? Or reset filter?

        if (isFocus && searchTerm) {
            filteredModels = this.allModels.filter(
                (model) =>
                    model.label.toLowerCase().includes(searchTerm) ||
                    model.value.toLowerCase().includes(searchTerm),
            );
        }

        // Clear content
        this.modelList.innerHTML = '';

        if (filteredModels.length > 0) {
            filteredModels.forEach((model) => {
                const div = document.createElement('div');
                div.className = 'custom-option';
                div.textContent = model.label;
                div.dataset.value = model.value;

                if (model.value === this.mainModelValue.value) {
                    div.classList.add('selected');
                }

                div.addEventListener('click', (e) => {
                    this.selectModel(model);
                    e.stopPropagation(); // Stop event bubbling
                });

                this.modelList.appendChild(div);
            });
        } else {
            const div = document.createElement('div');
            div.className = 'custom-option no-results';
            div.textContent = 'Không tìm thấy kết quả';
            this.modelList.appendChild(div);
        }
    }

    selectModel(model) {
        if (this.modelSearchInput) {
            this.modelSearchInput.value = model.label;
        }
        if (this.mainModelValue) {
            this.mainModelValue.value = model.value;
        }

        // Hide list & remove active class
        this.modelList.classList.remove('show');
        this.modelWrapper.classList.remove('active');

        localStorage.setItem('selectedModel', model.value);
    }

    toggleDropdown(show) {
        if (show) {
            this.modelList.classList.add('show');
            this.modelWrapper.classList.add('active');
            this.renderModelOptions(); // Render fresh options
        } else {
            this.modelList.classList.remove('show');
            this.modelWrapper.classList.remove('active');

            // Restore valid label if invalid text was typed
            const currentId = this.mainModelValue.value;
            const currentModel = this.allModels.find(
                (m) => m.value === currentId,
            );
            if (currentModel) {
                this.modelSearchInput.value = currentModel.label;
            } else {
                this.modelSearchInput.value = '';
            }
        }
    }

    async fetchGeminiModels() {
        const apiKey = localStorage.getItem('geminiApiKey');
        if (!apiKey) {
            throw new Error('Chưa có Gemini API key');
        }

        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
            );

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}: ${response.statusText}`,
                );
            }

            const data = await response.json();
            const models = [];

            if (data.models && Array.isArray(data.models)) {
                data.models.forEach((model) => {
                    // Chỉ lấy các model có tên bắt đầu bằng "gemini"
                    if (model.name && model.name.startsWith('models/gemini')) {
                        const modelName = model.name.replace('models/', '');
                        const displayName = model.displayName || modelName;
                        models.push({
                            value: modelName,
                            label: displayName,
                        });
                    }
                });
            }

            // Sắp xếp models theo tên
            models.sort((a, b) => a.label.localeCompare(b.label));

            return models;
        } catch (error) {
            console.error('❌ Lỗi khi fetch Gemini models:', error);
            throw error;
        }
    }

    async fetchOpenRouterModels() {
        const apiKey = localStorage.getItem('openrouterApiKey');
        if (!apiKey) {
            throw new Error('Chưa có OpenRouter API key');
        }

        try {
            const response = await fetch(
                'https://openrouter.ai/api/v1/models',
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                    },
                },
            );

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}: ${response.statusText}`,
                );
            }

            const data = await response.json();
            const models = [];

            if (data.data && Array.isArray(data.data)) {
                data.data.forEach((model) => {
                    // Lọc các model có sẵn và có context length hợp lý
                    if (model.id && model.name) {
                        models.push({
                            value: model.id,
                            label: model.name,
                        });
                    }
                });
            }

            // Sắp xếp models theo tên
            models.sort((a, b) => a.label.localeCompare(b.label));

            return models;
        } catch (error) {
            console.error('❌ Lỗi khi fetch OpenRouter models:', error);
            throw error;
        }
    }

    showModal() {
        if (this.modal) {
            this.modal.classList.add('active');
            this.modalProgressBar.style.width = '0%';
            this.modalMessage.textContent = 'Đang khởi tạo...';
            this.modalCloseBtn.style.display = 'none';
        }
    }

    updateModalProgress(percent, message) {
        if (this.modalProgressBar) {
            this.modalProgressBar.style.width = `${percent}%`;
        }
        if (this.modalMessage && message) {
            this.modalMessage.textContent = message;
        }
    }

    hideModal() {
        if (this.modal) {
            this.modal.classList.remove('active');
        }
    }

    bindEvents() {
        this.scanBtn.addEventListener('click', () => this.scanCurrentForm());
        this.fillBtn.addEventListener('click', () => this.fillCurrentForm());
        this.fillWithAIBtn.addEventListener('click', () => this.fillWithAI());

        // Cập nhật model options khi provider thay đổi
        if (this.mainProviderSelect) {
            this.mainProviderSelect.addEventListener('change', () => {
                const selectedProvider = this.mainProviderSelect.value;
                localStorage.setItem('selectedProvider', selectedProvider);

                // Đồng bộ với provider select trong tab settings
                const settingsProviderSelect =
                    document.getElementById('aiProvider');
                if (settingsProviderSelect) {
                    settingsProviderSelect.value = selectedProvider;
                }

                // Cập nhật models
                this.updateModelOptions().catch((error) => {
                    console.error('Lỗi khi update models:', error);
                });
            });
        }

        // Đồng bộ ngược lại: khi provider trong settings thay đổi, cập nhật provider trong tab chính
        const settingsProviderSelect = document.getElementById('aiProvider');
        if (settingsProviderSelect) {
            settingsProviderSelect.addEventListener('change', () => {
                const selectedProvider = settingsProviderSelect.value;
                localStorage.setItem('selectedProvider', selectedProvider);

                // Đồng bộ với provider select trong tab chính
                if (this.mainProviderSelect) {
                    this.mainProviderSelect.value = selectedProvider;
                    // Cập nhật models
                    this.updateModelOptions().catch((error) => {
                        console.error('Lỗi khi update models:', error);
                    });
                }
            });
        }

        // Search model & Dropdown interactions
        if (this.modelSearchInput && this.modelWrapper) {
            // Focus -> Show dropdown
            this.modelSearchInput.addEventListener('focus', () => {
                this.toggleDropdown(true);
                this.modelSearchInput.select();
            });

            // Input -> Filter
            this.modelSearchInput.addEventListener('input', () => {
                this.renderModelOptions();
            });

            // Click outside -> Close dropdown
            document.addEventListener('click', (e) => {
                if (!this.modelWrapper.contains(e.target)) {
                    this.toggleDropdown(false);
                }
            });

            // Arrow click
            const arrow = this.modelWrapper.querySelector(
                '.custom-select-arrow',
            );
            if (arrow) {
                arrow.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const isShow = !this.modelList.classList.contains('show');
                    if (isShow) {
                        this.modelSearchInput.focus();
                    } else {
                        this.toggleDropdown(false);
                    }
                });
            }
        }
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
            // ========== DEBUG LOG START ==========
            console.log('========================================');
            console.log('🔧 DEBUG fillWithAI() - Bắt đầu');
            console.log('========================================');
            console.log('this.mainProviderSelect:', this.mainProviderSelect);
            console.log('this.mainModelValue:', this.mainModelValue);
            console.log('this.modelSearchInput:', this.modelSearchInput);
            console.log(
                'this.mainProviderSelect?.id:',
                this.mainProviderSelect?.id,
            );
            console.log('this.mainModelValue?.id:', this.mainModelValue?.id);
            console.log(
                'this.mainProviderSelect?.value:',
                this.mainProviderSelect?.value,
            );
            console.log(
                'this.mainModelValue?.value:',
                this.mainModelValue?.value,
            );
            // localStorage logs remain same
            console.log(
                'localStorage selectedProvider:',
                localStorage.getItem('selectedProvider'),
            );
            console.log(
                'localStorage selectedModel:',
                localStorage.getItem('selectedModel'),
            );
            console.log('========================================');
            // ========== DEBUG LOG END ==========

            // Lấy trực tiếp từ select elements trong tab chính để đảm bảo giá trị mới nhất
            // Sử dụng this.mainProviderSelect và this.mainModelValue
            const providerSelectElement = this.mainProviderSelect;
            const modelInputElement = this.mainModelValue;

            // Lấy provider từ select trong tab chính (ưu tiên từ DOM, fallback về localStorage)
            let provider = 'gemini';
            if (providerSelectElement && providerSelectElement.value) {
                provider = providerSelectElement.value;
            } else {
                provider = localStorage.getItem('selectedProvider') || 'gemini';
            }

            // Lấy model từ HIDDEN input
            let model = '';
            if (modelInputElement && modelInputElement.value) {
                model = modelInputElement.value;
            } else {
                model = localStorage.getItem('selectedModel') || '';
            }

            // Kiểm tra xem model có hợp lệ không (không phải placeholder)
            const invalidModelValues = [
                '',
                'Đang tải models...',
                'Không có model nào. Vui lòng cài đặt API key.',
                'Lỗi khi tải models',
                'Vui lòng cài đặt API key trong tab Cài đặt',
                'Không có model nào',
            ];

            if (
                invalidModelValues.includes(model) ||
                model.includes('Không có') ||
                model.includes('Lỗi') ||
                model.includes('Vui lòng')
            ) {
                // Thử lấy từ localStorage
                model = localStorage.getItem('selectedModel') || '';

                // Nếu vẫn không hợp lệ, báo lỗi
                if (
                    invalidModelValues.includes(model) ||
                    model.includes('Không có') ||
                    model.includes('Lỗi') ||
                    model.includes('Vui lòng')
                ) {
                    const providerName =
                        provider === 'gemini' ? 'Gemini' : 'OpenRouter';
                    this.showStatus(
                        `Vui lòng chọn model ${providerName} hợp lệ trước khi điền form!`,
                        'error',
                    );
                    return;
                }
            }

            // Validate model cuối cùng
            if (!model || model === '') {
                const providerName =
                    provider === 'gemini' ? 'Gemini' : 'OpenRouter';
                this.showStatus(
                    `Vui lòng chọn model ${providerName} hợp lệ trước khi điền form!`,
                    'error',
                );
                return;
            }

            // Log để debug
            console.log('🔍 Provider được chọn:', provider);
            console.log('🔍 Model được chọn:', model);
            console.log(
                '🔍 Provider select element value:',
                providerSelectElement?.value,
            );
            console.log(
                '🔍 Model select element value:',
                modelInputElement?.value,
            );
            console.log(
                '🔍 All models:',
                this.allModels.map((m) => m.value),
            );

            // Lưu provider và model đã chọn
            localStorage.setItem('selectedProvider', provider);
            localStorage.setItem('selectedModel', model);

            const storageKey = `${provider}ApiKey`;
            const apiKey = localStorage.getItem(storageKey);

            if (!apiKey) {
                const providerName =
                    provider === 'gemini' ? 'Gemini' : 'OpenRouter';
                this.showStatus(
                    `Vui lòng cài đặt ${providerName} API key trong tab Cài đặt!`,
                    'error',
                );
                return;
            }

            const providerName =
                provider === 'gemini' ? 'Gemini' : 'OpenRouter';
            console.log(`🤖 Bắt đầu điền form bằng AI (${providerName})...`);

            // Hiển thị modal
            this.showModal();
            this.updateModalProgress(10, 'Đang kết nối với AI...');

            const [tab] = await chrome.tabs.query({
                active: true,
                currentWindow: true,
            });

            if (!tab) {
                this.hideModal();
                this.showStatus('Không thể truy cập tab hiện tại!', 'error');
                return;
            }

            this.updateModalProgress(30, 'Đang kiểm tra content script...');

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
                this.hideModal();
                this.showStatus(
                    'Content script chưa sẵn sàng! Hãy reload trang.',
                    'error',
                );
                return;
            }

            this.updateModalProgress(50, 'Đang quét form...');

            // Gửi message đến content script để điền form bằng AI
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'fillWithAI',
                provider: provider,
                model: model,
                apiKey: apiKey,
            });

            console.log('Response từ content script (AI):', response);

            this.updateModalProgress(80, 'Đang xử lý dữ liệu...');

            // Giả lập delay để hiển thị progress
            await new Promise((resolve) => setTimeout(resolve, 500));

            this.updateModalProgress(100, 'Hoàn thành!');
            this.modalCloseBtn.style.display = 'block';

            // Tự động đóng modal sau 2 giây
            setTimeout(() => {
                this.hideModal();
            }, 2000);

            this.showStatus(
                `Đã điền form bằng ${providerName} AI thành công!`,
                'success',
            );
        } catch (error) {
            console.error('❌ Lỗi khi điền form bằng AI:', error);
            this.updateModalProgress(100, `Lỗi: ${error.message}`);
            this.modalCloseBtn.style.display = 'block';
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
        this.apiKeyInput = document.getElementById('apiKey');
        this.providerSelect = document.getElementById('aiProvider');
        this.saveBtn = document.getElementById('saveApiKeyBtn');
        this.testBtn = document.getElementById('testApiKeyBtn');
        this.apiStatusDiv = document.getElementById('apiStatus');
        this.settingsStatusDiv = document.getElementById('settingsStatus');

        // Load provider đã lưu
        const savedProvider = localStorage.getItem('selectedProvider');
        if (savedProvider && this.providerSelect) {
            this.providerSelect.value = savedProvider;
        }

        this.bindEvents();
        this.loadSavedApiKey();

        // Load API key khi provider thay đổi
        if (this.providerSelect) {
            this.providerSelect.addEventListener('change', () => {
                this.loadSavedApiKey();
            });
        }
    }

    bindEvents() {
        this.saveBtn.addEventListener('click', () => this.saveApiKey());
        this.testBtn.addEventListener('click', () => this.testApiKey());
    }

    loadSavedApiKey() {
        const provider = this.providerSelect
            ? this.providerSelect.value
            : 'gemini';
        const storageKey = `${provider}ApiKey`;
        const savedApiKey = localStorage.getItem(storageKey);
        if (savedApiKey) {
            this.apiKeyInput.value = savedApiKey;
            this.showApiStatus('API key đã được lưu', 'valid');
        } else {
            this.apiKeyInput.value = '';
            this.apiStatusDiv.style.display = 'none';
        }
    }

    saveApiKey() {
        const apiKey = this.apiKeyInput.value.trim();

        if (!apiKey) {
            this.showSettingsStatus('Vui lòng nhập API key!', 'error');
            return;
        }

        const provider = this.providerSelect
            ? this.providerSelect.value
            : 'gemini';
        const storageKey = `${provider}ApiKey`;

        // Lưu vào localStorage theo provider
        localStorage.setItem(storageKey, apiKey);

        // Lưu provider hiện tại
        localStorage.setItem('selectedProvider', provider);

        const providerName = provider === 'gemini' ? 'Gemini' : 'OpenRouter';
        this.showSettingsStatus(
            `${providerName} API key đã được lưu thành công!`,
            'success',
        );
        this.showApiStatus('API key đã được lưu', 'valid');

        console.log(`💾 ${providerName} API key đã được lưu vào localStorage`);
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

        const provider = this.providerSelect
            ? this.providerSelect.value
            : 'gemini';
        const providerName = provider === 'gemini' ? 'Gemini' : 'OpenRouter';

        this.showSettingsStatus(
            `Đang kiểm tra ${providerName} API key...`,
            'info',
        );

        try {
            let response;

            if (provider === 'gemini') {
                // Test Gemini API key
                response = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
                );
            } else if (provider === 'openrouter') {
                // Test OpenRouter API key
                response = await fetch('https://openrouter.ai/api/v1/models', {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                    },
                });
            }

            if (response.ok) {
                this.showSettingsStatus(
                    `${providerName} API key hợp lệ! Kết nối thành công.`,
                    'success',
                );
                this.showApiStatus('API key hợp lệ', 'valid');
            } else {
                const errorText = await response.text();
                throw new Error(
                    `HTTP ${response.status}: ${response.statusText}`,
                );
            }
        } catch (error) {
            console.error(
                `❌ Lỗi khi kiểm tra ${providerName} API key:`,
                error,
            );
            this.showSettingsStatus(
                `${providerName} API key không hợp lệ: ${error.message}`,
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

// Cập nhật label API key theo provider được chọn
function updateApiKeyLabel() {
    const providerSelect = document.getElementById('aiProvider');
    const apiKeyLabel = document.getElementById('apiKeyLabel');
    const apiKeyInput = document.getElementById('apiKey');

    if (!providerSelect || !apiKeyLabel || !apiKeyInput) return;

    const provider = providerSelect.value;
    if (provider === 'gemini') {
        apiKeyLabel.textContent = '🔑 Gemini API Key';
        apiKeyInput.placeholder = 'Nhập Gemini API key của bạn...';
    } else if (provider === 'openrouter') {
        apiKeyLabel.textContent = '🔑 OpenRouter API Key';
        apiKeyInput.placeholder = 'Nhập OpenRouter API key của bạn...';
    }
}

// Khởi tạo các class khi DOM load xong
document.addEventListener('DOMContentLoaded', () => {
    const formScanner = new FormScanner();
    new SettingsManager();
    new TabManager();

    // Cập nhật label API key theo provider
    const providerSelect = document.getElementById('aiProvider');
    if (providerSelect) {
        updateApiKeyLabel();
        providerSelect.addEventListener('change', updateApiKeyLabel);
    }

    // Đóng modal khi click nút đóng
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', () => {
            formScanner.hideModal();
        });
    }

    // Đóng modal khi click bên ngoài
    const modal = document.getElementById('aiModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                formScanner.hideModal();
            }
        });
    }
});
