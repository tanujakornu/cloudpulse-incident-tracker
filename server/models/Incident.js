import mongoose from 'mongoose';

export const SEVERITY_LEVELS = ['Low', 'Medium', 'High', 'Critical'];
export const STATUS_VALUES = ['Open', 'Investigating', 'Resolved'];

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required.'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long.'],
      maxlength: [100, 'Title cannot exceed 100 characters.'],
    },
    service: {
      type: String,
      required: [true, 'Affected microservice name is required.'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters long.'],
      maxlength: [60, 'Service name cannot exceed 60 characters.'],
    },
    severity: {
      type: String,
      required: [true, 'Severity level is required.'],
      enum: {
        values: SEVERITY_LEVELS,
        message: 'Severity must be one of: Low, Medium, High, Critical.',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: [true, 'Incident status is required.'],
      enum: {
        values: STATUS_VALUES,
        message: 'Status must be one of: Open, Investigating, Resolved.',
      },
      default: 'Open',
    },
    description: {
      type: String,
      required: [true, 'Incident description is required.'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long.'],
      maxlength: [2000, 'Description cannot exceed 2000 characters.'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexes for common dashboard filters and newest-first sorting
incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });

// Customize JSON serialization to expose clean fields
incidentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

const Incident = mongoose.model('Incident', incidentSchema);

export default Incident;
