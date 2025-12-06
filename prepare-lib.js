const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const libDir = path.resolve(__dirname, 'ksef-pdf-generator');
const libDist = path.join(libDir, 'dist');
const libFile = path.join(libDist, 'ksef-fe-invoice-converter.js');

console.log('Building library (unminified)...');
try {
    execSync('npx vite build --mode production --minify false', { cwd: libDir, stdio: 'inherit' });
} catch (e) {
    console.error('Failed to build library:', e);
    process.exit(1);
}

console.log('Patching library bundle...');
if (fs.existsSync(libFile)) {
    let content = fs.readFileSync(libFile, 'utf-8');
    // Comment out the line that overwrites pdfMake.vfs
    // We look for "pdfMake.vfs = pdfFonts.vfs;"
    const regex = /pdfMake\.vfs\s*=\s*pdfFonts\.vfs;/g;

    if (regex.test(content)) {
        content = content.replace(regex, '// pdfMake.vfs = pdfFonts.vfs;');
        fs.writeFileSync(libFile, content);
        console.log('Successfully patched library bundle.');
    } else {
        console.warn('Warning: Could not find "pdfMake.vfs = pdfFonts.vfs;" in library bundle. It might already be patched or the code changed.');
    }
} else {
    console.error(`Error: Library file not found at ${libFile}`);
    process.exit(1);
}
