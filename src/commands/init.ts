import { mkdir, writeFile, readdir, copyFile } from "fs/promises";
import { join } from "path";
import { getDefaultConfig } from "../core/project";
import { getTemplatesPath } from "../core/paths";
import { CHECK } from "../core/unicode";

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

    // Copy template default directory to project
    const templateSourceDir = join(getTemplatesPath(), "default");
    const templateDestDir = join(projectPath, "templates", "default");
    
    // Recursively copy template directory
    async function copyDirectory(src: string, dest: string): Promise<void> {
      await mkdir(dest, { recursive: true });
      const entries = await readdir(src, { withFileTypes: true });
      
      for (const entry of entries) {
        const srcPath = join(src, entry.name);
        const destPath = join(dest, entry.name);
        
        if (entry.isDirectory()) {
          await copyDirectory(srcPath, destPath);
        } else {
          await copyFile(srcPath, destPath);
        }
      }
    }
    
    await copyDirectory(templateSourceDir, templateDestDir);

    console.log(`${CHECK} Project initialized successfully!`);
    console.log("\nProject structure:");
    console.log(`  ${projectPath}/`);
    console.log("  |-- mdpublisher.config.json");
    console.log("  |-- templates/");
    console.log("  |   `-- default/");
    console.log("  |       `-- template.html");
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
