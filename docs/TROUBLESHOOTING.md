# Troubleshooting Guide

## Common Issues and Solutions

### Puppeteer/Chromium Installation Issues

#### Problem: "Failed to launch the browser process"

This error occurs when puppeteer cannot launch Chromium.

**Common causes:**

1. **Outdated puppeteer version (macOS Sequoia)**: Chrome 121 (from puppeteer 21.x) is incompatible with macOS 15+ (Sequoia). You need Chrome 141+.

**Solution:**

Update to the latest puppeteer version:

```bash
bun remove puppeteer
bun add puppeteer@latest
```

This will download Chrome 141+ which is compatible with macOS Sequoia.

**Alternative solutions:**

1. **Manual Chromium download:**

   If automatic download fails, manually trigger it:

   ```bash
   node node_modules/puppeteer/install.mjs
   ```

2. **Use system Chrome instead:**

   Set environment variable to use your system's Chrome:

   ```bash
   export PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
   export PUPPETEER_EXECUTABLE_PATH=/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome
   ```

   Then reinstall:

   ```bash
   bun install
   ```

#### Problem: Warnings about "unexpected crash info version"

These warnings on macOS are normal and can be ignored. They don't affect functionality.

### Build Errors

#### Problem: "No mdpublisher.config.json found"

**Solution:** Run `mdpublisher init` in your project directory first.

#### Problem: "No markdown files found"

**Solution:** Add `.md` files to your `content/` directory.

#### Problem: "Template not found"

**Solution:** Only `"default"` template is available in MVP. Update your config to use `"template": "default"`.

### PDF Generation Issues

#### Problem: PDF looks broken or has missing content

**Solutions:**

- Check your markdown syntax is valid
- Ensure all images have valid paths
- Try building with simpler content first

#### Problem: Images not showing in PDF

**Solutions:**

- Use absolute paths or paths relative to content directory
- Ensure images are in common formats (PNG, JPG, WebP)
- Check file permissions on image files

### Performance Issues

#### Problem: Build takes very long

This is normal for puppeteer PDF generation. Typical times:

- 5 pages: 2-3 seconds
- 20 pages: 3-5 seconds
- 100 pages: 10-15 seconds

If it's significantly slower, try:

- Closing other applications
- Checking for memory/CPU constraints
- Simplifying complex pages

## Platform-Specific Issues

### macOS

**Rosetta 2 warnings**: If you see warnings about Rosetta, this is normal on Apple Silicon Macs and can be ignored.

**Gatekeeper**: First time running puppeteer, macOS might ask for permissions. Click "Allow" when prompted.

### Linux

**Missing dependencies**: You may need to install system dependencies for Chromium:

```bash
# Debian/Ubuntu
sudo apt-get install -y \
  ca-certificates \
  fonts-liberation \
  libappindicator3-1 \
  libasound2 \
  libatk-bridge2.0-0 \
  libatk1.0-0 \
  libc6 \
  libcairo2 \
  libcups2 \
  libdbus-1-3 \
  libexpat1 \
  libfontconfig1 \
  libgbm1 \
  libgcc1 \
  libglib2.0-0 \
  libgtk-3-0 \
  libnspr4 \
  libnss3 \
  libpango-1.0-0 \
  libpangocairo-1.0-0 \
  libstdc++6 \
  libx11-6 \
  libx11-xcb1 \
  libxcb1 \
  libxcomposite1 \
  libxcursor1 \
  libxdamage1 \
  libxext6 \
  libxfixes3 \
  libxi6 \
  libxrandr2 \
  libxrender1 \
  libxss1 \
  libxtst6 \
  lsb-release \
  wget \
  xdg-utils
```

### Windows

**Long paths**: Enable long path support if you get path errors:

```powershell
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force
```

## Still Having Issues?

1. Check that Bun is up to date: `bun upgrade`
2. Try deleting `node_modules` and reinstalling: `rm -rf node_modules && bun install`
3. Check the [puppeteer troubleshooting guide](https://pptr.dev/troubleshooting)
4. Open an issue with details about your environment

## Debugging Tips

### Enable verbose logging

Add debug output to see what's happening:

```typescript
// In src/core/pdf.ts
console.log('Launching browser...');
const browser = await puppeteer.launch({...});
console.log('Browser launched successfully');
```

### Test puppeteer independently

Create a simple test file:

```typescript
// test-puppeteer.ts
import puppeteer from "puppeteer";

const browser = await puppeteer.launch({ headless: "new" });
console.log("Browser launched!");
const page = await browser.newPage();
await page.setContent("<h1>Test</h1>");
await page.pdf({ path: "test.pdf" });
await browser.close();
console.log("PDF created successfully!");
```

Run it:

```bash
bun test-puppeteer.ts
```

If this fails, the issue is with puppeteer installation, not mdpublisher.

### Check Chromium installation

```bash
ls -la node_modules/puppeteer/.local-chromium/
```

If empty, Chromium didn't download. Try manual installation (see above).
