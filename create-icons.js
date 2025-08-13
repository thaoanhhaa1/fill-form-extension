// Script để tạo icons cho extension
const fs = require('fs');
const { createCanvas } = require('canvas');

// Tạo icon với kích thước cụ thể
function createIcon(size) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // Xóa canvas
    ctx.clearRect(0, 0, size, size);

    // Tạo gradient nền
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');

    // Vẽ nền tròn
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 2, 0, 2 * Math.PI);
    ctx.fill();

    // Vẽ viền trắng
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Vẽ icon form
    const formWidth = size * 0.6;
    const formHeight = size * 0.4;
    const formX = (size - formWidth) / 2;
    const formY = (size - formHeight) / 2;

    // Vẽ form background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(formX, formY, formWidth, formHeight);

    // Vẽ các dòng input
    ctx.fillStyle = '#667eea';
    const lineHeight = formHeight / 4;
    const lineWidth = formWidth * 0.8;
    const lineX = formX + (formWidth - lineWidth) / 2;

    for (let i = 0; i < 3; i++) {
        const lineY = formY + (i + 1) * lineHeight;
        ctx.fillRect(lineX, lineY, lineWidth, lineHeight * 0.3);
    }

    // Vẽ nút submit
    const buttonWidth = formWidth * 0.4;
    const buttonHeight = lineHeight * 0.8;
    const buttonX = formX + (formWidth - buttonWidth) / 2;
    const buttonY = formY + formHeight - buttonHeight - lineHeight * 0.2;

    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);

    return canvas.toBuffer('image/png');
}

// Tạo thư mục icons nếu chưa có
if (!fs.existsSync('./icons')) {
    fs.mkdirSync('./icons');
}

// Tạo các icon với kích thước khác nhau
const sizes = [16, 48, 128];

sizes.forEach((size) => {
    const iconBuffer = createIcon(size);
    const filename = `./icons/icon${size}.png`;
    fs.writeFileSync(filename, iconBuffer);
    console.log(`Đã tạo icon ${size}x${size}: ${filename}`);
});

console.log('Hoàn thành! Tất cả icons đã được tạo trong thư mục ./icons/');
