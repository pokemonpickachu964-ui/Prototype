import { useState } from 'react';
import { FormField } from './FormField';
import { Icon } from './Icon';

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  required?: boolean;
  autoComplete?: string;
  name: string;
  placeholder?: string;
}

/**
 * Password input with a show/hide visibility toggle.
 * The toggle is a real button with an accessible name; the field keeps
 * the same aria-invalid/describedby wiring as other form fields.
 */
export function PasswordField({
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  required,
  autoComplete,
  name,
  placeholder,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField label={label} required={required} error={error} hint={hint} htmlFor={name}>
      {({ id, describedBy }) => (
        <div className="password-wrap">
          <input
            id={id}
            name={name}
            data-field={name}
            className="form-input password-input"
            type={visible ? 'text' : 'password'}
            autoComplete={autoComplete}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            aria-invalid={!!error}
            aria-describedby={describedBy}
          />
          <button
            type="button"
            className="password-toggle"
            aria-pressed={visible}
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible((v) => !v)}
          >
            <Icon name={visible ? 'eyeOff' : 'eye'} size={19} />
          </button>
        </div>
      )}
    </FormField>
  );
}
