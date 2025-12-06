import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { generateInvoice } from '../ksef-pdf-generator/dist/ksef-fe-invoice-converter.js';

const argv = yargs(hideBin(process.argv))
    .option('input', {
        alias: 'i',
        type: 'string',
        description: 'Input XML file path',
        demandOption: true,
    })
    .option('output', {
        alias: 'o',
        type: 'string',
        description: 'Output PDF file path',
        demandOption: true,
    })
    .help()
    .argv;

// Initialize JSDOM to mock browser environment
const dom = new JSDOM('<!DOCTYPE html>');
global.window = dom.window as any;
global.document = dom.window.document;
global.File = dom.window.File;
global.FileReader = dom.window.FileReader;
global.Blob = dom.window.Blob;
global.URL = dom.window.URL;

// Mock URL.createObjectURL and revokeObjectURL since they are not implemented in JSDOM
global.URL.createObjectURL = (blob: Blob) => {
    return "mock-url";
};
global.URL.revokeObjectURL = (url: string) => { };

// Import the library after mocking globals
// We need to inject fonts into window.pdfMake because the library uses the browser build of pdfmake
// which attaches to window.
try {
    // @ts-ignore
    const vfs = require('pdfmake/build/vfs_fonts');
    // @ts-ignore
    if (!global.window.pdfMake) {
        // @ts-ignore
        global.window.pdfMake = {};
    }
    // @ts-ignore
    global.window.pdfMake.vfs = vfs;
    console.log("CLI: Injected vfs into window.pdfMake");
} catch (e) {
    console.error("CLI: Failed to inject vfs", e);
}

async function main() {

    // Font injection is now handled via window.pdfMake

    const argv = await yargs(hideBin(process.argv))
        .option('input', {
            alias: 'i',
            type: 'string',
            description: 'Input XML file path',
            demandOption: true,
        })
        .option('output', {
            alias: 'o',
            type: 'string',
            description: 'Output PDF file path',
            demandOption: true,
        })
        .option('ksef-number', {
            alias: 'k',
            type: 'string',
            description: 'KSeF Number (nrKSeF)',
            default: 'CLI-GENERATED',
        })
        .option('qr-code', {
            alias: 'q',
            type: 'string',
            description: 'QR Code content',
            default: 'CLI-GENERATED',
        })
        .help()
        .argv;

    const inputPath = path.resolve(process.cwd(), argv.input);
    const outputPath = path.resolve(process.cwd(), argv.output);

    if (!fs.existsSync(inputPath)) {
        console.error(`Error: Input file not found at ${inputPath}`);
        process.exit(1);
    }

    try {
        const xmlContent = fs.readFileSync(inputPath, 'utf-8');

        // Create a File object from the XML content
        const file = new File([xmlContent], path.basename(inputPath), {
            type: 'text/xml',
        });

        const additionalData = {
            nrKSeF: argv['ksef-number'],
            qrCode: argv['qr-code'],
        };

        console.log('Generating PDF...');
        // generateInvoice returns a Promise that resolves to a Blob (or string if base64 requested)
        // Based on main.ts, it defaults to blob.
        // However, since we are in node, dealing with Blob might be tricky if we want to write to disk.
        // Let's request base64 if possible, or convert blob to buffer.
        // Looking at generate-invoice.ts, it supports 'base64'.

        const pdfBase64 = await generateInvoice(file, additionalData, 'base64');

        // Remove data URI prefix if present (e.g. "data:application/pdf;base64,...")
        const base64Data = pdfBase64.replace(/^data:application\/pdf;base64,/, "");

        fs.writeFileSync(outputPath, Buffer.from(base64Data, 'base64'));
        console.log(`PDF generated successfully at ${outputPath}`);

    } catch (error) {
        console.error('Error generating PDF:', error);
        process.exit(1);
    }
}

main();
