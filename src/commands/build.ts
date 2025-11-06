import { join } from "path";
import { generateEpub } from "../core/epub";
import { generateHtml } from "../core/html";
import { convertMarkdownToHtml } from "../core/markdown";
import { generatePdf } from "../core/pdf";
import { discoverContentFiles, loadProjectConfig } from "../core/project";
import { loadTemplate } from "../core/template";

export async function buildCommand(projectPath: string): Promise<void> {
  try {
    console.log("📚 Building publication from markdown sources...\n");

    // 1. Load project configuration
    console.log("→ Loading project configuration...");
    const config = await loadProjectConfig(projectPath);
    console.log(`  Title: ${config.title}`);
    console.log(`  Author: ${config.author}\n`);

    // 2. Discover content files
    console.log("→ Discovering content files...");
    const contentFiles = await discoverContentFiles(projectPath, config);
    console.log(`  Found ${contentFiles.length} markdown file(s):`);
    contentFiles.forEach((file) => {
      console.log(`    - ${file.filename}`);
    });
    console.log("");

    if (contentFiles.length === 0) {
      throw new Error("No markdown files found in content directory");
    }

    // 3. Load template (always needed, uses default if not specified)
    console.log("→ Loading template...");
    const template = await loadTemplate(config.template, projectPath);
    console.log(`  Template: ${config.template}\n`);

    // 4. Convert markdown to HTML (once, for all formats)
    console.log("→ Converting markdown to HTML...");
    const processedContent = await convertMarkdownToHtml(
      contentFiles,
      config,
      template
    );
    console.log("  Conversion complete\n");

    // 5. Generate outputs
    console.log(`→ Generating ${config.outputs.length} output(s)...\n`);

          for (const output of config.outputs) {
            const outputPath = join(projectPath, output.path, output.filename);

            if (output.format === "pdf") {
              console.log(`  → Building PDF: ${output.filename}`);
              await generatePdf(processedContent, outputPath, output, config);
            } else if (output.format === "epub") {
              console.log(`  → Building EPUB: ${output.filename}`);
              await generateEpub(processedContent, outputPath, output, config);
            } else if (output.format === "html") {
              console.log(`  → Building HTML: ${output.filename}`);
              await generateHtml(processedContent, outputPath, output, config);
            } else {
              console.log(`  ⚠ Skipping unsupported format: ${output.format}`);
            }
          }

    console.log("\n✅ Build completed successfully!");
    console.log(
      `📄 Generated ${config.outputs.length} file(s) in ${config.outputs[0].path}`
    );
  } catch (error) {
    console.error("\n❌ Build failed:", (error as Error).message);
    throw error;
  }
}
