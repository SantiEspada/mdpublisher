# mdpublisher: tool to publish books and more from markdown sources

**Status**: MVP implementation (functional CLI)
**Main goal**: set the foundation for publishing (= generating artifacts to distribute) content from markdown sources

## Context and motivation

- We have a lot of content in rich/formatted text form (assimilable to markdown).
- We have in mind a future platform to categorise, publish and distribute this content.
- We want a way to produce high quality publication artifacts (books, course material, guides, ebooks, etc.) for later distribution.

## Tech stack

- **TypeScript**: Type-safe development
- **Bun**: Fast JavaScript runtime
- **marked**: Markdown parser
- **puppeteer**: PDF generation via HTML/CSS rendering
- **epub-gen-memory**: EPUB generation from HTML content (TypeScript)

## Current Features (MVP)

- ✅ CLI tool for project management
- ✅ **Quick mode**: instant A5 PDF from single markdown file
- ✅ Project-based workflow with config files
- ✅ Automatic content discovery from markdown files
- ✅ PDF generation with professional styling
- ✅ EPUB generation with table of contents
- ✅ HTML export with optional template
- ✅ Default template with cover page
- ✅ Git-based versioning support
- ⏳ Web panel (future)
- ⏳ Multiple templates (future)

## Quick Start

### Installation

```bash
# Install dependencies
bun install

# Build the CLI
bun run build
```

### Quick Mode (Single File)

For simple documents, use quick mode to instantly convert a markdown file to PDF:

```bash
# A5 format (default) - great for phones/tablets
mdpublisher --quick my-notes.md
mdpublisher -q my-notes.md

# A4 format - for printing
mdpublisher --quick my-notes.md --a4

# Custom output path/name
mdpublisher -q my-notes.md -o ./output/custom-name.pdf
mdpublisher -q my-notes.md --output report.pdf --a4
```

This will create `my-notes.pdf` in the same folder (or your custom path). Quick mode:

- **A5 format** by default (perfect for phones/tablets)
- **A4 format** with `--a4` flag (for printing)
- **Custom output** with `-o, --output` flag
- **No cover page** - content starts immediately
- **No configuration needed** - just point to your .md file

### Project Mode (Full Control)

For books, guides, or multi-file projects:

```bash
# Initialize a new project
bun run dev init my-guide --name "My Awesome Guide"

# Build PDF or EPUB from project
bun run dev build my-guide

# Or use the example project
bun run dev build examples/sample-guide
```

### Project Structure

A typical mdpublisher project:

```
my-guide/
├── mdpublisher.config.json  # Project configuration
├── content/                  # Your markdown files
│   ├── 01-intro.md
│   ├── 02-main.md
│   └── 03-conclusion.md
└── output/                   # Generated files
    ├── guide.pdf            # A4 print version
    ├── guide-mobile.pdf     # A5 mobile version
    └── guide.epub           # EPUB ebook version
```

The config supports multiple output formats from the same content:

- **PDF**: Different page sizes (A4, A5, Letter, Legal), custom margins
- **EPUB**: Table of contents, custom CSS, cover images
- **HTML**: Standalone HTML files with optional template

### Configuration Example

Here's an example `mdpublisher.config.json` with both PDF and EPUB outputs:

```json
{
  "title": "My Guide",
  "author": "Author Name",
  "version": "1.0.0",
  "template": "default",
  "content": {
    "source": "./content",
    "order": "auto"
  },
  "outputs": [
    {
      "filename": "guide.pdf",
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
      "filename": "guide.epub",
      "path": "./output",
      "format": "epub",
      "epub": {
        "toc": true,
        "tocTitle": "Table of Contents"
      }
    },
    {
      "filename": "guide.html",
      "path": "./output",
      "format": "html"
    }
  ]
}
```

## Documentation

- **[Architecture](docs/ARCHITECTURE.md)**: Technical decisions and system design
- **[Project Structure](docs/PROJECT_STRUCTURE.md)**: How to organize your projects
- **[Troubleshooting](docs/TROUBLESHOOTING.md)**: Common issues and solutions
- **[Implementation Notes](docs/IMPLEMENTATION_NOTES.md)**: What's been built and status

## Example

See `examples/sample-guide/` for a complete example project (a mindfulness guide for educators).

## Roadmap

### Current (MVP)

- Basic CLI with init/build commands
- PDF generation with customizable page sizes
- EPUB generation with table of contents
- HTML export with optional template
- Single default template
- Unified HTML processing (generated once, used for all formats)

### Future Iterations

- Multiple template support (book, guide, course material)
- Special pages (cover, back cover, indexes)
- Web panel for visual editing
- Advanced styling and theming
- Image optimization
- Live preview
