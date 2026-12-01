import { forwardRef, useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import './Input.css'

// Labeled input with optional password show/hide toggle and inline error.
const Input = forwardRef(function Input(
  { label, error, type = 'text', children, ...props },
  ref
) {
  const [showPassword, setShowPassword] = useState(false)
  const id = useId()
  const actualType = type === 'password' && showPassword ? 'text' : type
  return (
    <div className="input">
      {label && <label className="input__label" htmlFor={id}>{label}</label>}
      <div className="input__wrap">
        <input
          ref={ref}
          id={id}
          className={`input__field${error ? ' input__field--error' : ''}`}
          type={actualType}
          aria-invalid={!!error}
          {...props}
        />
        {type === 'password' && (
          <button
            type="button"
            className="input__toggle"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((v) => !v)}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <p className="input__error" role="alert">{error}</p>}
      {children}
    </div>
  )
})

export default Input
