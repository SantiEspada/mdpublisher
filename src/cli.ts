#!/usr/bin/env bun

import { Command } from "commander";
import { readFileSync } from "fs";
import { resolve } from "path";
import { buildCommand } from "./commands/build";
import { initCommand } from "./commands/init";
import { quickCommand } from "./commands/quick";

const pkg = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf-8")
);

const program = new Command();

program
  .name("mdpublisher")
  .description("Tool to publish books and guides from markdown sources")
  .version(pkg.version);

// Quick mode: mdpublisher --quick <file.md> [--a4] [--output <file.pdf>]
// Generates a PDF with A5 format (default) or A4 for printing
program
  .option(
    "-q, --quick <file>",
    "Quick mode: generate PDF from a single markdown file"
  )
  .option("--a4", "Use A4 format for printing (default is A5 for mobile)")
  .option("-o, --output <file>", "Custom output path/filename for the PDF")
  .action(
    async (options: { quick?: string; a4?: boolean; output?: string }) => {
      if (options.quick) {
        const markdownPath = resolve(process.cwd(), options.quick);
        const outputPath = options.output
          ? resolve(process.cwd(), options.output)
          : undefined;
        try {
          await quickCommand(markdownPath, {
            a4: options.a4,
            output: outputPath,
          });
        } catch (error) {
          process.exit(1);
        }
      }
    }
  );

// Quick mode: mdpublisher --quick <file.md> [--a4]
// Generates a PDF with A5 format (default) or A4 for printing
program
  .option(
    "-q, --quick <file>",
    "Quick mode: generate PDF from a single markdown file"
  )
  .option("--a4", "Use A4 format for printing (default is A5 for mobile)")
  .action(async (options: { quick?: string; a4?: boolean }) => {
    if (options.quick) {
      const markdownPath = resolve(process.cwd(), options.quick);
      try {
        await quickCommand(markdownPath, { a4: options.a4 });
      } catch (error) {
        process.exit(1);
      }
    }
  });

program
  .command("init")
  .description("Initialize a new mdpublisher project")
  .argument("[path]", "Project path", ".")
  .option(
    "-n, --name <name>",
    "Project name (creates a folder with this name if path not provided)"
  )
  .action(async (path: string, options: { name?: string }) => {
    let projectPath: string;
    // If name is provided and path is default (.), create folder with name
    if (options.name && path === ".") {
      projectPath = resolve(process.cwd(), options.name);
    } else {
      projectPath = resolve(process.cwd(), path);
    }
    try {
      await initCommand(projectPath, options);
    } catch (error) {
      process.exit(1);
    }
  });

program
  .command("build")
  .description("Build PDF or EPUB from markdown sources")
  .argument("[path]", "Project path", ".")
  .action(async (path: string) => {
    const projectPath = resolve(process.cwd(), path);
    try {
      await buildCommand(projectPath);
    } catch (error) {
      process.exit(1);
    }
  });

program.parse();
