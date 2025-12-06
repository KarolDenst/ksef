const esbuild = require('esbuild');
const path = require('path');

const aliasPlugin = {
    name: 'alias',
    setup(build) {
        build.onResolve({ filter: /pdfmake/ }, args => {
            console.log('Resolving:', args.path, 'Importer:', args.importer);
            if (args.path === 'pdfmake/build/vfs_fonts') {
                console.log('Redirecting pdfmake/build/vfs_fonts to mock');
                return { path: path.resolve(__dirname, 'src/vfs_fonts_mock.js') }
            }
        })
    },
}

esbuild.build({
    entryPoints: ['src/index.ts'],
    bundle: true,
    platform: 'node',
    target: 'node18',
    outfile: 'dist/ksef-cli.js',
    external: ['jsdom', 'pdfmake'], // Keep pdfmake external? No, we want to bundle it to apply the mock!
    // Wait, if we keep pdfmake external, the require remains 'require("pdfmake/...")' and Node handles it.
    // If we want to intercept it, we MUST bundle it (or at least the vfs_fonts part).
    // But pdfmake itself is huge and might have issues being bundled.
    // Let's try bundling ONLY vfs_fonts by NOT marking pdfmake as external, 
    // OR by marking 'pdfmake/build/pdfmake' as external but letting 'pdfmake/build/vfs_fonts' be handled by plugin.

    // If we mark 'pdfmake' as external, esbuild might skip resolution for 'pdfmake/build/vfs_fonts' too?
    // Let's check. Usually 'external' matches exact paths or prefixes.
    // If I exclude 'pdfmake' from external, I bundle everything.

    // Let's try NOT externalizing pdfmake first, to ensure our mock is used.
    external: ['jsdom'],
    plugins: [aliasPlugin],
}).catch(() => process.exit(1));
