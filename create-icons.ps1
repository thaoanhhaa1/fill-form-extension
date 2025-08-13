# PowerShell script để tạo icons đơn giản cho extension
# Tạo thư mục icons nếu chưa có
if (!(Test-Path ".\icons")) {
    New-Item -ItemType Directory -Name "icons"
    Write-Host "Đã tạo thư mục icons"
}

# Tạo icon 16x16 (đơn giản bằng HTML)
$icon16 = @"
<svg width="16" height="16" xmlns="http://www.w3.org/2000/svg">
    <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
    </defs>
    <circle cx="8" cy="8" r="7" fill="url(#grad1)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
    <rect x="3" y="5" width="10" height="6" fill="rgba(255,255,255,0.9)" rx="1"/>
    <rect x="4" y="6" width="8" height="1" fill="#667eea"/>
    <rect x="4" y="8" width="8" height="1" fill="#667eea"/>
    <rect x="4" y="10" width="8" height="1" fill="#667eea"/>
    <rect x="6" y="11" width="4" height="1" fill="#4CAF50"/>
</svg>
"@

$icon48 = @"
<svg width="48" height="48" xmlns="http://www.w3.org/2000/svg">
    <defs>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#grad2)" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
    <rect x="9" y="15" width="30" height="18" fill="rgba(255,255,255,0.9)" rx="2"/>
    <rect x="12" y="18" width="24" height="3" fill="#667eea"/>
    <rect x="12" y="24" width="24" height="3" fill="#667eea"/>
    <rect x="12" y="30" width="24" height="3" fill="#667eea"/>
    <rect x="18" y="33" width="12" height="3" fill="#4CAF50"/>
</svg>
"@

$icon128 = @"
<svg width="128" height="128" xmlns="http://www.w3.org/2000/svg">
    <defs>
        <linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
    </defs>
    <circle cx="64" cy="64" r="60" fill="url(#grad3)" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>
    <rect x="24" y="40" width="80" height="48" fill="rgba(255,255,255,0.9)" rx="4"/>
    <rect x="32" y="48" width="64" height="8" fill="#667eea"/>
    <rect x="32" y="64" width="64" height="8" fill="#667eea"/>
    <rect x="32" y="80" width="64" height="8" fill="#667eea"/>
    <rect x="48" y="88" width="32" height="8" fill="#4CAF50"/>
</svg>
"@

# Lưu các icon SVG
$icon16 | Out-File -FilePath ".\icons\icon16.svg" -Encoding UTF8
$icon48 | Out-File -FilePath ".\icons\icon48.svg" -Encoding UTF8
$icon128 | Out-File -FilePath ".\icons\icon128.svg" -Encoding UTF8

Write-Host "Đã tạo các icon SVG trong thư mục icons"
Write-Host "Bạn có thể chuyển đổi SVG sang PNG bằng các công cụ online hoặc sử dụng trực tiếp SVG"

# Tạo file README cho icons
$iconReadme = @"
# Icons cho Form Auto Fill Extension

Các icon này được tạo tự động bằng script PowerShell.

## Cách sử dụng:

### Phương án 1: Sử dụng SVG trực tiếp
- Đổi tên các file: icon16.svg, icon48.svg, icon128.svg
- Cập nhật manifest.json để sử dụng .svg thay vì .png

### Phương án 2: Chuyển đổi sang PNG
- Sử dụng công cụ online như: https://convertio.co/svg-png/
- Hoặc sử dụng Inkscape, GIMP, Photoshop
- Lưu với tên: icon16.png, icon48.png, icon128.png

### Phương án 3: Tạo icon đơn giản
- Mở file create-icons.html trong trình duyệt
- Click "Tạo Icons" và "Tải xuống"
- Lưu vào thư mục icons với tên đúng

## Kích thước cần thiết:
- icon16.png: 16x16 pixels
- icon48.png: 48x48 pixels  
- icon128.png: 128x128 pixels
"@

$iconReadme | Out-File -FilePath ".\icons\README.md" -Encoding UTF8

Write-Host "Đã tạo file README.md trong thư mục icons"
Write-Host "Bây giờ bạn có thể load extension vào Chrome!"
