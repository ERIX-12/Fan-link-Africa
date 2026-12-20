'use client';

import { useState } from 'react';

type PasswordInputProps = {
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  minLength?: number;
  required?: boolean;
  placeholder?: string;
  id?: string;
};

export function PasswordInput({ value, onChange, autoComplete, minLength, required = true, placeholder, id }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="password-input-wrap">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        minLength={minLength}
        required={required}
        placeholder={placeholder}
      />
      <button
        className="password-visibility"
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
      >
        {visible ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 9 5.2 9 7a9.8 9.8 0 01-3.1 4.1M6.2 6.2C4.1 7.5 3 10 3 12c0 1.8 3.8 7 9 7 1 0 2-.2 2.9-.6" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.2-7 9-7 9 7 9 7-3.2 7-9 7-9-7-9-7z" /><circle cx="12" cy="12" r="2.5" /></svg>
        )}
      </button>
    </span>
  );
}
