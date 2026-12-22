import { type ButtonHTMLAttributes, forwardRef } from 'react'

type Variant = 'primary' | 'accent' | 'gold' | 'teal' | 'secondary' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
}

const variantClass: Record<Variant, string> = {
  primary:   'cml-btn',
  accent:    'cml-btn cml-btn--accent',
  gold:      'cml-btn cml-btn--gold',
  teal:      'cml-btn cml-btn--teal',
  secondary: 'cml-btn cml-btn--outline',
  ghost:     'cml-btn cml-btn--ghost',
}

const sizeStyle: Record<Size, React.CSSProperties> = {
  sm: { padding: '8px 16px', fontSize: '14px', minHeight: 44 },
  md: { padding: '13px 22px', fontSize: '15px' },
  lg: { padding: '15px 26px', fontSize: '16px' },
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', fullWidth = false, className = '', style, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`${variantClass[variant]} ${className}`}
        style={{
          ...sizeStyle[size],
          width: fullWidth ? '100%' : undefined,
          opacity: disabled ? 0.45 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
          ...style,
        }}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
