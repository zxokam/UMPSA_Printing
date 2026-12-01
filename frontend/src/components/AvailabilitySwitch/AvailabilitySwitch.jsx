import './AvailabilitySwitch.css'

// Toggle switch for printing availability (green = online/available).
export default function AvailabilitySwitch({ checked, onChange, label, disabled }) {
  return (
    <label className={`avail-switch${disabled ? ' avail-switch--disabled' : ''}`}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span className="avail-switch__track" aria-hidden="true">
        <span className="avail-switch__thumb" />
      </span>
      {label && <span className="avail-switch__label">{label}</span>}
    </label>
  )
}
