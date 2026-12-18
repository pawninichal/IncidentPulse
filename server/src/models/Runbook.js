const mongoose = require('mongoose');

const runbookStepSchema = new mongoose.Schema(
  {
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    command: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
  },
  { _id: false }
);

const runbookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Runbook title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    service: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    category: {
      type: String,
      enum: ['infrastructure', 'database', 'networking', 'application', 'security'],
      default: 'application',
    },
    severityTarget: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      default: 'high',
    },
    estimatedMinutes: {
      type: Number,
      min: [1, 'Estimated time must be at least 1 minute'],
      max: [1440, 'Estimated time cannot exceed 1440 minutes'],
      default: 15,
    },
    owner: {
      type: String,
      required: [true, 'Runbook owner is required'],
      trim: true,
      maxlength: [80, 'Owner name cannot exceed 80 characters'],
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
      maxlength: [1000, 'Summary cannot exceed 1000 characters'],
    },
    steps: {
      type: [runbookStepSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one runbook step is required',
      },
    },
  },
  {
    timestamps: true,
  }
);

runbookSchema.index({ service: 1, category: 1 });
runbookSchema.index({ title: 'text', summary: 'text', service: 'text' });

module.exports = mongoose.model('Runbook', runbookSchema);

