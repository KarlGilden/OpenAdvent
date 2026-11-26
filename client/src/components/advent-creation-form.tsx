import { useState, type FormEvent } from 'react'
import { useCreateCalendar } from '../api/mutations/useCreateCalendar'
import { ApiError } from '../api/useFetch'
import { Button } from './ui/button'
import { InputField, TextareaField } from './ui/form-field'
import { panelClass } from './ui/styles'

const days = Array.from({ length: 25 }, (_, index) => index + 1)
const fieldsClass = 'mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-4'

export function AdventCreationForm() {
  const { mutateAsync, isPending: isSubmitting, data: created } = useCreateCalendar()
  const [error, setError] = useState('')
  const [nameError, setNameError] = useState('')
  const [copied, setCopied] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name')).trim()
    const year = Number(fields.get('year'))
    const contents = days.map((day) => String(fields.get(`day-${day}`)))
    if (!name) {
      setNameError('Enter an Advent name.')
      return
    }

    setError('')
    try {
      await mutateAsync({ name, year, contents })
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Could not create your Advent. Try again.')
    }
  }

  if (created) {
    const inviteUrl = new URL(created.inviteUrl, window.location.origin).href
    return (
      <section className={panelClass} aria-label="Share your Advent">
        <p className="mb-4" role="status">Created {created.name} ({created.year}).</p>
        <InputField label="Invitation link" value={inviteUrl} readOnly onFocus={(event) => event.currentTarget.select()} />
        {navigator.clipboard ? (
          <Button onClick={async () => {
            try {
              await navigator.clipboard.writeText(inviteUrl)
              setCopied(true)
            } catch {
              setError('Select and copy the invitation link above.')
            }
          }}>
            Copy invitation link
          </Button>
        ) : null}
        {copied ? <p role="status">Invitation link copied.</p> : null}
        {error ? <p role="alert">{error}</p> : null}
      </section>
    )
  }

  return (
    <form className={panelClass} onSubmit={submit}>
      <fieldset className="mb-6 min-w-0" disabled={isSubmitting}>
        <legend className="font-display font-bold text-primary-strong">Advent details</legend>
        <div className={fieldsClass}>
          <InputField label="Advent name" name="name" required error={nameError} onChange={() => setNameError('')} />
          <InputField label="Year" name="year" type="number" min={1} max={9999} step={1}
            defaultValue={new Date().getFullYear()} required />
        </div>
      </fieldset>
      <fieldset className="mb-6 min-w-0" disabled={isSubmitting}>
        <legend className="font-display font-bold text-primary-strong">Door content</legend>
        <p className="mb-4">Write a surprise for each day or leave a door blank.</p>
        <div className={fieldsClass}>
          {days.map((day) => (
            <TextareaField key={day} label={`December ${day}`} name={`day-${day}`} rows={2} />
          ))}
        </div>
      </fieldset>
      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Creating…' : 'Create Advent'}
      </Button>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  )
}
