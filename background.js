/**
 * RTU Autologin - Background Service Worker
 * v2.0 - Enhanced with notifications and message handling
 */

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'SHOW_NOTIFICATION') {
        showNotification(message.title, message.message);
    }
});

// Show notification
async function showNotification(title, message) {
    try {
        // Check if notifications are enabled in settings
        const settings = await getStorage();
        if (settings.notifications === false) {
            return;
        }

        // Create notification
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icon.png',
            title: title,
            message: message,
            priority: 1,
            silent: false
        });
    } catch (error) {
        console.error('[RTU Autologin] Notification error:', error);
    }
}

// Helper to get storage
function getStorage(keys = null) {
    return new Promise((resolve) => {
        chrome.storage.local.get(keys, (data) => {
            resolve(data);
        });
    });
}

// Extension installation or update handler
chrome.runtime.onInstalled.addListener(async (details) => {
    if (details.reason === 'install') {
        console.log('[RTU Autologin] Extension installed');

        // Set default settings
        await chrome.storage.local.set({
            notifications: true,
            darkMode: false,
            loginCount: 0,
            securityWarningShown: false
        });

        // Show welcome notification
        showNotification(
            'RTU Autologin Installed!',
            'Click the extension icon to configure your credentials.'
        );
    } else if (details.reason === 'update') {
        console.log('[RTU Autologin] Extension updated to v2.0');

        // Migrate from old sync storage to local storage if needed
        await migrateFromSyncStorage();

        showNotification(
            'RTU Autologin Updated!',
            'New features: Dark mode, password encryption, and enhanced security!'
        );
    }
});

// Migration helper for users upgrading from v1.0
async function migrateFromSyncStorage() {
    try {
        // Get old data from sync storage
        const oldData = await new Promise((resolve) => {
            chrome.storage.sync.get(['rtuLogin', 'rtuPassword', 'rtuEnabled'], (data) => {
                resolve(data);
            });
        });

        // Check if there's data to migrate
        if (oldData.rtuLogin || oldData.rtuPassword) {
            console.log('[RTU Autologin] Migrating data from v1.0...');

            // Note: Old passwords were stored in plaintext, new version encrypts them
            // The password will be re-encrypted when user opens the popup
            await chrome.storage.local.set({
                rtuLogin: oldData.rtuLogin || '',
                rtuPassword: oldData.rtuPassword || '',
                rtuEnabled: oldData.rtuEnabled || false,
                needsEncryption: true // Flag to indicate password needs encryption
            });

            // Clear old sync storage
            await chrome.storage.sync.clear();

            console.log('[RTU Autologin] Migration complete');
        }
    } catch (error) {
        console.error('[RTU Autologin] Migration error:', error);
    }
}

// Handle extension icon click (already handled by popup, but can add badge updates)
chrome.action.onClicked.addListener(() => {
    // Extension popup opens automatically, no action needed
});

// Update badge based on status
async function updateBadge() {
    try {
        const settings = await getStorage();

        if (settings.rtuEnabled && settings.rtuLogin && settings.rtuPassword) {
            // Active - green badge
            chrome.action.setBadgeText({ text: '✓' });
            chrome.action.setBadgeBackgroundColor({ color: '#10b981' });
        } else if (settings.rtuLogin || settings.rtuPassword) {
            // Configured but disabled - yellow badge
            chrome.action.setBadgeText({ text: '!' });
            chrome.action.setBadgeBackgroundColor({ color: '#f59e0b' });
        } else {
            // Not configured - no badge
            chrome.action.setBadgeText({ text: '' });
        }
    } catch (error) {
        console.error('[RTU Autologin] Badge update error:', error);
    }
}

// Listen for storage changes to update badge
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local') {
        updateBadge();
    }
});

// Initialize badge on startup
updateBadge();

console.log('[RTU Autologin] Background service worker initialized');
