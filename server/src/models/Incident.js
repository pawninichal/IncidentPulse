const mongoose = require('mongoose');

const timelineEntrySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['note', 'action', 'status_change', 'mitigation'],
      default: 'note',
    },
    author: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    message: {
      type: String,
      required: [true, 'Timeline message is required'],
      trim: true,
      maxlength: 1000,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    incidentKey: {
      type: String,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [4, 'Title must be at least 4 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
      minlength: [10, 'Summary must be at least 10 characters'],
      maxlength: [2000, 'Summary cannot exceed 2000 characters'],
    },
    service: {
      type: String,
      required: [true, 'Affected service is required'],
      trim: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    environment: {
      type: String,
      enum: {
        values: ['production', 'staging', 'development'],
        message: 'Environment must be production, staging, or development',
      },
      default: 'production',
    },
    severity: {
      type: String,
      enum: {
        values: ['critical', 'high', 'medium', 'low'],
        message: 'Severity must be critical, high, medium, or low',
      },
      default: 'high',
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'investigating', 'monitoring', 'resolved'],
        message: 'Status must be open, investigating, monitoring, or resolved',
      },
      default: 'open',
    },
    assignee: {
      type: String,
      trim: true,
      default: 'Unassigned',
      maxlength: [80, 'Assignee cannot exceed 80 characters'],
    },
    reporter: {
      type: String,
      required: [true, 'Reporter is required'],
      trim: true,
      maxlength: [80, 'Reporter cannot exceed 80 characters'],
    },
    runbook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Runbook',
      default: null,
    },
    rootCause: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Root cause cannot exceed 2000 characters'],
    },
    preventionNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Prevention notes cannot exceed 2000 characters'],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

incidentSchema.virtual('resolutionMinutes').get(function getResolutionMinutes() {
  if (!this.resolvedAt || !this.createdAt) return null;
  const diffMs = this.resolvedAt.getTime() - this.createdAt.getTime();
  return Math.max(1, Math.round(diffMs / 60000));
});

incidentSchema.pre('validate', function generateIncidentKey(next) {
  if (!this.incidentKey) {
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    const stamp = Date.now().toString(36).slice(-4).toUpperCase();
    this.incidentKey = `INC-${stamp}${suffix}`;
  }
  next();
});

incidentSchema.index({ status: 1, severity: 1, environment: 1, createdAt: -1 });
incidentSchema.index({ title: 'text', summary: 'text', service: 'text', incidentKey: 'text' });

module.exports = mongoose.model('Incident', incidentSchema);

