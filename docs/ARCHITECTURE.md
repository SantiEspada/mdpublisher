# mdpublisher Architecture

## Overview

mdpublisher is a CLI tool that converts markdown content into PDF publications. The architecture follows a simple pipeline: **Markdown → HTML → PDF**.

## Tech Stack

### Core Technologies

- **Bun**: JavaScript runtime and package manager

  - Fast, modern alternative to Node.js
  - Native TypeScript support
  - Excellent performance for file I/O operations

- **TypeScript**: Type-safe development

  - Strict mode enabled for maximum safety
  - ES2022 target for modern JavaScript features
  - ESM modules for better compatibility

- **marked**: Markdown parser

  - Fast and reliable markdown to HTML conversion
  - Standards-compliant (CommonMark)
  - Extensible if needed in the future

- **puppeteer**: Headless browser for PDF generation

  - Chromium-based PDF rendering
  - Excellent CSS support for styling
  - Reliable page breaks and print layout

- **commander**: CLI framework
  - Simple command definition
  - Automatic help generation
  - Argument parsing and validation

## Architecture Diagram

```
User Input (Markdown Files)
         ↓
    Project Config
         ↓
   Content Discovery ──→ Read all .md files in order
         ↓
   Markdown Parser ──→ Convert to HTML (marked)
         ↓
  Template Injection ──→ Apply HTML template + CSS
         ↓
    PDF Generator ──→ Render with puppeteer
         ↓
   Output File (PDF)
```

## Core Components

### 1. Project Management (`src/core/project.ts`)

Handles project configuration and content discovery:

- **loadProjectConfig()**: Reads and validates `mdpublisher.config.json`
- **discoverContentFiles()**: Finds all markdown files in the content directory
- **extractOrder()**: Determines file order (numeric prefix or alphabetical)

Content files are automatically sorted by:

1. Numeric prefix (01-intro.md, 02-chapter.md)
2. Alphabetical order if no prefix exists

### 2. Markdown Processing (`src/core/markdown.ts`)

Converts markdown to HTML:

- Combines all content files with separators
- Parses markdown using the `marked` library
- Injects content into HTML template
- Escapes metadata fields for security

### 3. Template System (`src/core/template.ts`)

Simple template loading:

- Templates stored in `templates/` directory
- Uses placeholder syntax: `{{title}}`, `{{content}}`, etc.
- Currently supports one template (default)
- Extensible for future template support

### 4. PDF Generation (`src/core/pdf.ts`)

Converts HTML to PDF using puppeteer:

- Launches headless Chromium
- Sets A4 page format
- Configures margins (20mm all sides)
- Ensures background colors print
- Waits for all resources to load

### 5. CLI Commands (`src/commands/`)

Two main commands:

#### `init`

- Creates project structure
- Generates default config
- Creates sample content file
- Sets up .gitignore for output

#### `build`

- Validates project structure
- Loads configuration
- Discovers and reads content
- Generates PDF output

## Data Flow

### Config File → PDF Pipeline

1. **Read Config**: Load `mdpublisher.config.json`

   ```json
   {
     "title": "Guide Title",
     "content": { "source": "./content" },
     "output": { "filename": "guide.pdf" }
   }
   ```

2. **Discover Content**: Read all `.md` files from content directory

   ```
   content/
   ├── 01-intro.md
   ├── 02-chapter.md
   └── 03-conclusion.md
   ```

3. **Convert to HTML**: Combine and parse markdown

   ```
   Markdown → marked.parse() → HTML fragments
   ```

4. **Apply Template**: Inject into HTML template

   ```
   template.html + content HTML → final HTML
   ```

5. **Generate PDF**: Render with puppeteer
   ```
   HTML → Chromium rendering → PDF file
   ```

## Design Decisions

### Why Bun over Node.js?

- Faster startup and execution
- Native TypeScript support (no build step needed for development)
- Better developer experience
- Modern standard library

### Why puppeteer for PDF generation?

Alternatives considered:

- **PDFKit**: Code-based PDF generation
  - ❌ More complex for rich layouts
  - ❌ Limited CSS support
- **wkhtmltopdf**: HTML to PDF converter

  - ❌ Abandoned/unmaintained
  - ❌ Limited modern CSS support

- **puppeteer**: Headless browser
  - ✅ Full CSS3 support
  - ✅ Excellent typography rendering
  - ✅ Active maintenance
  - ✅ Same rendering as Chrome print
  - ⚠️ Heavier (includes Chromium)

For our use case (styled documents with good typography), puppeteer is the best choice.

### Why Git for versioning?

- Simple: Content is just files in a directory
- Familiar: Most developers already know Git
- Powerful: Full history, branching, merging
- Portable: Easy to backup and share
- No database setup required

The entire project (config + content) can be version controlled with standard Git workflows.

### File Ordering Strategy

Files are ordered by numeric prefix:

- `01-intro.md` → order 1
- `02-main.md` → order 2
- `10-conclusion.md` → order 10

This allows:

- Easy reordering (just rename files)
- Clear visual order in file explorer
- Flexible numbering (can leave gaps: 01, 02, 10, 20)

## Future Considerations

### Scalability

Current implementation is suitable for:

- ✅ Short guides (5-10 pages)
- ✅ Small books (up to ~100 pages)
- ⚠️ Large books (100+ pages) - may need optimization

For larger documents, consider:

- Streaming markdown parsing
- Chunked PDF generation
- Progress indicators
- Memory optimization

### Extension Points

The architecture is designed for future extensions:

1. **Multiple templates**: Template system can load any template by name
2. **Custom styling**: Templates are just HTML/CSS files
3. **Special pages**: Can be added as template features
4. **Output formats**: Abstract output generation interface
5. **Plugins**: Could add plugin system for custom processors

### Known Limitations

- No incremental builds (always rebuilds entire document)
- No live preview
- Single output format (PDF only)
- No advanced markdown features (footnotes, citations)
- No image optimization

These are acceptable for MVP but may need addressing later.

## Performance Characteristics

Typical build times (approximate):

- Project initialization: < 100ms
- Small guide (5 pages): 2-3 seconds
- Medium guide (20 pages): 3-5 seconds
- Large book (100 pages): 10-15 seconds

Most time is spent in puppeteer PDF rendering.

## Error Handling

Errors are handled at multiple levels:

1. **Config validation**: Missing or invalid config file
2. **File system**: Missing directories or files
3. **Markdown parsing**: Invalid markdown syntax (tolerant)
4. **PDF generation**: Rendering errors

All errors are logged clearly to help users debug issues.
