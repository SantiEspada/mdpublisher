import { mkdir, writeFile, copyFile } from "fs/promises";
import { join } from "path";
import { getDefaultConfig } from "../core/project";
import { getTemplatesPath } from "../core/paths";

export async function initCommand(
  projectPath: string,
  options: { name?: string }
): Promise<void> {
  try {
    console.log("🚀 Initializing mdpublisher project...");

    // Create project structure
    await mkdir(projectPath, { recursive: true });
    await mkdir(join(projectPath, "content"), { recursive: true });
    await mkdir(join(projectPath, "output"), { recursive: true });

    // Create config file
    const config = getDefaultConfig();
    if (options.name) {
      config.title = options.name;
      // Update filename for all outputs
      const baseFilename = options.name.toLowerCase().replace(/\s+/g, "-");
      config.outputs[0].filename = `${baseFilename}.pdf`;
    }

    const configPath = join(projectPath, "mdpublisher.config.json");
    await writeFile(configPath, JSON.stringify(config, null, 2), "utf-8");

    // Create sample content file
    const sampleContent = `# Introduction

Welcome to your new guide!

This is a sample markdown file to get you started. You can replace this content with your own.

## Getting Started

1. Edit the files in the \`content/\` directory
2. Update the \`mdpublisher.config.json\` with your project details
3. Run \`mdpublisher build\` to generate your PDF

## Markdown Support

You can use all standard markdown features:

- **Bold text**
- *Italic text*
- [Links](https://example.com)
- Code blocks
- Images
- And more!

Happy writing! 📚
`;

    await writeFile(
      join(projectPath, "content", "01-intro.md"),
      sampleContent,
      "utf-8"
    );

    // Create .gitignore in output directory
    await writeFile(
      join(projectPath, "output", ".gitignore"),
      "*\n!.gitignore\n",
      "utf-8"
    );

    // Copy template default to project
    const templateSource = join(
      getTemplatesPath(),
      "default",
      "template.html"
    );
    const templateDest = join(projectPath, "template.html");
    await copyFile(templateSource, templateDest);

    console.log("✓ Project initialized successfully!");
    console.log("\nProject structure:");
    console.log(`  ${projectPath}/`);
    console.log("  |-- mdpublisher.config.json");
    console.log("  |-- template.html");
    console.log("  |-- content/");
    console.log("  |   |-- 01-intro.md");
    console.log("  `-- output/");
    console.log("\nNext steps:");
    console.log("  1. Edit content files in content/");
    console.log("  2. Update mdpublisher.config.json");
    console.log("  3. Run: mdpublisher build");
  } catch (error) {
    console.error("Error initializing project:", (error as Error).message);
    throw error;
  }
}
