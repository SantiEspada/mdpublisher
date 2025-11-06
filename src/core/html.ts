import { mkdir, writeFile } from "fs/promises";
import { dirname } from "path";
import type {
  OutputConfig,
  ProcessedContent,
  ProjectConfig,
} from "../types/index";
import { CHECK } from "./unicode";

export async function generateHtml(
  processedContent: ProcessedContent,
  outputPath: string,
  outputConfig: OutputConfig,
  config: ProjectConfig
): Promise<void> {
  // Ensure output directory exists
  await mkdir(dirname(outputPath), { recursive: true });

  // Write the HTML content directly
  await writeFile(outputPath, processedContent.html, "utf-8");

  console.log(`${CHECK} HTML generated: ${outputPath}`);
}
