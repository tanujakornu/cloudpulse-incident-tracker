import { useState } from 'react';
import {
  INITIAL_FORM_STATE,
  SEVERITY_OPTIONS,
  SUGGESTED_SERVICES,
} from '../constants/incident.js';

/**
 * Validates incident fields before submitting to the backend API.
 * Mirrors Mongoose schema rules for immediate user feedback.
 */
function validateForm(values) {
  const errors = {};
  const title = values.title.trim();
  const service = values.service.trim();
  const description = values.description.trim();

  if (!title) {
    errors.title = 'Incident title is required.';
  } else if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  } else if (title.length > 100) {
    errors.title = 'Title cannot exceed 100 characters.';
  }

  if (!service) {
    errors.service = 'Affected microservice is required.';
  } else if (service.length < 2) {
    errors.service = 'Service name must be at least 2 characters.';
  } else if (service.length > 60) {
    errors.service = 'Service name cannot exceed 60 characters.';
  }

  if (!SEVERITY_OPTIONS.includes(values.severity)) {
    errors.severity = 'Please select a valid severity level.';
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < 10) {
    errors.description = 'Provide at least 10 characters explaining the impact or symptoms.';
  } else if (description.length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters.';
  }

  return errors;
}

export default function IncidentForm({ onCreate }) {
  const [formValues, setFormValues] = useState(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (submitError) setSubmitError('');
    if (successMessage) setSuccessMessage('');
  }

  function handleSeveritySelect(severity) {
    setFormValues((prev) => ({ ...prev, severity }));
    if (fieldErrors.severity) {
      setFieldErrors((prev) => ({ ...prev, severity: undefined }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setSuccessMessage('');

    const validationErrors = validateForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreate({
        title: formValues.title.trim(),
        service: formValues.service.trim(),
        severity: formValues.severity,
        description: formValues.description.trim(),
      });
      setFormValues(INITIAL_FORM_STATE);
      setFieldErrors({});
      setSuccessMessage('Incident logged and added to the active queue.');
    } catch (message) {
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="panel form-panel" aria-labelledby="log-incident-heading">
      <div className="panel-header">
        <div>
          <h2 id="log-incident-heading" className="panel-title">
            Log New Incident
          </h2>
          <p className="panel-subtitle">
            Report an outage, latency spike, or production bug for triage.
          </p>
        </div>
      </div>

      {submitError && (
        <div className="banner banner-error" role="alert">
          <span>{submitError}</span>
        </div>
      )}

      {successMessage && (
        <div className="banner banner-success" role="status">
          <span>{successMessage}</span>
        </div>
      )}

      <form className="incident-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <div className="label-row">
            <label htmlFor="incident-title">Incident Title</label>
            <span className="char-counter">{formValues.title.length}/100</span>
          </div>
          <input
            id="incident-title"
            name="title"
            type="text"
            placeholder="e.g. Payment gateway timeout spike"
            value={formValues.title}
            onChange={handleChange}
            maxLength={100}
            className={fieldErrors.title ? 'input-invalid' : ''}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'title-error' : undefined}
          />
          {fieldErrors.title && (
            <p id="title-error" className="field-error">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="incident-service">Affected Microservice</label>
          <input
            id="incident-service"
            name="service"
            type="text"
            list="service-suggestions"
            placeholder="e.g. payments-service"
            value={formValues.service}
            onChange={handleChange}
            maxLength={60}
            className={`mono-input ${fieldErrors.service ? 'input-invalid' : ''}`}
            aria-invalid={Boolean(fieldErrors.service)}
            aria-describedby={fieldErrors.service ? 'service-error' : undefined}
          />
          <datalist id="service-suggestions">
            {SUGGESTED_SERVICES.map((svc) => (
              <option key={svc} value={svc} />
            ))}
          </datalist>
          {fieldErrors.service && (
            <p id="service-error" className="field-error">
              {fieldErrors.service}
            </p>
          )}
        </div>

        <div className="form-field">
          <span className="field-label">Severity Level</span>
          <div className="severity-picker" role="radiogroup" aria-label="Severity level">
            {SEVERITY_OPTIONS.map((level) => {
              const isSelected = formValues.severity === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`severity-option severity-${level.toLowerCase()} ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  onClick={() => handleSeveritySelect(level)}
                >
                  {level}
                </button>
              );
            })}
          </div>
          {fieldErrors.severity && <p className="field-error">{fieldErrors.severity}</p>}
        </div>

        <div className="form-field">
          <div className="label-row">
            <label htmlFor="incident-description">Description &amp; Impact</label>
            <span className="char-counter">{formValues.description.length}/2000</span>
          </div>
          <textarea
            id="incident-description"
            name="description"
            rows={4}
            placeholder="Describe symptoms, error rates, affected regions, or recent deploys..."
            value={formValues.description}
            onChange={handleChange}
            maxLength={2000}
            className={fieldErrors.description ? 'input-invalid' : ''}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={fieldErrors.description ? 'description-error' : undefined}
          />
          {fieldErrors.description && (
            <p id="description-error" className="field-error">
              {fieldErrors.description}
            </p>
          )}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? 'Logging Incident...' : 'Log Incident'}
        </button>
      </form>
    </section>
  );
}
