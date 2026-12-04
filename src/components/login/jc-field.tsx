'use client'

type JcFieldProps = {
  id: string
  label: string
  type?: string
  placeholder?: string
  value: string
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  autoComplete?: string
  required?: boolean
}

/**
 * Underline-style field with the signature emerald field-line sweep
 * on focus (see `.jc-field` in globals.css).
 */
export function JcField({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  autoComplete,
  required,
}: JcFieldProps) {
  return (
    <div className="jc-field">
      <label htmlFor={id} className="jc-field-label">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
        className="jc-field-input"
      />
      <span className="jc-field-line" aria-hidden="true" />
    </div>
  )
}
