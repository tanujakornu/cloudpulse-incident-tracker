import { Router } from 'express';
import mongoose from 'mongoose';
import Incident, { SEVERITY_LEVELS, STATUS_VALUES } from '../models/Incident.js';

const router = Router();

/**
 * Helper to create an HTTP error object handled by errorHandler middleware.
 */
function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

/**
 * Validates that a route :id parameter is a valid MongoDB ObjectId.
 */
function assertValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(400, `Invalid incident ID: "${id}".`);
  }
}

/**
 * GET /api/incidents
 * Returns all incidents ordered newest-first.
 * Supports optional ?status= and ?severity= query filters.
 *
 * Hardening: strict query allow-list (status / severity only). Rejects
 * non-string or empty values, MongoDB operator chars ($ . [ ]), and any
 * unexpected query parameters. This blocks ?status[$ne]=Open style
 * NoSQL operator injection before it reaches Mongoose.
 */
// TODO (CodeZero Task 1): Review query filter sanitization, add strict payload allow-listing review, and consider optional rate limiting / pagination.
router.get('/', async (req, res, next) => {
  try {
    const { status, severity } = req.query;
    const filter = {};

    // Strict allow-list: only status and severity query params are permitted.
    const allowedQueryKeys = ['status', 'severity'];
    const unexpectedKeys = Object.keys(req.query).filter(
      (k) => !allowedQueryKeys.includes(k)
    );
    if (unexpectedKeys.length > 0) {
      throw createHttpError(
        400,
        `Invalid query parameters: ${unexpectedKeys.join(', ')}. Allowed: ${allowedQueryKeys.join(', ')}.`
      );
    }

    // Only plain strings survive; rejects objects ({$ne: ...}) and operator chars.
    if (
      typeof status === 'string' &&
      status.trim() !== '' &&
      !status.match(/[\$\.\\[\\]]/)
    ) {
      if (!STATUS_VALUES.includes(status)) {
        throw createHttpError(
          400,
          `Invalid status filter "${status}". Allowed values: ${STATUS_VALUES.join(', ')}.`
        );
      }
      filter.status = status;
    }

    if (
      typeof severity === 'string' &&
      severity.trim() !== '' &&
      !severity.match(/[\$\.\\[\\]]/)
    ) {
      if (!SEVERITY_LEVELS.includes(severity)) {
        throw createHttpError(
          400,
          `Invalid severity filter "${severity}". Allowed values: ${SEVERITY_LEVELS.join(', ')}.`
        );
      }
      filter.severity = severity;
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/incidents/:id
 * Fetches a single incident by its MongoDB ObjectId.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const incident = await Incident.findById(id);
    if (!incident) {
      throw createHttpError(404, `Incident with ID "${id}" was not found.`);
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/incidents
 * Creates and persists a new incident record.
 *
 * Hardening: strict payload allow-list (title/service/severity/status/
 * description only), rejects non-string fields and empty-after-trim
 * values before they reach Mongoose. Unexpected keys are rejected with
 * a 400 rather than silently stored.
 */
router.post('/', async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const allowedFields = [
      'title',
      'service',
      'severity',
      'status',
      'description',
    ];

    const unexpectedKeys = Object.keys(body).filter(
      (k) => !allowedFields.includes(k)
    );
    if (unexpectedKeys.length > 0) {
      throw createHttpError(
        400,
        `Invalid payload fields: ${unexpectedKeys.join(', ')}. Allowed fields: ${allowedFields.join(', ')}.`
      );
    }

    const payload = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        const value = body[field];
        if (typeof value !== 'string') {
          throw createHttpError(
            400,
            `Field "${field}" must be a string, received ${typeof value}.`
          );
        }
        payload[field] = value.trim();
        if (payload[field] === '') {
          throw createHttpError(400, `Field "${field}" must not be empty.`);
        }
      }
    }

    payload.status = payload.status || 'Open';

    const incident = await Incident.create({
      title: payload.title,
      service: payload.service,
      severity: payload.severity,
      status: payload.status,
      description: payload.description,
    });

    res.status(201).json({
      success: true,
      message: 'Incident logged successfully.',
      data: incident,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/incidents/:id
 * Partially updates an existing incident with strict validation.
 */
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const allowedFields = ['title', 'service', 'severity', 'status', 'description'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body && Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      throw createHttpError(
        400,
        `No valid fields provided for update. Allowed fields: ${allowedFields.join(', ')}.`
      );
    }

    const updatedIncident = await Incident.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedIncident) {
      throw createHttpError(404, `Incident with ID "${id}" was not found.`);
    }

    res.status(200).json({
      success: true,
      message: 'Incident updated successfully.',
      data: updatedIncident,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/incidents/:id
 * Removes an incident record permanently.
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const deletedIncident = await Incident.findByIdAndDelete(id);

    if (!deletedIncident) {
      throw createHttpError(404, `Incident with ID "${id}" was not found.`);
    }

    res.status(200).json({
      success: true,
      message: 'Incident deleted successfully.',
      data: deletedIncident,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
