/**
 * RTU Autologin - Content Script
 * Injected into RTU login page to perform auto-login
 * v2.0 - Enhanced with encryption and better error handling
 */

class RTUAutoLogin {
    constructor() {
        this.selectors = {
            username: '#IDToken1',
            password: '#IDToken2',
            submitButton: 'input[name="Login.Submit"]',
            // Fallback selectors in case RTU changes their form
            usernameAlt: 'input[type="text"][name*="user"], input[type="text"][name*="login"]',
            passwordAlt: 'input[type="password"]',
            submitButtonAlt: 'input[type="submit"], button[type="submit"]'
        };

        this.maxRetries = 3;
        this.retryDelay = 500;
        this.deviceKey = null;

        this.init();
    }

    async init() {
        try {
            console.log('[RTU Autologin] Initializing...');

            // Generate device key for decryption
            this.deviceKey = await this.generateDeviceKey();

            // Load settings and attempt login
            await this.attemptAutoLogin();

        } catch (error) {
            console.error('[RTU Autologin] Initialization error:', error);
        }
    }

    async attemptAutoLogin() {
        try {
            // Get settings from storage
            const settings = await this.getStorage();

            // Check if auto-login is enabled
            if (!settings.rtuEnabled) {
                console.log('[RTU Autologin] Auto-login is disabled');
                return;
            }

            // Check if credentials exist
            if (!settings.rtuLogin || !settings.rtuPassword) {
                console.log('[RTU Autologin] No credentials saved');
                return;
            }

            // Decrypt password
            const password = await this.decryptPassword(settings.rtuPassword);
            if (!password) {
                console.error('[RTU Autologin] Failed to decrypt password');
                return;
            }

            // Wait for form to be ready
            const formReady = await this.waitForForm();
            if (!formReady) {
                console.error('[RTU Autologin] Login form not found');
                return;
            }

            // Add small delay to ensure page is fully loaded
            await this.sleep(300);

            // Fill in credentials and submit
            const success = await this.fillAndSubmit(settings.rtuLogin, password);

            if (success) {
                console.log('[RTU Autologin] Login successful');
                await this.incrementLoginCount();
                this.showNotification('RTU Autologin', 'Successfully logged in!');
            } else {
                console.error('[RTU Autologin] Login failed');
            }

        } catch (error) {
            console.error('[RTU Autologin] Error during auto-login:', error);
        }
    }

    async waitForForm(retries = 0) {
        // Try to find the form elements
        const usernameInput = document.querySelector(this.selectors.username) ||
                             document.querySelector(this.selectors.usernameAlt);
        const passwordInput = document.querySelector(this.selectors.password) ||
                             document.querySelector(this.selectors.passwordAlt);
        const submitButton = document.querySelector(this.selectors.submitButton) ||
                            document.querySelector(this.selectors.submitButtonAlt);

        if (usernameInput && passwordInput && submitButton) {
            return true;
        }

        // Retry if elements not found
        if (retries < this.maxRetries) {
            await this.sleep(this.retryDelay);
            return this.waitForForm(retries + 1);
        }

        return false;
    }

    async fillAndSubmit(username, password) {
        try {
            // Find form elements (try primary selectors first, then fallbacks)
            const usernameInput = document.querySelector(this.selectors.username) ||
                                 document.querySelector(this.selectors.usernameAlt);
            const passwordInput = document.querySelector(this.selectors.password) ||
                                 document.querySelector(this.selectors.passwordAlt);
            const submitButton = document.querySelector(this.selectors.submitButton) ||
                                document.querySelector(this.selectors.submitButtonAlt);

            if (!usernameInput || !passwordInput || !submitButton) {
                console.error('[RTU Autologin] Form elements not found');
                return false;
            }

            // Clear existing values
            usernameInput.value = '';
            passwordInput.value = '';

            // Fill in credentials with proper events to trigger any listeners
            this.setInputValue(usernameInput, username);
            this.setInputValue(passwordInput, password);

            // Small delay before submitting
            await this.sleep(200);

            // Submit the form
            submitButton.click();

            return true;

        } catch (error) {
            console.error('[RTU Autologin] Error filling form:', error);
            return false;
        }
    }

    setInputValue(element, value) {
        // Set value and trigger input events for frameworks that listen
        element.value = value;

        // Trigger events that frameworks might be listening to
        const events = ['input', 'change', 'keyup'];
        events.forEach(eventType => {
            const event = new Event(eventType, { bubbles: true, cancelable: true });
            element.dispatchEvent(event);
        });
    }

    async decryptPassword(encryptedPassword) {
        try {
            if (!encryptedPassword || !this.deviceKey) {
                return null;
            }

            const encoder = new TextEncoder();
            const combined = this.base64ToArrayBuffer(encryptedPassword);

            // Extract IV and encrypted data
            const iv = combined.slice(0, 12);
            const encrypted = combined.slice(12);

            // Generate key from device fingerprint
            const keyMaterial = await crypto.subtle.importKey(
                'raw',
                encoder.encode(this.deviceKey),
                'PBKDF2',
                false,
                ['deriveBits', 'deriveKey']
            );

            const cryptoKey = await crypto.subtle.deriveKey(
                {
                    name: 'PBKDF2',
                    salt: encoder.encode('rtu-autologin-salt-v1'),
                    iterations: 100000,
                    hash: 'SHA-256'
                },
                keyMaterial,
                { name: 'AES-GCM', length: 256 },
                false,
                ['decrypt']
            );

            const decrypted = await crypto.subtle.decrypt(
                { name: 'AES-GCM', iv: iv },
                cryptoKey,
                encrypted
            );

            const decoder = new TextDecoder();
            return decoder.decode(decrypted);

        } catch (error) {
            console.error('[RTU Autologin] Decryption error:', error);
            return null;
        }
    }

    async generateDeviceKey() {
        const fingerprint = [
            navigator.userAgent,
            navigator.language,
            new Date().getTimezoneOffset(),
            screen.width + 'x' + screen.height
        ].join('|');

        const encoder = new TextEncoder();
        const data = encoder.encode(fingerprint);
        const hash = await crypto.subtle.digest('SHA-256', data);
        return this.arrayBufferToBase64(hash);
    }

    async incrementLoginCount() {
        try {
            const data = await this.getStorage();
            const loginCount = (data.loginCount || 0) + 1;
            const lastLogin = Date.now();

            await this.setStorage({
                loginCount: loginCount,
                lastLogin: lastLogin
            });
        } catch (error) {
            console.error('[RTU Autologin] Error updating login count:', error);
        }
    }

    showNotification(title, message) {
        try {
            // Try to use chrome notifications if permission is granted
            if (chrome.notifications) {
                chrome.runtime.sendMessage({
                    type: 'SHOW_NOTIFICATION',
                    title: title,
                    message: message
                });
            }
        } catch (error) {
            // Notifications not available or permission denied
            console.log('[RTU Autologin]', title, '-', message);
        }
    }

    // Helper methods
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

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

    arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    base64ToArrayBuffer(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }
}

// Initialize auto-login when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new RTUAutoLogin();
    });
} else {
    new RTUAutoLogin();
}
