import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { existsSync, readFileSync } from "fs";

/**
 * Get the root directory of the mdpublisher package.
 * Works both in development and when installed globally.
 */
export function getPackageRoot(): string {
  // Get the directory of the current file (this file)
  const currentFile = fileURLToPath(import.meta.url);
  let searchDir = dirname(currentFile);
  
  // Try to find package.json by going up from current location
  const maxDepth = 10;
  
  for (let i = 0; i < maxDepth; i++) {
    // Check if package.json exists here (indicates package root)
    const packageJsonPath = join(searchDir, "package.json");
    if (existsSync(packageJsonPath)) {
      try {
        // Verify it's the mdpublisher package
        const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
        if (packageJson.name === "mdpublisher") {
          return searchDir;
        }
      } catch {
        // Continue searching if package.json is invalid
      }
    }
    
    // Go up one level
    const parent = dirname(searchDir);
    if (parent === searchDir) {
      // Reached filesystem root
      break;
    }
    searchDir = parent;
  }
  
  // Fallback: if we're in dist/, go up one level to package root
  // If we're in src/core/, go up two levels to package root
  const currentDir = dirname(currentFile);
  if (currentDir.includes("/dist") || currentDir.endsWith("/dist")) {
    return dirname(currentDir);
  }
  if (currentDir.includes("/src/core") || currentDir.endsWith("/src/core")) {
    return dirname(dirname(currentDir));
  }
  
  // Last resort fallback
  return dirname(dirname(currentDir));
}

/**
 * Get the path to the templates directory
 */
export function getTemplatesPath(): string {
  return join(getPackageRoot(), "templates");
}

