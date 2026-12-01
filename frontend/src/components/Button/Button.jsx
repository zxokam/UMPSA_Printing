export default function Button({ variant = 'default', className = '', ...props }) {
  const variantClass = variant === 'primary' ? 'button--primary' : variant === 'danger' ? 'button--danger' : ''
  return <button className={`button ${variantClass} ${className}`.trim()} {...props} />
}
