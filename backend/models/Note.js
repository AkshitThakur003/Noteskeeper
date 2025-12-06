const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  content: {
    type: String,
    default: '',
  },
  color: {
    type: String,
    default: '#ffffff',
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please provide a valid hex color'],
  },
  tags: {
    type: [String],
    default: [],
  },
  pinned: {
    type: Boolean,
    default: false,
  },
  archived: {
    type: Boolean,
    default: false,
  },
  trashed: {
    type: Boolean,
    default: false,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  order: {
    type: Number,
    default: 0,
  },
  // Sharing and collaboration
  sharedWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    permission: {
      type: String,
      enum: ['read', 'write'],
      default: 'read',
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  isPublic: {
    type: Boolean,
    default: false,
  },
  shareToken: {
    type: String,
    unique: true,
    sparse: true,
    // unique: true automatically creates an index, no need to add index: true
  },
  // Templates
  isTemplate: {
    type: Boolean,
    default: false,
  },
  templateName: {
    type: String,
    trim: true,
  },
  // Reminders
  reminder: {
    date: Date,
    notified: {
      type: Boolean,
      default: false,
    },
  },
}, {
  timestamps: true,
});

// Index for efficient queries
noteSchema.index({ createdBy: 1, pinned: -1, order: 1 });
noteSchema.index({ createdBy: 1, archived: 1, trashed: 1 });
noteSchema.index({ createdBy: 1, tags: 1 });
// shareToken index is created automatically by unique: true, no need to duplicate
noteSchema.index({ 'sharedWith.user': 1 });
noteSchema.index({ isTemplate: 1 });
noteSchema.index({ 'reminder.date': 1, 'reminder.notified': 1 });

module.exports = mongoose.model('Note', noteSchema);

