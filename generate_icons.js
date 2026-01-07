
const fs = require('fs');
const path = require('path');

// 1x1 pixel transparent PNG
const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+P+/HgAFhAJ/wlseKgAAAABJRU5ErkJggg==';
const buffer = Buffer.from(base64Png, 'base64');

const iconSizes = [16, 48, 128];
const iconDir = path.join(__dirname, 'public', 'icons');

if (!fs.existsSync(iconDir)){
    fs.mkdirSync(iconDir, { recursive: true });
}

iconSizes.forEach(size => {
    fs.writeFileSync(path.join(iconDir, `icon${size}.png`), buffer);
    console.log(`Created icon${size}.png`);
});
