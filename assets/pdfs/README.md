# PDF Portfolios Directory

Place your PDF portfolio files in this directory.

## How to Add PDFs

1. Copy your PDF files into this `assets/pdfs/` directory
2. Open `assets/js/portfolio-viewer.js`
3. Find the `PDF_LIST` array
4. Add entries for each PDF:

```javascript
const PDF_LIST = [
  {
    title: "My Portfolio 2024",
    description: "Complete portfolio showcasing my work",
    url: "./assets/pdfs/portfolio-2024.pdf"
  },
  {
    title: "Project Showcase",
    description: "Collection of my best projects",
    url: "./assets/pdfs/project-showcase.pdf"
  },
];
```

## File Naming Tips

- Use lowercase letters and hyphens for file names (e.g., `portfolio-2024.pdf`)
- Avoid spaces in file names
- Keep file names descriptive but short

## Example

If you have a file named `my-portfolio.pdf` in this directory, your entry would be:

```javascript
{
  title: "My Portfolio",
  description: "My professional portfolio",
  url: "./assets/pdfs/my-portfolio.pdf"
}
```

