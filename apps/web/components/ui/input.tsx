import { type InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
  align?: 'left' | 'center'
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, align = 'left', className = '', style, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={`cml-input ${className}`}
        style={{
          textAlign: align,
          borderColor: error ? 'var(--color-tomato)' : undefined,
          ...style,
        }}
        {...props}
      />
    )
  }
)

Input.displayName = 'Input'
