const express = require('express');
const { protect } = require('../middleware/auth');
const Note = require('../models/Note');
const { exportToPDF, exportToMarkdown } = require('../utils/export');

const router = express.Router();

// All routes in this file are protected
router.use(protect);

// @route   GET /api/export/notes/:id/pdf
// @desc    Export note as PDF
// @access  Private
router.get('/notes/:id/pdf', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check access
    const isOwner = note.createdBy.toString() === req.user._id.toString();
    const hasAccess = note.sharedWith.some(
      s => s.user.toString() === req.user._id.toString()
    ) || note.isPublic;

    if (!isOwner && !hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to export this note',
      });
    }

    const pdfBuffer = await exportToPDF(note);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${note.title || 'note'}.pdf"`);
    res.send(Buffer.from(pdfBuffer));
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to export note as PDF',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   GET /api/export/notes/:id/markdown
// @desc    Export note as Markdown
// @access  Private
router.get('/notes/:id/markdown', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check access
    const isOwner = note.createdBy.toString() === req.user._id.toString();
    const hasAccess = note.sharedWith.some(
      s => s.user.toString() === req.user._id.toString()
    ) || note.isPublic;

    if (!isOwner && !hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to export this note',
      });
    }

    const markdown = exportToMarkdown(note);

    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="${note.title || 'note'}.md"`);
    res.send(markdown);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to export note as Markdown',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

module.exports = router;

