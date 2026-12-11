// Labelled inputs with optional icon, hint and accessible error message
import { useId, useState } from 'react'

import { EyeIcon, EyeOffIcon } from './Icons'

// Error wins over hint; linked to the input via aria-describedby
function FieldMessage({ id, error, hint }) {
  if (error) {
    return (
      <p id={id} className="field-error" role="alert">
        {error}
      </p>
    )
  }
  if (!hint) return null
  return (
    <p id={id} className="field-hint">
      {hint}
    </p>
  )
}

export function TextField({ label, error, icon: Icon, hint, ...inputProps }) {
  const id = useId()
  const messageId = `${id}-msg`

  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className={`input-wrap ${Icon ? 'has-icon' : ''}`}>
        {Icon && <Icon className="input-icon" />}
        <input
          id={id}
          className="input"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error || hint ? messageId : undefined}
          {...inputProps}
        />
      </div>
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  )
}

// Password input with a show/hide toggle
export function PasswordField({ label, error, icon: Icon, hint, ...inputProps }) {
  const id = useId()
  const messageId = `${id}-msg`
  const [visible, setVisible] = useState(false)

  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className={`input-wrap ${Icon ? 'has-icon' : ''}`}>
        {Icon && <Icon className="input-icon" />}
        <input
          id={id}
          className="input"
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error || hint ? messageId : undefined}
          style={{ paddingRight: 46 }}
          {...inputProps}
        />
        <button
          type="button"
          className="icon-btn input-action"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  )
}

// Form-level error box
export function FormAlert({ children, icon: Icon }) {
  if (!children) return null
  return (
    <div className="form-alert" role="alert">
      {Icon && <Icon />}
      <span>{children}</span>
    </div>
  )
}
