# RTU Autologin v2.0 - Enhanced & Secure

![RTU Autologin](https://github.com/zalexdev/rtu-autologin-chrome/blob/main/icon.png?raw=true)

> **Completely redesigned** Chrome extension for automatic RTU portal login with modern UI, enhanced security, and awesome new features!

## What's New in v2.0

### Security Enhancements
- **AES-GCM Encryption**: Passwords are now encrypted using Web Crypto API with device-specific keys
- **Local Storage**: Changed from sync to local storage for better security
- **Input Validation**: XSS protection and credential validation
- **Security Warnings**: First-time user security education
- **Auto-migration**: Seamlessly migrates from v1.0 with re-encryption

### Modern UI/UX
- **Glassmorphism Design**: Beautiful modern interface with smooth animations
- **Dark Mode**: Full dark mode support with theme persistence
- **Password Strength Indicator**: Real-time password strength visualization
- **Status Dashboard**: Live status with login statistics
- **Toast Notifications**: Non-intrusive feedback messages
- **Responsive Design**: Optimized for all screen sizes

### Smart Features
- **Login Statistics**: Track your login count and last login time
- **Password Visibility Toggle**: Easily show/hide your password
- **Auto-save**: Credentials are automatically saved as you type
- **Smart Form Detection**: Fallback selectors for reliability
- **Badge Indicators**: Extension icon shows active/paused status
- **Browser Notifications**: Desktop notifications on successful login

### Developer Experience
- **Modern ES6+**: Fully rewritten with async/await patterns
- **Class-based Architecture**: Clean, maintainable OOP structure
- **Comprehensive Error Handling**: Graceful failures with user feedback
- **Extensive Logging**: Debug-friendly console messages
- **CSP Headers**: Content Security Policy for enhanced safety
- **Well Documented**: Inline documentation for all functions

---

## Features Overview

| Feature | Description |
|---------|-------------|
| **One-Click Auto-Login** | Automatically logs you into RTU portal |
| **Encrypted Storage** | AES-GCM encryption for password security |
| **Dark Mode** | Eye-friendly dark theme |
| **Password Strength** | Real-time password strength indicator |
| **Login Statistics** | Track your login history |
| **Smart Notifications** | Desktop alerts on successful login |
| **Modern UI** | Beautiful glassmorphism design |
| **Secure by Default** | Local storage with encryption |

---

## Installation

### Method 1: From Release (Recommended)

1. Go to [chrome://extensions/](chrome://extensions/)
2. Download the latest release from the [Releases page](https://github.com/zalexdev/rtu-autologin-chrome/releases)
3. Unzip the downloaded file
4. Enable **Developer Mode** (toggle in top right)
5. Click **Load unpacked** and select the unzipped folder
6. Done! Click the extension icon to configure

### Method 2: From Source

```bash
git clone https://github.com/zalexdev/rtu-autologin-chrome.git
cd rtu-autologin-chrome
```

Then follow steps 1, 4-6 from Method 1.

---

## Quick Start Guide

### First Time Setup

1. **Click the extension icon** in your Chrome toolbar
2. **Enter your RTU credentials**:
   - Username: Your RTU username
   - Password: Your RTU password (will be encrypted)
3. **Enable auto-login** with the toggle switch
4. **Visit** [https://id2.rtu.lv/openam/UI/Login](https://id2.rtu.lv/openam/UI/Login)
5. **Watch the magic happen!**

### Using the Extension

#### Popup Interface
![Main Interface](https://github.com/zalexdev/rtu-autologin-chrome/blob/main/mainscreen.jpg?raw=true)

- **Status Card**: Shows current status and login statistics
- **Dark Mode Toggle**: Switch between light and dark themes
- **Settings Button**: Access advanced settings (coming soon)
- **Password Strength**: Real-time indicator as you type
- **Auto-Login Toggle**: Enable/disable automatic login

#### Extension Badge
- ✓ Green: Auto-login is active
- ! Yellow: Credentials saved but auto-login disabled
- No badge: Not configured

---

## Security & Privacy

### How Your Data is Protected

1. **Device-Specific Encryption**
   - Passwords encrypted with AES-GCM 256-bit
   - Encryption key derived from browser fingerprint
   - 100,000 PBKDF2 iterations for key derivation

2. **Local-Only Storage**
   - All data stored locally (no cloud sync)
   - Data never leaves your device
   - No telemetry or tracking

3. **Input Validation**
   - XSS protection on all inputs
   - Sanitization of user data
   - Password strength requirements

4. **Best Practices**
   - Never use on public computers
   - Clear extension data before sharing device
   - Update password in extension when you change it in RTU

### Security Notice

This extension stores your credentials locally on your device. While we use industry-standard encryption, **no system is 100% secure**. Use at your own discretion and follow these guidelines:

- Only use on your personal computer
- Never share your credentials with anyone
- Keep your browser updated
- Use a strong RTU password

---

## Technical Details

### Architecture

```
RTU Autologin Extension
├── Popup Interface (popup.html/js)
│   ├── Modern glassmorphism UI
│   ├── Real-time validation
│   ├── Password strength indicator
│   └── Dark mode support
├── Content Script (content.js)
│   ├── Auto-login functionality
│   ├── Smart form detection
│   ├── Password decryption
│   └── Login statistics tracking
├── Background Worker (background.js)
│   ├── Notification management
│   ├── Badge updates
│   ├── Storage migration
│   └── Message handling
└── Utilities (utils.js)
    ├── AES-GCM encryption/decryption
    ├── Input validation
    ├── Password strength calculation
    └── Helper functions
```

### Technologies Used

- **Chrome Extensions API** (Manifest V3)
- **Web Crypto API** (AES-GCM encryption)
- **Modern ES6+** (Classes, async/await, Promises)
- **CSS3** (Custom properties, animations, glassmorphism)
- **HTML5** (Semantic markup)

### Permissions Explained

| Permission | Why We Need It |
|------------|----------------|
| `storage` | Save your encrypted credentials locally |
| `notifications` | Show desktop alerts on successful login |
| `host_permissions` | Access RTU login page to auto-fill credentials |

---

## Troubleshooting

### Auto-login not working?

1. **Check credentials**: Make sure username/password are correct
2. **Enable auto-login**: Toggle must be ON (green)
3. **Clear cache**: Try clearing browser cache and reload
4. **Check RTU website**: Ensure RTU login page hasn't changed
5. **Re-save credentials**: Delete and re-enter your credentials

### Password won't decrypt?

- Encryption is device-specific
- If you exported credentials to another device, they won't work
- Solution: Re-enter credentials on the new device

### Extension not showing up?

1. Ensure Developer Mode is enabled
2. Check for extension errors in chrome://extensions/
3. Try reloading the extension
4. Check browser console for errors

### Statistics not updating?

- Statistics update after successful login
- Check browser console for errors
- Try disabling and re-enabling auto-login

---

## Changelog

### Version 2.0.0 (2025-10-21)

**Major Redesign**

- Complete UI/UX overhaul with modern design
- Added AES-GCM password encryption
- Implemented dark mode
- Added password strength indicator
- Added login statistics tracking
- Added desktop notifications
- Changed from sync to local storage
- Added input validation and XSS protection
- Refactored to modern ES6+ async/await
- Added comprehensive error handling
- Added Content Security Policy
- Added auto-migration from v1.0
- Added extension badge indicators
- Improved code architecture and documentation

### Version 1.0.0

- Initial release
- Basic auto-login functionality
- Material Design UI
- Sync storage

---

## Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

---

## Disclaimer

**This is NOT an official RTU extension.**

- This extension is created by students for students
- Install ONLY from this GitHub repository
- Not affiliated with Riga Technical University
- Use at your own risk
- We are not responsible for account security issues

---

## License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

---

## Credits

**v2.0 Enhanced by**: AI-Powered Development
**Original Creator**: [zalexdev](https://github.com/zalexdev)
**Made with** love for RTU Students

---

## Support

If you find this extension useful, consider:
- Starring the repository on GitHub
- Sharing with fellow RTU students
- Contributing improvements
- Reporting issues

---

**Made with love for RTU Students Community**
