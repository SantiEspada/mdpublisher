import { mkdir } from "fs/promises";
import { dirname } from "path";
import puppeteer from "puppeteer";
import type {
  OutputConfig,
  ProcessedContent,
  ProjectConfig,
} from "../types/index";

export async function generatePdf(
  processedContent: ProcessedContent,
  outputPath: string,
  outputConfig: OutputConfig,
  config: ProjectConfig
): Promise<void> {
  // Ensure output directory exists
  await mkdir(dirname(outputPath), { recursive: true });

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();

    // Set content
    await page.setContent(processedContent.html, {
      waitUntil: "networkidle0",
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
    await page.pdf({
      path: outputPath,
      format: pdfConfig.format,
      printBackground: pdfConfig.printBackground,
      margin: pdfConfig.margin,
    });

    console.log(`✓ PDF generated: ${outputPath}`);
  } finally {
    await browser.close();
  }
}
