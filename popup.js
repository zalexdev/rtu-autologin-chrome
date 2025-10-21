/**
 * RTU Autologin - Popup Interface
 * v2.0 - Enhanced with modern features
 */

class RTUPopup {
    constructor() {
        this.elements = {
            // Form elements
            loginInput: document.getElementById('loginInput'),
            passwordInput: document.getElementById('passwordInput'),
            toggleLogin: document.getElementById('toggleLogin'),
            togglePassword: document.getElementById('togglePassword'),

            // Status elements
            statusIcon: document.getElementById('statusIcon'),
            statusBadge: document.getElementById('statusBadge'),
            statusText: document.getElementById('statusText'),
            loginCount: document.getElementById('loginCount'),
            lastLogin: document.getElementById('lastLogin'),

            // Password strength
            passwordStrength: document.getElementById('passwordStrength'),
            strengthBar: document.getElementById('strengthBar'),
            strengthText: document.getElementById('strengthText'),

            // Security warning
            securityWarning: document.getElementById('securityWarning'),
            dismissWarning: document.getElementById('dismissWarning'),

            // Toast notification
            toast: document.getElementById('toast'),
            toastIcon: document.getElementById('toastIcon'),
            toastMessage: document.getElementById('toastMessage'),

            // Buttons
            darkModeToggle: document.getElementById('darkModeToggle'),
            settingsBtn: document.getElementById('settingsBtn')
        };

        this.deviceKey = null;
        this.saveTimeout = null;

        this.init();
    }

    async init() {
        try {
            // Generate device-specific encryption key
            this.deviceKey = await RTUUtils.generateDeviceKey();

            // Load saved data
            await this.loadSettings();

            // Setup event listeners
            this.setupEventListeners();

            // Show security warning if first time
            await this.checkSecurityWarning();

            // Update status display
            await this.updateStatus();

        } catch (error) {
            console.error('Initialization error:', error);
            this.showToast('Error loading settings', 'error');
        }
    }

    setupEventListeners() {
        // Input events with debounce
        this.elements.loginInput.addEventListener('input', () => this.handleInputChange());
        this.elements.passwordInput.addEventListener('input', () => this.handlePasswordChange());
        this.elements.toggleLogin.addEventListener('change', () => this.handleToggleChange());

        // Password visibility toggle
        this.elements.togglePassword.addEventListener('click', () => this.togglePasswordVisibility());

        // Dark mode toggle
        this.elements.darkModeToggle.addEventListener('click', () => this.toggleDarkMode());

        // Settings button
        this.elements.settingsBtn.addEventListener('click', () => this.openSettings());

        // Security warning dismiss
        this.elements.dismissWarning.addEventListener('click', () => this.dismissSecurityWarning());

        // Form submission prevention
        this.elements.loginInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') e.preventDefault();
        });
        this.elements.passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') e.preventDefault();
        });
    }

    async loadSettings() {
        try {
            const data = await this.getStorage();

            // Load username (plaintext is OK)
            if (data.rtuLogin) {
                this.elements.loginInput.value = data.rtuLogin;
            }

            // Load encrypted password
            if (data.rtuPassword && this.deviceKey) {
                const decrypted = await RTUUtils.decryptData(data.rtuPassword, this.deviceKey);
                if (decrypted) {
                    this.elements.passwordInput.value = decrypted;
                    this.updatePasswordStrength(decrypted);
                }
            }

            // Load toggle state
            this.elements.toggleLogin.checked = data.rtuEnabled || false;

            // Load dark mode preference
            if (data.darkMode) {
                document.documentElement.setAttribute('data-theme', 'dark');
                this.elements.darkModeToggle.textContent = '☀️';
            }

            // Load statistics
            this.elements.loginCount.textContent = data.loginCount || 0;
            this.elements.lastLogin.textContent = RTUUtils.formatDate(data.lastLogin);

        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    async saveSettings() {
        try {
            const username = this.elements.loginInput.value.trim();
            const password = this.elements.passwordInput.value;
            const enabled = this.elements.toggleLogin.checked;

            // Validate username
            const usernameValidation = RTUUtils.validateUsername(username);
            if (username && !usernameValidation.valid) {
                this.showToast(usernameValidation.message, 'error');
                return;
            }

            // Encrypt password before saving
            let encryptedPassword = null;
            if (password && this.deviceKey) {
                encryptedPassword = await RTUUtils.encryptData(password, this.deviceKey);
            }

            // Save to local storage (changed from sync for security)
            await this.setStorage({
                rtuLogin: username,
                rtuPassword: encryptedPassword,
                rtuEnabled: enabled
            });

            // Update status
            await this.updateStatus();

            // Show success feedback
            this.showToast('Settings saved securely', 'success');

        } catch (error) {
            console.error('Error saving settings:', error);
            this.showToast('Error saving settings', 'error');
        }
    }

    handleInputChange() {
        // Debounce save
        clearTimeout(this.saveTimeout);
        this.saveTimeout = setTimeout(() => this.saveSettings(), 500);
    }

    handlePasswordChange() {
        const password = this.elements.passwordInput.value;

        // Update password strength indicator
        this.updatePasswordStrength(password);

        // Save with debounce
        clearTimeout(this.saveTimeout);
        this.saveTimeout = setTimeout(() => this.saveSettings(), 500);
    }

    handleToggleChange() {
        // Save immediately on toggle
        this.saveSettings();

        // Update status
        this.updateStatus();
    }

    updatePasswordStrength(password) {
        if (!password) {
            this.elements.passwordStrength.classList.remove('show');
            return;
        }

        const result = RTUUtils.validatePassword(password);

        this.elements.passwordStrength.classList.add('show');
        this.elements.strengthBar.style.width = result.strength + '%';
        this.elements.strengthBar.style.backgroundColor = result.color;
        this.elements.strengthText.textContent = result.strengthText + ' password';
        this.elements.strengthText.style.color = result.color;
    }

    togglePasswordVisibility() {
        const type = this.elements.passwordInput.type;
        if (type === 'password') {
            this.elements.passwordInput.type = 'text';
            this.elements.togglePassword.textContent = '🙈';
        } else {
            this.elements.passwordInput.type = 'password';
            this.elements.togglePassword.textContent = '👁️';
        }
    }

    async toggleDarkMode() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);

        if (newTheme === 'dark') {
            this.elements.darkModeToggle.textContent = '☀️';
        } else {
            this.elements.darkModeToggle.textContent = '🌙';
        }

        // Save preference
        await this.setStorage({ darkMode: newTheme === 'dark' });

        this.showToast(`${newTheme === 'dark' ? 'Dark' : 'Light'} mode enabled`, 'success');
    }

    async updateStatus() {
        const data = await this.getStorage();
        const hasCredentials = !!(data.rtuLogin && data.rtuPassword);
        const isEnabled = data.rtuEnabled || false;

        if (hasCredentials && isEnabled) {
            this.elements.statusIcon.textContent = '✓';
            this.elements.statusBadge.textContent = 'Active';
            this.elements.statusText.textContent = 'Auto-login is enabled. You will be automatically logged in when visiting RTU.';
        } else if (hasCredentials && !isEnabled) {
            this.elements.statusIcon.textContent = '⏸️';
            this.elements.statusBadge.textContent = 'Paused';
            this.elements.statusText.textContent = 'Credentials saved but auto-login is disabled. Toggle it on to enable.';
        } else {
            this.elements.statusIcon.textContent = '🔒';
            this.elements.statusBadge.textContent = 'Ready';
            this.elements.statusText.textContent = 'Configure your credentials to enable auto-login for RTU portal.';
        }
    }

    async checkSecurityWarning() {
        const data = await this.getStorage();
        if (!data.securityWarningShown) {
            this.elements.securityWarning.classList.add('show');
        }
    }

    async dismissSecurityWarning() {
        this.elements.securityWarning.classList.remove('show');
        await this.setStorage({ securityWarningShown: true });
    }

    showToast(message, type = 'success') {
        const icons = {
            success: '✓',
            error: '✗',
            info: 'ℹ️',
            warning: '⚠️'
        };

        this.elements.toastIcon.textContent = icons[type] || icons.info;
        this.elements.toastMessage.textContent = message;

        this.elements.toast.classList.add('show');

        // Auto hide after 3 seconds
        setTimeout(() => {
            this.elements.toast.classList.remove('show');
        }, 3000);
    }

    openSettings() {
        this.showToast('Settings page coming soon!', 'info');
        // TODO: Open settings page
        // chrome.runtime.openOptionsPage();
    }

    // Helper methods for storage
    async getStorage(keys = null) {
        return new Promise((resolve) => {
            chrome.storage.local.get(keys, (data) => {
                resolve(data);
            });
        });
    }

    async setStorage(data) {
        return new Promise((resolve) => {
            chrome.storage.local.set(data, () => {
                resolve();
            });
        });
    }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new RTUPopup();
});
