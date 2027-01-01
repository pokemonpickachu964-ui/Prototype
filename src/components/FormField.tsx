import { useId, type ReactNode } from 'react';
import { Icon } from './Icon';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: (ids: { id: string; describedBy?: string }) => ReactNode;
  className?: string;
}

/** Shared label / hint / error scaffolding with correct aria wiring. */
export function FormField({ label, htmlFor, required, error, hint, children, className = '' }: FormFieldProps) {
  const autoId = useId();
  const id = htmlFor || autoId.replace(/:/g, '');
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`form-field ${error ? 'form-field--error' : ''} ${className}`.trim()}>
      {htmlFor ? (
        <label htmlFor={id} className="form-label">
          {label}
          {required && (
            <span className="form-label__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      ) : (
        <span className="form-label" id={`${id}-label`}>
          {label}
          {required && (
            <span className="form-label__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </span>
      )}
      {hint && (
        <p id={hintId} className="form-hint">
          {hint}
        </p>
      )}
      {children({ id, describedBy })}
      {error && (
        <p id={errorId} className="form-error" role="alert">
          <Icon name="alert" size={15} /> {error}
        </p>
      )}
    </div>
  );
}
