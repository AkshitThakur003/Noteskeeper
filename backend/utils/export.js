const { jsPDF } = require('jspdf');

/**
 * Export note to PDF
 * @param {Object} note - Note object
 * @returns {Buffer} - PDF buffer
 */
exports.exportToPDF = async (note) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(18);
  doc.text(note.title || 'Untitled Note', 20, 20);
  
  // Add metadata
  doc.setFontSize(10);
  const metadata = [
    `Created: ${new Date(note.createdAt).toLocaleDateString()}`,
    note.tags && note.tags.length > 0 ? `Tags: ${note.tags.join(', ')}` : '',
  ].filter(Boolean).join(' | ');
  doc.text(metadata, 20, 30);
  
  // Add content (strip HTML for PDF)
  const textContent = note.content
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
  
  // Split text into lines that fit the page
  const lines = doc.splitTextToSize(textContent, 170);
  let y = 40;
  
  lines.forEach((line) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 20, y);
    y += 7;
  });
  
  return doc.output('arraybuffer');
};

/**
 * Export note to Markdown
 * @param {Object} note - Note object
 * @returns {String} - Markdown string
 */
exports.exportToMarkdown = (note) => {
  let markdown = `# ${note.title || 'Untitled Note'}\n\n`;
  
  // Add metadata
  markdown += `**Created:** ${new Date(note.createdAt).toLocaleDateString()}\n`;
  if (note.tags && note.tags.length > 0) {
    markdown += `**Tags:** ${note.tags.map(tag => `#${tag}`).join(' ')}\n`;
  }
  markdown += '\n---\n\n';
  
  // Convert HTML to Markdown (basic conversion)
  let content = note.content
    .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
    .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
    .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
    .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
    .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '') // Remove remaining HTML tags
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
  
  markdown += content;
  
  return markdown;
};

