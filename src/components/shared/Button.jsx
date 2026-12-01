const VARIANTS = {
  primary: 'button',
  light: 'button white',
  outline: 'button outline-light',
  secondary: 'button secondary',
}

export default function Button({
  variant = 'primary',
  disabled,
  onClick,
  type = 'button',
  children,
  className = '',
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${VARIANTS[variant] ?? VARIANTS.primary} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  )
}
