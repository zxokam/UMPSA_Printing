import './Button.css'

// Variants: primary (blue), default (outline), danger (red outline).
// Renders a link when `href` is given (used for WhatsApp Click-to-Chat).
export default function Button({ variant = 'default', className = '', href, children, ...props }) {
  const variantClass =
    variant === 'primary' ? 'button--primary'
    : variant === 'danger' ? 'button--danger'
    : variant === 'ghost' ? 'button--ghost'
    : ''
  const cls = `button ${variantClass} ${className}`.trim()
  if (href) return <a className={cls} href={href} {...props}>{children}</a>
  return <button className={cls} {...props}>{children}</button>
}
