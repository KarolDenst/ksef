// This mock is used to provide the correct VFS structure to the library
// The library expects `import pdfFonts from 'pdfmake/build/vfs_fonts'; pdfMake.vfs = pdfFonts.vfs;`
// In Node.js, `pdfmake/build/vfs_fonts` exports the vfs object directly.
// So we need to wrap it in an object with a `vfs` property.

const vfs = require('../node_modules/pdfmake/build/vfs_fonts');

module.exports = {
    pdfMake: {
        vfs: vfs
    },
    vfs: vfs
};
