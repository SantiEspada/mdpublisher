#!/usr/bin/env node

import { Command } from "commander";
import { resolve } from "path";
import { buildCommand } from "./commands/build";
import { initCommand } from "./commands/init";

const program = new Command();

program
  .name("mdpublisher")
  .description("Tool to publish books and guides from markdown sources")
  .version("0.1.0");

program
  .command("init")
  .description("Initialize a new mdpublisher project")
  .argument("[path]", "Project path", ".")
  .option("-n, --name <name>", "Project name")
  .action(async (path: string, options: { name?: string }) => {
    const projectPath = resolve(process.cwd(), path);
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
