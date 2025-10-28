# Project Structure Guide

This document explains how mdpublisher projects are organized and configured.

## Overview

A mdpublisher project is a directory containing:

- Configuration file (`mdpublisher.config.json`)
- Content directory with markdown files
- Output directory for generated PDFs

## Directory Structure

### Standard Layout

```
my-guide/
├── mdpublisher.config.json    # Project configuration
├── content/                    # Your markdown files
│   ├── 01-introduction.md
│   ├── 02-main-content.md
│   ├── 03-exercises.md
│   └── 04-conclusion.md
└── output/                     # Generated PDFs (gitignored)
    └── my-guide.pdf
```

### Creating a New Project

Use the `init` command to create a project:

```bash
mdpublisher init my-guide
```

Or initialize in current directory:

```bash
mdpublisher init
```

With a custom name:

```bash
mdpublisher init my-guide --name "My Awesome Guide"
```

## Configuration File

The `mdpublisher.config.json` file defines your project:

```json
{
  "title": "My Guide",
  "author": "Your Name",
  "version": "1.0.0",
  "template": "default",
  "content": {
    "source": "./content",
    "order": "auto"
  },
  "outputs": [
    {
      "filename": "my-guide.pdf",
      "path": "./output",
      "format": "pdf",
      "pdf": {
        "format": "A4",
        "printBackground": true,
        "margin": {
          "top": "20mm",
          "right": "20mm",
          "bottom": "20mm",
          "left": "20mm"
        }
      }
    }
  ]
}
```

### Configuration Options

#### Top-Level Fields

- **title** (required): The title of your publication

  - Displayed on the cover page
  - Used in PDF metadata

- **author** (required): Author name

  - Displayed on the cover page
  - Used in PDF metadata

- **version** (required): Version number

  - Displayed on the cover page
  - Use semantic versioning (e.g., "1.0.0")

- **template** (required): Template name
  - Currently only "default" is available
  - Future: support for custom templates

#### Content Configuration

- **content.source**: Path to content directory

  - Default: `./content`
  - Relative to project root
  - Must contain `.md` files

- **content.order**: How files are ordered
  - `"auto"`: Automatic ordering (numeric prefix or alphabetical)
  - Future: `"manual"` with explicit file list

#### Outputs Configuration

- **outputs** (required): Array of output configurations
  - Supports multiple outputs from the same content
  - Each output can have different formats and settings

Each output object contains:

- **filename** (required): Name of generated file
  - Include appropriate extension (`.pdf`, etc.)
- **path** (required): Output directory
  - Relative to project root
  - Created automatically if doesn't exist
- **format** (required): Output format

  - Currently: `"pdf"`
  - Future: `"epub"`, `"html"`

- **pdf** (optional): PDF-specific configuration
  - **format**: Page size (`"A4"`, `"A5"`, `"Letter"`, `"Legal"`)
  - **printBackground**: Include background colors (`true`/`false`)
  - **margin**: Page margins object with `top`, `right`, `bottom`, `left` (e.g., `"20mm"`)

#### Multiple Outputs Example

You can generate multiple versions of the same content:

```json
{
  "outputs": [
    {
      "filename": "guide-print.pdf",
      "path": "./output",
      "format": "pdf",
      "pdf": {
        "format": "A4",
        "printBackground": true,
        "margin": {
          "top": "20mm",
          "right": "20mm",
          "bottom": "20mm",
          "left": "20mm"
        }
      }
    },
    {
      "filename": "guide-mobile.pdf",
      "path": "./output",
      "format": "pdf",
      "pdf": {
        "format": "A5",
        "printBackground": true,
        "margin": {
          "top": "15mm",
          "right": "15mm",
          "bottom": "15mm",
          "left": "15mm"
        }
      }
    }
  ]
}
```

This will generate both an A4 version for printing and an A5 version optimized for reading on mobile devices

## Content Files

### Markdown Files

Content files must:

- Have `.md` extension
- Be in the content directory
- Use standard markdown syntax

### File Naming and Ordering

Files are automatically ordered by numeric prefix:

```
content/
├── 01-introduction.md      # First
├── 02-getting-started.md   # Second
├── 03-advanced-topics.md   # Third
└── 10-conclusion.md        # Fourth
```

**Ordering rules:**

1. Files with numeric prefixes (e.g., `01-`, `02-`) are sorted numerically
2. Files without prefixes are sorted alphabetically
3. Mix of both: prefixed files come first

**Naming tips:**

- Use zero-padded numbers: `01`, `02`, ..., `10` (not `1`, `2`, ..., `10`)
- Leave gaps for future insertions: `01`, `05`, `10`, `15`
- Use descriptive names after the prefix: `01-intro.md`, not `01.md`

### Content Separators

Files are automatically separated with horizontal rules (`---`) when combined.

## Markdown Support

### Supported Elements

mdpublisher supports all standard markdown:

- **Headings**: `#` through `######`
- **Paragraphs**: Plain text
- **Bold**: `**bold**`
- **Italic**: `*italic*`
- **Lists**: Ordered and unordered
- **Links**: `[text](url)`
- **Images**: `![alt](url)`
- **Code**: Inline `` `code` `` and blocks
- **Blockquotes**: `> quote`
- **Tables**: GitHub-style tables
- **Horizontal rules**: `---` or `***`

### Heading Levels

For best PDF output:

- **H1 (`#`)**: Major sections (triggers page break)
- **H2 (`##`)**: Sub-sections
- **H3 (`###`)**: Minor sections
- **H4-H6**: Rare, for deep hierarchies

Example:

```markdown
# Chapter 1: Introduction

This chapter introduces the main concepts.

## What You'll Learn

In this chapter we will cover:

1. Basic concepts
2. Key terminology
3. Getting started

### Key Terminology

Let's define some important terms...
```

### Code Blocks

Use fenced code blocks with language:

```markdown
\`\`\`javascript
function hello() {
console.log("Hello, world!");
}
\`\`\`
```

### Images

Images are supported and will be embedded:

```markdown
![Diagram](./images/diagram.png)
```

**Image tips:**

- Use relative paths from content directory
- Keep images reasonably sized
- Use web-friendly formats (PNG, JPG)

### Tables

Use GitHub-style markdown tables:

```markdown
| Feature | Supported |
| ------- | --------- |
| Bold    | ✓         |
| Italic  | ✓         |
| Tables  | ✓         |
```

## Building Your Project

### Build Command

Generate your PDF:

```bash
mdpublisher build
```

Or specify a path:

```bash
mdpublisher build ./my-guide
```

### Build Process

The build command:

1. Validates configuration
2. Discovers markdown files
3. Converts markdown to HTML
4. Applies template styling
5. Generates PDF with puppeteer

### Build Output

After building, you'll see:

```
📚 Building PDF from markdown sources...

→ Loading project configuration...
  Title: My Guide
  Author: Your Name

→ Discovering content files...
  Found 4 markdown file(s):
    - 01-introduction.md
    - 02-main-content.md
    - 03-exercises.md
    - 04-conclusion.md

→ Loading template...
  Template: default

→ Converting markdown to HTML...
  Conversion complete

→ Generating PDF...
✓ PDF generated: ./output/my-guide.pdf

✅ Build completed successfully!
📄 PDF saved to: ./output/my-guide.pdf
```

## Version Control with Git

### Recommended Setup

Initialize Git in your project:

```bash
cd my-guide
git init
git add .
git commit -m "Initial guide content"
```

### What to Commit

**DO commit:**

- `mdpublisher.config.json`
- All content markdown files
- Any images or assets
- Documentation

**DON'T commit:**

- `output/` directory (generated files)
- `node_modules/` (if you add dependencies)

### Sample .gitignore

The `init` command creates this automatically in `output/`:

```gitignore
*
!.gitignore
```

For your project root, add:

```gitignore
output/
node_modules/
.DS_Store
```

### Versioning Strategy

Use Git tags for published versions:

```bash
# Update version in config
vim mdpublisher.config.json  # Change version to "1.1.0"

# Commit and tag
git add mdpublisher.config.json
git commit -m "Release v1.1.0"
git tag v1.1.0

# Build the release
mdpublisher build
```

## Tips and Best Practices

### Content Organization

1. **One topic per file**: Keeps files manageable
2. **Use clear file names**: `02-installation.md` not `02-stuff.md`
3. **Leave numbering gaps**: `01`, `05`, `10` allows insertions

### Writing Style

1. **Write in markdown**: Don't use HTML unless necessary
2. **Use semantic headings**: Proper hierarchy (H1 → H2 → H3)
3. **Keep paragraphs short**: Easier to read
4. **Use lists**: Break up dense content

### Images and Assets

1. **Create an assets folder**: `content/images/` or `content/assets/`
2. **Use relative paths**: `./images/diagram.png`
3. **Optimize images**: Don't use huge files
4. **Add alt text**: Describes images if they don't load

### Configuration

1. **Update version numbers**: When making significant changes
2. **Use descriptive titles**: Clear and professional
3. **Keep config simple**: Don't over-configure in MVP

### Building

1. **Build often**: Test as you write
2. **Review PDFs**: Always check the output
3. **Commit before major changes**: Easy to roll back

## Troubleshooting

### Config not found

```
Error: No mdpublisher.config.json found
```

**Solution**: Run `mdpublisher init` or create config manually.

### No content files

```
Error: No markdown files found in content directory
```

**Solution**: Add `.md` files to your content directory.

### Template not found

```
Error: Template not found: custom
```

**Solution**: Use `"template": "default"` in config (only template available in MVP).

### PDF generation fails

```
Error generating PDF
```

**Solution**:

- Check if you have enough disk space
- Verify markdown is valid
- Try with simpler content to isolate issue

## Next Steps

- Write your content in markdown files
- Build frequently to see results
- Iterate on styling (future: custom templates)
- Version control your work with Git
- Share your generated PDFs!
