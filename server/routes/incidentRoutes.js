import express from 'express';
import mongoose from 'mongoose';
import Incident from '../models/Incident.js';
const ALLOWED_SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const ALLOWED_STATUSES = ['Open', 'Investigating', 'Resolved'];
import { asyncHandler, createHttpError } from '../middleware/errorHandler.js';

const router = express.Router();

const ALLOWED_CREATE_FIELDS = ['title', 'service', 'severity', 'status', 'description'];
const ALLOWED_UPDATE_FIELDS = ['title', 'service', 'severity', 'status', 'description'];

function validatePayloadKeys(body, allowedKeys) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createHttpError(400, 'Request body must be a JSON object.', 'Invalid Payload');
  }
  const unknownKeys = Object.keys(body).filter((key) => !allowedKeys.includes(key));
  if (unknownKeys.length > 0) {
    throw createHttpError(
      400,
      `Unexpected field(s) in request body: ${unknownKeys.join(', ')}`,
      'Invalid Payload'
    );
  }
  for (const [key, val] of Object.entries(body)) {
    if (val !== undefined && typeof val !== 'string') {
      throw createHttpError(400, `Field "${key}" must be a string.`, 'Invalid Payload');
    }
  }
}

// GET /api/incidents — List incidents with optional status & severity filters
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, severity } = req.query;
    const filter = {};

    if (status !== undefined && status !== '' && status !== 'All') {
      if (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status)) {
        throw createHttpError(400, `Invalid status filter: "${status}".`, 'Invalid Query');
      }
      filter.status = status;
    }

    if (severity !== undefined && severity !== '' && severity !== 'All') {
      if (typeof severity !== 'string' || !ALLOWED_SEVERITIES.includes(severity)) {
        throw createHttpError(400, `Invalid severity filter: "${severity}".`, 'Invalid Query');
      }
      filter.severity = severity;
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  })
);

// GET /api/incidents/:id — Fetch a single incident by ID
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw createHttpError(400, 'Invalid incident ID format.', 'Invalid Identifier');
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      throw createHttpError(404, 'Incident not found.', 'Not Found');
    }

    res.status(200).json({ success: true, data: incident });
  })
);

// POST /api/incidents — Create a new incident
router.post(
  '/',
  asyncHandler(async (req, res) => {
    validatePayloadKeys(req.body, ALLOWED_CREATE_FIELDS);
    const incident = await Incident.create(req.body);
    res.status(201).json({ success: true, data: incident });
  })
);

// PATCH /api/incidents/:id — Update an existing incident
router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw createHttpError(400, 'Invalid incident ID format.', 'Invalid Identifier');
    }

    validatePayloadKeys(req.body, ALLOWED_UPDATE_FIELDS);
    if (Object.keys(req.body).length === 0) {
      throw createHttpError(400, 'Update payload cannot be empty.', 'Invalid Payload');
    }

    const updated = await Incident.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw createHttpError(404, 'Incident not found.', 'Not Found');
    }

    res.status(200).json({ success: true, data: updated });
  })
);

// DELETE /api/incidents/:id — Delete an incident
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw createHttpError(400, 'Invalid incident ID format.', 'Invalid Identifier');
    }

    const deleted = await Incident.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw createHttpError(404, 'Incident not found.', 'Not Found');
    }

    res.status(200).json({ success: true, data: {} });
  })
);

export default router;

