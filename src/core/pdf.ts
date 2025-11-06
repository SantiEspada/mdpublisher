import { mkdir } from "fs/promises";
import { dirname } from "path";
import puppeteer from "puppeteer";
import type {
  OutputConfig,
  ProcessedContent,
  ProjectConfig,
} from "../types/index";
import { CHECK } from "./unicode";

export async function generatePdf(
  processedContent: ProcessedContent,
  outputPath: string,
  outputConfig: OutputConfig,
  config: ProjectConfig
): Promise<void> {
  // Ensure output directory exists
  await mkdir(dirname(outputPath), { recursive: true });

  let browser;
  try {
    // Get the executable path - this should work regardless of working directory
    const executablePath = puppeteer.executablePath();
    
    // Use pipe instead of WebSocket to avoid Bun WebSocket compatibility issues
    // when running from different directories
    browser = await puppeteer.launch({
      headless: true,
      executablePath: executablePath,
      pipe: true, // Use pipe instead of WebSocket
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
      timeout: 60000,
    });

    const page = await browser.newPage();

    // Set content with a simpler wait condition
    // Using "load" instead of "networkidle0" since we're setting HTML directly
    await page.setContent(processedContent.html, {
      waitUntil: "load",
      timeout: 30000,
    });

    // Get PDF config with defaults
    const pdfConfig = outputConfig.pdf || {
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        right: "20mm",
        bottom: "20mm",
        left: "20mm",
      },
    };

    // Generate PDF
    // Puppeteer expects format to be uppercase (A4, A5, Letter, etc.)
    const format = (pdfConfig.format || "A4").toUpperCase() as any;
    
    // Validate format
    const validFormats = ["A4", "A3", "A5", "A6", "LETTER", "LEGAL", "TABLOID", "LEDGER"];
    if (!validFormats.includes(format)) {
      throw new Error(`Invalid PDF format: ${pdfConfig.format}. Valid formats: ${validFormats.join(", ")}`);
    }

    const pdfOptions: any = {
      path: outputPath,
      format: format,
      printBackground: pdfConfig.printBackground !== false,
    };

    // Only add margin if it's provided
    if (pdfConfig.margin) {
      pdfOptions.margin = pdfConfig.margin;
    }

    await page.pdf(pdfOptions);

    console.log(`${CHECK} PDF generated: ${outputPath}`);
  } catch (error) {
    let errorMessage: string;
    if (error instanceof Error) {
      errorMessage = error.message || "Unknown error";
      if (error.stack) {
        errorMessage += `\nStack: ${error.stack}`;
      }
      // Try to get more info from the error object
      const errorObj = error as any;
      if (errorObj.code) {
        errorMessage += `\nCode: ${errorObj.code}`;
      }
      if (errorObj.cause) {
        errorMessage += `\nCause: ${errorObj.cause}`;
      }
    } else if (typeof error === "object" && error !== null) {
      try {
        // Try to get all enumerable properties
        const props = Object.getOwnPropertyNames(error);
        const errorDetails: Record<string, any> = {};
        for (const prop of props) {
          try {
            errorDetails[prop] = (error as any)[prop];
          } catch {
            errorDetails[prop] = "[unable to access]";
          }
        }
        errorMessage = JSON.stringify(errorDetails, null, 2);
      } catch {
        errorMessage = String(error);
      }
    } else {
      errorMessage = String(error);
    }
    throw new Error(`PDF generation failed: ${errorMessage}`);
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        // Ignore errors when closing browser
      }
    }
  }
}
