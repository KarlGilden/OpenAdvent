import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { focusRing } from './styles'

interface FieldLabelProps {
  label: string
  error?: string
}

const fieldClass = `my-2 block w-full rounded-input border border-field-border bg-[Field] p-2 text-[color:FieldText] aria-invalid:border-error ${focusRing}`

function FieldLabel({ label, error, id, children }: FieldLabelProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mb-0 text-sm text-error" role="alert">{error}</p>}
    </div>
  )
}

function describeField(id: string, description: string | undefined, error: string | undefined) {
  return error ? [description, `${id}-error`].filter(Boolean).join(' ') : description
}

export function InputField({
  label, error, id, 'aria-describedby': description, ...props
}: FieldLabelProps & Omit<ComponentPropsWithRef<'input'>, 'className'>) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <FieldLabel label={label} error={error} id={fieldId}>
      <input {...props} id={fieldId} className={fieldClass} aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={describeField(fieldId, description, error)} />
    </FieldLabel>
  )
}

export function TextareaField({
  label, error, id, 'aria-describedby': description, ...props
}: FieldLabelProps & Omit<ComponentPropsWithRef<'textarea'>, 'className'>) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <FieldLabel label={label} error={error} id={fieldId}>
      <textarea {...props} id={fieldId} className={`${fieldClass} resize-y`} aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={describeField(fieldId, description, error)} />
    </FieldLabel>
  )
}
