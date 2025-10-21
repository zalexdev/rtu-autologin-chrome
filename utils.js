/**
 * RTU Autologin - Utility Functions
 * Provides encryption, validation, and helper functions
 */

class RTUUtils {
    /**
     * Simple encryption using AES-like approach with Web Crypto API
     * Note: This provides obfuscation. For true security, credentials should not be stored.
     */
    static async encryptData(text, key) {
        try {
            const encoder = new TextEncoder();
            const data = encoder.encode(text);

            // Generate key from password
            const keyMaterial = await crypto.subtle.importKey(
                'raw',
                encoder.encode(key),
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
                ['encrypt']
            );

            const iv = crypto.getRandomValues(new Uint8Array(12));
            const encrypted = await crypto.subtle.encrypt(
                { name: 'AES-GCM', iv: iv },
                cryptoKey,
                data
            );

            // Combine IV and encrypted data
            const combined = new Uint8Array(iv.length + encrypted.byteLength);
            combined.set(iv);
            combined.set(new Uint8Array(encrypted), iv.length);

            return this.arrayBufferToBase64(combined);
        } catch (error) {
            console.error('Encryption error:', error);
            return null;
        }
    }

    static async decryptData(encryptedText, key) {
        try {
            const encoder = new TextEncoder();
            const combined = this.base64ToArrayBuffer(encryptedText);

            // Extract IV and encrypted data
            const iv = combined.slice(0, 12);
            const encrypted = combined.slice(12);

            // Generate key from password
            const keyMaterial = await crypto.subtle.importKey(
                'raw',
                encoder.encode(key),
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
            console.error('Decryption error:', error);
            return null;
        }
    }

    /**
     * Generate a unique encryption key based on browser fingerprint
     */
    static async generateDeviceKey() {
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

    /**
     * Validate username format
     */
    static validateUsername(username) {
        if (!username || username.trim().length === 0) {
            return { valid: false, message: 'Username cannot be empty' };
        }
        if (username.length < 2) {
            return { valid: false, message: 'Username too short' };
        }
        if (username.length > 50) {
            return { valid: false, message: 'Username too long' };
        }
        // Basic XSS prevention
        if (/<|>|script|javascript:/i.test(username)) {
            return { valid: false, message: 'Invalid characters in username' };
        }
        return { valid: true, message: 'Valid' };
    }

    /**
     * Validate password and calculate strength
     */
    static validatePassword(password) {
        if (!password || password.length === 0) {
            return {
                valid: false,
                message: 'Password cannot be empty',
                strength: 0,
                strengthText: 'None'
            };
        }

        let strength = 0;
        let issues = [];

        // Length check
        if (password.length >= 8) strength += 25;
        else issues.push('At least 8 characters');

        // Uppercase check
        if (/[A-Z]/.test(password)) strength += 25;
        else issues.push('Uppercase letter');

        // Lowercase check
        if (/[a-z]/.test(password)) strength += 25;
        else issues.push('Lowercase letter');

        // Number or special char
        if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) strength += 25;
        else issues.push('Number or special character');

        let strengthText;
        let color;
        if (strength <= 25) {
            strengthText = 'Weak';
            color = '#ef5350';
        } else if (strength <= 50) {
            strengthText = 'Fair';
            color = '#ff9800';
        } else if (strength <= 75) {
            strengthText = 'Good';
            color = '#66bb6a';
        } else {
            strengthText = 'Strong';
            color = '#26a69a';
        }

        return {
            valid: true,
            message: issues.length > 0 ? `Missing: ${issues.join(', ')}` : 'Strong password',
            strength,
            strengthText,
            color
        };
    }

    /**
     * Sanitize input to prevent XSS
     */
    static sanitizeInput(input) {
        if (typeof input !== 'string') return '';
        return input
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;');
    }

    /**
     * Check if auto-login should be enabled based on security settings
     */
    static async shouldAutoLogin() {
        const settings = await this.getSettings();
        return settings.autoLoginEnabled && settings.credentialsStored;
    }

    /**
     * Get all settings from storage
     */
    static async getSettings() {
        return new Promise((resolve) => {
            chrome.storage.local.get(null, (data) => {
                resolve({
                    autoLoginEnabled: data.rtuEnabled || false,
                    credentialsStored: !!(data.rtuLogin && data.rtuPassword),
                    darkMode: data.darkMode || false,
                    notifications: data.notifications !== false,
                    loginCount: data.loginCount || 0,
                    lastLogin: data.lastLogin || null,
                    securityWarningShown: data.securityWarningShown || false
                });
            });
        });
    }

    /**
     * Save settings to storage
     */
    static async saveSettings(settings) {
        return new Promise((resolve) => {
            chrome.storage.local.set(settings, () => {
                resolve();
            });
        });
    }

    /**
     * Helper: Convert ArrayBuffer to Base64
     */
    static arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    /**
     * Helper: Convert Base64 to ArrayBuffer
     */
    static base64ToArrayBuffer(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }

    /**
     * Format date for display
     */
    static formatDate(timestamp) {
        if (!timestamp) return 'Never';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        // Less than 1 minute
        if (diff < 60000) return 'Just now';
        // Less than 1 hour
        if (diff < 3600000) return `${Math.floor(diff / 60000)} minutes ago`;
        // Less than 1 day
        if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
        // Less than 7 days
        if (diff < 604800000) return `${Math.floor(diff / 86400000)} days ago`;

        return date.toLocaleDateString();
    }

    /**
     * Show notification
     */
    static async showNotification(title, message, type = 'info') {
        const settings = await this.getSettings();
        if (!settings.notifications) return;

        try {
            const iconMap = {
                success: 'icon.png',
                error: 'icon.png',
                info: 'icon.png'
            };

            chrome.notifications.create({
                type: 'basic',
                iconUrl: iconMap[type],
                title: title,
                message: message,
                priority: 1
            });
        } catch (error) {
            console.error('Notification error:', error);
        }
    }

    /**
     * Increment login counter
     */
    static async incrementLoginCount() {
        const settings = await this.getSettings();
        await this.saveSettings({
            loginCount: settings.loginCount + 1,
            lastLogin: Date.now()
        });
    }
}

// Make available globally
if (typeof window !== 'undefined') {
    window.RTUUtils = RTUUtils;
}
