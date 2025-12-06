# KSeF PDF Generator CLI

A standalone command-line interface (CLI) tool for generating PDF invoices from KSeF XML files. This tool wraps the `ksef-pdf-generator` library and provides a standalone executable that runs without requiring a Node.js installation on the target machine.

## Prerequisites

-   Node.js (v18 or later recommended) for building.
-   `npm` or `yarn`.

## Installation

1.  Navigate to the `ksef` directory:
    ```bash
    cd ksef
    ```

2. Clone the official `ksef-pdf-generator` repository:
    ```bash
    git clone https://github.com/CIRFMF/ksef-pdf-generator
    ```

3.  Install dependencies:
    ```bash
    npm install
    cd ksef-pdf-generator
    npm install
    cd ..
    ```

## Building

To create the standalone executables, run:

```bash
cd ksef
npm run make-exe
```

This command automates the entire process and generates executables for both **Linux** and **Windows**:
1.  Rebuilds the `ksef-pdf-generator` library.
2.  Patches the library bundle to ensure compatibility with the CLI environment.
3.  Bundles the CLI code.
4.  Generates the executables:
    -   `ksef-pdf-generator-cli-linux` (Linux x64)
    -   `ksef-pdf-generator-cli-win.exe` (Windows x64)

You can also build for a specific platform:
-   **Linux**: `npm run make-exe-linux`
-   **Windows**: `npm run make-exe-win`

## Usage

### Using the Executable

Run the generated executable from the command line:

```bash
./ksef-pdf-generator --input <path-to-xml> --output <path-to-pdf>  -k <ksef-number> -q <qr-code>
```

**Options:**

-   `-i, --input <path>`: Path to the input KSeF XML invoice file.
-   `-o, --output <path>`: Path where the generated PDF file will be saved.
-   `-k, --ksef-number <string>`: KSeF Number (nrKSeF) to be displayed on the invoice.
-   `-q, --qr-code <string>`: Content for the QR Code.
-   `--help`: Show help information.

**Example:**

```bash
./ksef-pdf-generator -i ../ksef-pdf-generator/assets/invoice.xml -o invoice.pdf -k "1234567890" -q "https://example.com/qr"
```

### Development Mode

You can also run the CLI directly using `tsx` without building the executable:

```bash
npx tsx src/index.ts -i <path-to-xml> -o <path-to-pdf>
```

## Library Dependency

This CLI tool relies on the `ksef-pdf-generator` library.

-   **Repository**: Directory inside this one `ksef-pdf-generator`
-   **Tested Commit**: `1912b5b48dfcd25bbfc6040347a32e134ac04eca`

To ensure compatibility, make sure the `ksef-pdf-generator` repository is checked out at this commit or a compatible version before building.
