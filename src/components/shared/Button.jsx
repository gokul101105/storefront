const VARIANTS = {
  primary: 'bg-ink text-white hover:bg-hover-ink',
  light: 'bg-white text-ink hover:bg-border',
  outline: 'bg-transparent text-white border border-white hover:bg-white/10',
}

export default function Button({ variant = 'primary', disabled, onClick, type = 'button', children, className = '' }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[46px] px-6 text-sm font-bold uppercase tracking-wide disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  )
}
