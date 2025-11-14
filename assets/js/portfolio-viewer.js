'use strict';

/**
 * Portfolio Viewer
 * 
 * This script handles displaying PDF and PowerPoint portfolios from local files or S3.
 * 
 * Supported file types:
 * - PDF files (.pdf) - Direct iframe display
 * - PowerPoint files (.ppt, .pptx) - Microsoft Office Online Viewer
 * 
 * To add your portfolios:
 * 
 * OPTION 1: Local files (Recommended for simplicity)
 * 1. Place your files in the assets/pdfs/ directory
 * 2. Update the PDF_LIST array below with relative paths
 * 
 * OPTION 2: S3 files
 * 1. Upload your files to an S3 bucket
 * 2. Make the bucket/objects publicly accessible OR use signed URLs
 * 3. Update the PDF_LIST array below with your S3 URLs
 * 
 * Note: For PPT files, the file must be publicly accessible (S3 public URL) 
 * for Microsoft Office Online Viewer to work.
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
  const pdfViewerFullscreen = document.getElementById('pdfViewerFullscreen');

  // Render PDF list
  if (PDF_LIST.length === 0) {
    pdfList.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--light-gray);">
        <ion-icon name="document-text-outline" style="font-size: 60px; margin-bottom: 20px; color: var(--orange-yellow-crayola);"></ion-icon>
        <h3 style="color: var(--white-2); margin-bottom: 10px;">No Portfolios Configured</h3>
        <p>Please add your PDF portfolios to the PDF_LIST in portfolio-viewer.js</p>
        <p style="margin-top: 10px; font-size: var(--fs-7); color: var(--light-gray-70);">
          <strong>Local files:</strong> Place PDFs/PPTs in assets/pdfs/ and use paths like "./assets/pdfs/your-file.pdf"<br>
          <strong>Note:</strong> PPT files need to be publicly accessible (use S3 URLs) for Microsoft Office Viewer to work<br>
          <strong>S3 files:</strong> Use full S3 URLs for both PDFs and PPTs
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
    
    // Determine icon based on file type
    const fileType = getFileType(pdf.url);
    const iconName = fileType === 'ppt' ? 'document-outline' : 'document-text-outline';
    
    pdfItem.innerHTML = `
      <div class="pdf-icon">
        <ion-icon name="${iconName}"></ion-icon>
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

  // Toggle fullscreen when fullscreen button is clicked
  pdfViewerFullscreen.addEventListener('click', function() {
    toggleFullscreen();
  });

  // Update fullscreen icon when entering/exiting fullscreen
  document.addEventListener('fullscreenchange', function() {
    const icon = pdfViewerFullscreen.querySelector('ion-icon');
    if (document.fullscreenElement) {
      icon.setAttribute('name', 'contract-outline');
    } else {
      icon.setAttribute('name', 'expand-outline');
    }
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
    // Fullscreen toggle with F key
    if (e.key === 'f' || e.key === 'F') {
      if (pdfViewerModal.classList.contains('active')) {
        toggleFullscreen();
      }
    }
  });

  /**
   * Toggle fullscreen mode
   */
  function toggleFullscreen() {
    const container = document.querySelector('.pdf-viewer-container');
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(err => {
        console.log('Error attempting to enable fullscreen:', err);
        // Fallback: try webkit prefix for Safari
        if (container.webkitRequestFullscreen) {
          container.webkitRequestFullscreen();
        }
      });
    } else {
      document.exitFullscreen().catch(() => {
        // Fallback for Safari
        if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      });
    }
  }

  // Helper function to get file type (needs to be accessible)
  function getFileType(url) {
    const extension = url.split('.').pop().toLowerCase();
    if (extension === 'pdf') return 'pdf';
    if (extension === 'ppt' || extension === 'pptx') return 'ppt';
    return 'pdf';
  }

  /**
   * Get viewer URL based on file type
   */
  function getViewerUrl(url, fileType) {
    if (fileType === 'ppt') {
      // Microsoft Office Online Viewer requires publicly accessible URL
      // Convert relative URLs to absolute URLs for local files
      let absoluteUrl = url;
      if (url.startsWith('./') || url.startsWith('../')) {
        // Convert relative URL to absolute URL
        absoluteUrl = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '/') + url.replace(/^\.\//, '');
      }
      const encodedUrl = encodeURIComponent(absoluteUrl);
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodedUrl}`;
    }
    return url; // PDF files can be loaded directly
  }

  /**
   * Open portfolio viewer modal (supports PDF and PPT)
   */
  function openPDFViewer(url, title) {
    pdfViewerTitle.textContent = title;
    const fileType = getFileType(url);
    const viewerUrl = getViewerUrl(url, fileType);
    
    pdfViewerIframe.src = viewerUrl;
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

