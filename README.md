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

## Current Features (MVP)

- ✅ CLI tool for project management
- ✅ Project-based workflow with config files
- ✅ Automatic content discovery from markdown files
- ✅ PDF generation with professional styling
- ✅ Default template with cover page
- ✅ Git-based versioning support
- ⏳ Web panel (future)
- ⏳ Multiple templates (future)
- ⏳ eBook formats (future)

## Quick Start

### Installation

```bash
# Install dependencies
bun install

# Build the CLI
bun run build
```

### Usage

```bash
# Initialize a new project
bun run dev init my-guide --name "My Awesome Guide"

# Build PDF from project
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
└── output/                   # Generated PDFs
    ├── guide.pdf            # A4 print version
    └── guide-mobile.pdf     # A5 mobile version
```

The config supports multiple output formats from the same content:

- Different page sizes (A4, A5, Letter, Legal)
- Custom margins
- Future: ePub, HTML formats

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
- Simple PDF generation
- Single default template

### Future Iterations

- Multiple template support (book, guide, course material)
- Special pages (cover, back cover, indexes)
- Multiple output formats (ePub, HTML)
- Web panel for visual editing
- Advanced styling and theming
- Image optimization
- Live preview
