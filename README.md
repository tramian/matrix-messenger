
# Matrix Messenger - Build Instructions

To generate the **final files** required for your server (`dist` folder, `app.js`, `style.css`), follow these steps:

## 1. Install Dependencies
Open your terminal in the project folder and run:
```bash
npm install
```

## 2. Generate Build Files
Run the build command to compile the React code into static files:
```bash
npm run build
```

## 3. Locate Output
After the command finishes, a new folder named **`dist`** will appear in your project. Inside it, you will find:

*   **`index.html`** (The main entry point)
*   **`assets/app.js`** (Your compiled JavaScript)
*   **`assets/style.css`** (Your compiled CSS)
*   **`.htaccess`** (Copied automatically from the public folder)

## 4. Upload to Server
Upload the **entire content** of the `dist` folder to your server's `public_html` directory.
