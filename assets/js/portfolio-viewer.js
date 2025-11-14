'use strict';

/**
 * Portfolio PDF Viewer
 * 
 * This script handles displaying PDF portfolios from local files or S3.
 * 
 * To add your PDFs:
 * 
 * OPTION 1: Local PDFs (Recommended for simplicity)
 * 1. Place your PDF files in the assets/pdfs/ directory
 * 2. Update the PDF_LIST array below with relative paths
 * 
 * OPTION 2: S3 PDFs
 * 1. Upload your PDF files to an S3 bucket
 * 2. Make the bucket/objects publicly accessible OR use signed URLs
 * 3. Update the PDF_LIST array below with your S3 URLs
 */

// ============================================
// CONFIGURATION: Add your PDF portfolios here
// ============================================
const PDF_LIST = [
  // Example: Local PDF files (place PDFs in assets/pdfs/ directory)
  {
    title: "My Portfolio 2025",
    description: "Complete portfolio showcasing my work",
    url: "./assets/pdfs/portfolio-2025.pdf"
  },
  // {
  //   title: "Project Showcase",
  //   description: "Collection of my best projects",
  //   url: "./assets/pdfs/project-showcase.pdf"
  // },
  
  // Example: S3 PDFs (if using AWS S3)
  // {
  //   title: "My Portfolio 2024",
  //   description: "Complete portfolio showcasing my work",
  //   url: "https://your-bucket-name.s3.amazonaws.com/portfolio-2024.pdf"
  // },
];

// ============================================
// Initialize the portfolio viewer
// ============================================
document.addEventListener('DOMContentLoaded', function() {
  const pdfList = document.getElementById('pdfList');
  const pdfViewerModal = document.getElementById('pdfViewerModal');
  const pdfViewerIframe = document.getElementById('pdfViewerIframe');
  const pdfViewerTitle = document.getElementById('pdfViewerTitle');
  const pdfViewerClose = document.getElementById('pdfViewerClose');

  // Render PDF list
  if (PDF_LIST.length === 0) {
    pdfList.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--light-gray);">
        <ion-icon name="document-text-outline" style="font-size: 60px; margin-bottom: 20px; color: var(--orange-yellow-crayola);"></ion-icon>
        <h3 style="color: var(--white-2); margin-bottom: 10px;">No Portfolios Configured</h3>
        <p>Please add your PDF portfolios to the PDF_LIST in portfolio-viewer.js</p>
        <p style="margin-top: 10px; font-size: var(--fs-7); color: var(--light-gray-70);">
          <strong>Local PDFs:</strong> Place PDFs in assets/pdfs/ and use paths like "./assets/pdfs/your-file.pdf"<br>
          <strong>S3 PDFs:</strong> See S3_SETUP.md for instructions on using AWS S3
        </p>
      </div>
    `;
    return;
  }

  // Create PDF items
  PDF_LIST.forEach((pdf, index) => {
    const pdfItem = document.createElement('div');
    pdfItem.className = 'pdf-item';
    pdfItem.setAttribute('data-pdf-url', pdf.url);
    pdfItem.setAttribute('data-pdf-title', pdf.title);
    
    pdfItem.innerHTML = `
      <div class="pdf-icon">
        <ion-icon name="document-text-outline"></ion-icon>
      </div>
      <h3 class="pdf-title">${pdf.title}</h3>
      <p class="pdf-description">${pdf.description || ''}</p>
    `;

    // Add click event to open PDF
    pdfItem.addEventListener('click', function() {
      openPDFViewer(pdf.url, pdf.title);
    });

    pdfList.appendChild(pdfItem);
  });

  // Close modal when close button is clicked
  pdfViewerClose.addEventListener('click', function() {
    closePDFViewer();
  });

  // Close modal when clicking outside the viewer
  pdfViewerModal.addEventListener('click', function(e) {
    if (e.target === pdfViewerModal) {
      closePDFViewer();
    }
  });

  // Close modal with Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && pdfViewerModal.classList.contains('active')) {
      closePDFViewer();
    }
  });

  /**
   * Open PDF viewer modal
   */
  function openPDFViewer(url, title) {
    pdfViewerTitle.textContent = title;
    pdfViewerIframe.src = url;
    pdfViewerModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }

  /**
   * Close PDF viewer modal
   */
  function closePDFViewer() {
    pdfViewerModal.classList.remove('active');
    pdfViewerIframe.src = ''; // Clear iframe to stop loading
    document.body.style.overflow = ''; // Restore scrolling
  }
});

