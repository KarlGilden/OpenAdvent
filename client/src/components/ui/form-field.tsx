import { useId, type ComponentPropsWithRef } from 'react'
import { focusRing } from './styles'

interface FieldLabelProps {
  label: string
  error?: string
  tile?: boolean
}

const fieldClass = `my-2 block w-full rounded-input border border-field-border bg-[Field] p-2 text-[color:FieldText] aria-invalid:border-error ${focusRing}`

export function InputField({
  label, error, tile, id, 'aria-describedby': description, ...props
}: FieldLabelProps & Omit<ComponentPropsWithRef<'input'>, 'className'>) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const errorId = error ? `${fieldId}-error` : undefined
  return (
    <div className={tile ? 'min-w-0 bg-surface-muted px-3 py-2 focus-within:inset-ring-2 focus-within:inset-ring-primary/55' : undefined}>
      <label htmlFor={fieldId} className={tile ? 'text-xs font-semibold text-primary-strong' : undefined}>{label}</label>
      <input {...props} id={fieldId}
        className={tile ? 'block min-h-9 w-full bg-transparent text-text outline-none' : fieldClass}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={errorId ? [description, errorId].filter(Boolean).join(' ') : description} />
      {error && <p id={errorId} className="text-sm text-error" role="alert">{error}</p>}
    </div>
  )
}
