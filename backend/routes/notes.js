const express = require('express');
const crypto = require('crypto');
const { protect } = require('../middleware/auth');
const Note = require('../models/Note');
const User = require('../models/User');

const router = express.Router();

// All routes in this file are protected
router.use(protect);

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { title, content, color, tags, pinned, isTemplate, templateName } = req.body;

    const note = await Note.create({
      title: title || 'Untitled',
      content: content || '',
      color: color || '#ffffff',
      tags: tags || [],
      pinned: pinned || false,
      createdBy: req.user._id,
      isTemplate: isTemplate || false,
      templateName: templateName || null,
    });

    res.status(201).json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create note',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   GET /api/notes
// @desc    Get all user notes with filters and pagination
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { search, tags, archived, trashed, pinned, page = 1, limit = 20, shared } = req.query;

    // Build query
    const query = {
      $or: [
        { createdBy: req.user._id },
        { 'sharedWith.user': req.user._id },
      ],
    };

    // Filter by archived/trashed
    if (archived === 'true') {
      query.archived = true;
      query.trashed = false;
    } else if (trashed === 'true') {
      query.trashed = true;
    } else {
      // Default: show active notes (not archived, not trashed)
      query.archived = false;
      query.trashed = false;
    }

    // Filter by pinned (if specified)
    if (pinned === 'true') {
      query.pinned = true;
    }

    // Filter shared notes only
    if (shared === 'true') {
      query['sharedWith.user'] = req.user._id;
      query.createdBy = { $ne: req.user._id };
    }

    // Search by title or content
    if (search) {
      query.$and = [
        {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { content: { $regex: search, $options: 'i' } },
          ],
        },
      ];
    }

    // Filter by tags
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      query.tags = { $in: tagArray };
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Get total count
    const total = await Note.countDocuments(query);

    // Get notes with pagination
    let notes = await Note.find(query)
      .sort({ pinned: -1, order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'name email')
      .populate('sharedWith.user', 'name email')
      .lean();

    res.json({
      success: true,
      count: notes.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'An error occurred while fetching notes',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   GET /api/notes/templates
// @desc    Get all note templates
// @access  Private
router.get('/templates', async (req, res) => {
  try {
    const templates = await Note.find({
      isTemplate: true,
      $or: [
        { createdBy: req.user._id },
        { isPublic: true },
      ],
    })
      .select('title content color tags templateName')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: templates.length,
      data: templates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch templates',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   GET /api/notes/reminders
// @desc    Get notes with upcoming reminders
// @access  Private
router.get('/reminders', async (req, res) => {
  try {
    const now = new Date();
    const notes = await Note.find({
      createdBy: req.user._id,
      'reminder.date': { $gte: now },
      'reminder.notified': false,
      trashed: false,
    })
      .sort({ 'reminder.date': 1 })
      .lean();

    res.json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch reminders',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   GET /api/notes/stats
// @desc    Get notes statistics
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user._id;

    const total = await Note.countDocuments({
      $or: [
        { createdBy: userId },
        { 'sharedWith.user': userId },
      ],
      trashed: false,
    });

    const pinned = await Note.countDocuments({
      createdBy: userId,
      pinned: true,
      archived: false,
      trashed: false,
    });

    const archived = await Note.countDocuments({
      createdBy: userId,
      archived: true,
      trashed: false,
    });

    // Get notes by tags
    const notes = await Note.find({
      $or: [
        { createdBy: userId },
        { 'sharedWith.user': userId },
      ],
      trashed: false,
    }).select('tags');

    const tagsCount = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        tagsCount[tag] = (tagsCount[tag] || 0) + 1;
      });
    });

    const tagsData = Object.entries(tagsCount)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Top 10 tags

    res.json({
      success: true,
      data: {
        total,
        pinned,
        archived,
        tags: tagsData,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch statistics',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   PATCH /api/notes/:id
// @desc    Update a note
// @access  Private
router.patch('/:id', async (req, res) => {
  try {
    const { title, content, color, tags, pinned, archived, trashed, reminder } = req.body;

    let note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership or shared access
    const isOwner = note.createdBy.toString() === req.user._id.toString();
    const sharedAccess = note.sharedWith.find(
      s => s.user.toString() === req.user._id.toString() && s.permission === 'write'
    );

    if (!isOwner && !sharedAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this note',
      });
    }

    // Update fields
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (color !== undefined) note.color = color;
    if (tags !== undefined) note.tags = tags;
    if (pinned !== undefined && isOwner) note.pinned = pinned;
    if (archived !== undefined && isOwner) note.archived = archived;
    if (trashed !== undefined && isOwner) note.trashed = trashed;
    if (reminder !== undefined) note.reminder = reminder;

    await note.save();

    res.json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'An error occurred',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   PATCH /api/notes/:id/pin
// @desc    Toggle pin status
// @access  Private
router.patch('/:id/pin', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this note',
      });
    }

    note.pinned = !note.pinned;
    await note.save();

    res.json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'An error occurred',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   PATCH /api/notes/:id/archive
// @desc    Move note to archive or restore from archive
// @access  Private
router.patch('/:id/archive', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this note',
      });
    }

    note.archived = !note.archived;
    if (note.archived) {
      note.pinned = false; // Unpin when archiving
    }
    await note.save();

    res.json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'An error occurred',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   PATCH /api/notes/:id/trash
// @desc    Move note to trash or restore from trash
// @access  Private
router.patch('/:id/trash', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this note',
      });
    }

    note.trashed = !note.trashed;
    if (note.trashed) {
      note.pinned = false; // Unpin when trashing
      note.archived = false; // Unarchive when trashing
    }
    await note.save();

    res.json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'An error occurred',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   PATCH /api/notes/:id/share
// @desc    Share note with users
// @access  Private
router.patch('/:id/share', async (req, res) => {
  try {
    const { userIds, permission = 'read', isPublic = false } = req.body;

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to share this note',
      });
    }

    // Add users to sharedWith
    if (userIds && Array.isArray(userIds)) {
      for (const userId of userIds) {
        // Check if user exists
        const user = await User.findById(userId);
        if (!user) continue;

        // Remove if already shared
        note.sharedWith = note.sharedWith.filter(
          s => s.user.toString() !== userId.toString()
        );

        // Add with new permission
        note.sharedWith.push({
          user: userId,
          permission,
          addedAt: new Date(),
        });
      }
    }

    // Set public sharing
    note.isPublic = isPublic;
    if (isPublic && !note.shareToken) {
      note.shareToken = crypto.randomBytes(32).toString('hex');
    } else if (!isPublic) {
      note.shareToken = null;
    }

    await note.save();

    res.json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to share note',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   GET /api/notes/shared/:token
// @desc    Get public shared note by token
// @access  Public
router.get('/shared/:token', async (req, res) => {
  try {
    const note = await Note.findOne({
      shareToken: req.params.token,
      isPublic: true,
    })
      .populate('createdBy', 'name')
      .lean();

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Shared note not found',
      });
    }

    res.json({
      success: true,
      data: note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch shared note',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   PATCH /api/notes/reorder
// @desc    Update order of pinned notes
// @access  Private
router.patch('/reorder', async (req, res) => {
  try {
    const { noteIds } = req.body; // Array of note IDs in new order

    if (!Array.isArray(noteIds)) {
      return res.status(400).json({
        success: false,
        message: 'noteIds must be an array',
      });
    }

    // Update order for each note
    const updatePromises = noteIds.map((noteId, index) => {
      return Note.findOneAndUpdate(
        { _id: noteId, createdBy: req.user._id },
        { order: index },
        { new: true }
      );
    });

    await Promise.all(updatePromises);

    res.json({
      success: true,
      message: 'Notes reordered successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'An error occurred',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

// @route   DELETE /api/notes/:id
// @desc    Permanently delete a note
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    // Check ownership
    if (note.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this note',
      });
    }

    await Note.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Note deleted permanently',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'An error occurred',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

module.exports = router;
