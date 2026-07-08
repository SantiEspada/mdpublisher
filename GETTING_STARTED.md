# Getting Started with mdpublisher

## Installation

```bash
git clone https://github.com/SantiEspada/mdpublisher.git
cd mdpublisher
bun install
```

The postinstall script will automatically download Chromium for PDF generation.

## Quick Test

Try building the example project:

```bash
bun run dev build examples/sample-guide
```

This will generate:

```
examples/sample-guide/output/guia-mindfulness-educadores.pdf
```

## Creating Your First Project

### 1. Initialize a new project

```bash
bun run dev init mi-guia --name "Mi Primera Guía"
```

This creates:

```
mi-guia/
├── mdpublisher.config.json
├── content/
│   └── 01-intro.md (sample content)
└── output/
```

### 2. Edit your content

Open `mi-guia/content/` and:

- Edit `01-intro.md`
- Add more markdown files: `02-capitulo.md`, `03-conclusion.md`, etc.

**Tip**: Use numeric prefixes (01-, 02-, 03-) to control the order.

### 3. Configure your project

Edit `mdpublisher.config.json`:

```json
{
  "title": "Tu Título Aquí",
  "author": "Tu Nombre",
  "version": "1.0.0",
  "template": "default",
  "content": {
    "source": "./content",
    "order": "auto"
  },
  "output": {
    "filename": "mi-guia.pdf",
    "path": "./output"
  }
}
```

### 4. Build your PDF

```bash
bun run dev build mi-guia
```

Your PDF will be in `mi-guia/output/mi-guia.pdf`

## Markdown Tips

mdpublisher supports all standard markdown:

```markdown
# Capítulo Principal (H1 crea nueva página)

## Sección (H2)

Texto normal con **negrita** y _cursiva_.

- Lista item 1
- Lista item 2

1. Numerada 1
2. Numerada 2

> Cita o nota importante

\`\`\`javascript
// Código con sintaxis
function ejemplo() {
return "Hola";
}
\`\`\`

![Descripción](./ruta/imagen.png)

[Enlace](https://example.com)
```

## Version Control with Git

Recommended setup:

```bash
cd mi-guia
git init
git add .
git commit -m "Initial content"

# When you make changes
git add content/
git commit -m "Updated chapter 2"
git tag v1.0.0  # Tag releases
```

Add to `.gitignore`:

```
output/
node_modules/
.DS_Store
```

## Development Workflow

1. **Write**: Create/edit markdown files in `content/`
2. **Build**: Run `bun run dev build mi-guia`
3. **Review**: Open the generated PDF
4. **Iterate**: Make changes and rebuild
5. **Commit**: Save your work with Git

## Example Project

The `examples/sample-guide/` directory contains a complete example:

- **Topic**: Mindfulness guide for educators
- **Pages**: ~10 pages
- **Content**: 4 chapters with rich formatting
- **Features**: Lists, tables, blockquotes, emphasis

Study this example to see how to structure your own projects.

## Troubleshooting

If you encounter issues:

1. **Check the docs**: See `docs/TROUBLESHOOTING.md`
2. **Verify config**: Ensure `mdpublisher.config.json` is valid
3. **Check markdown**: Make sure files have `.md` extension
4. **Reinstall**: Try `rm -rf node_modules && bun install`

## Common Commands

```bash
# Initialize new project
bun run dev init my-project

# Build with custom name
bun run dev init my-project --name "Custom Title"

# Build PDF
bun run dev build my-project

# Build from current directory
bun run dev build .

# Type check
bun run type-check
```

## Next Steps

- Read **[docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)** for detailed project organization
- Read **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** for technical details
- Explore the example project for inspiration
- Start creating your own content!

## Need Help?

- Check `docs/TROUBLESHOOTING.md` for common issues
- Review `docs/PROJECT_STRUCTURE.md` for detailed guides
- Look at `examples/sample-guide/` for examples

---

**¡Feliz publicación!** 📚
