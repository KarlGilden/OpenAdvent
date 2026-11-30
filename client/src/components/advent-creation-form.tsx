import { useRef, useState, type FormEvent } from 'react'
import { useCreateCalendar } from '../api/mutations/useCreateCalendar'
import { ApiError } from '../api/useFetch'
import { ADVENT_DAYS } from '../domain/advent'
import { Button, ButtonLink } from './ui/button'
import { DoorField } from './ui/door-field'
import { InputField } from './ui/form-field'
import { detailsFieldGrid, doorFieldGrid, panelClass } from './ui/styles'

export function AdventCreationForm() {
  const { mutateAsync, isPending: isSubmitting, data: created } = useCreateCalendar()
  const [error, setError] = useState('')
  const [nameError, setNameError] = useState('')
  const [yearError, setYearError] = useState('')
  const [copied, setCopied] = useState(false)
  const submitting = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name')).trim()
    const year = Number(fields.get('year'))
    const contents = ADVENT_DAYS.map((day) => String(fields.get(`day-${day}`) ?? ''))
    const invalidDoor = contents.findIndex((content) => content.includes('\0'))
    const nextNameError = !name || name.includes('\0') ? 'Enter a valid calendar name.' : ''
    const nextYearError = !Number.isInteger(year) || year < 1 || year > 9999
      ? 'Enter a whole year from 1 to 9999.'
      : ''
    setNameError(nextNameError)
    setYearError(nextYearError)
    setError(invalidDoor >= 0 ? `Enter valid plain text for day ${invalidDoor + 1}.` : '')
    if (nextNameError || nextYearError || invalidDoor >= 0) return

    submitting.current = true
    try {
      await mutateAsync({ name, year, contents: contents.some(Boolean) ? contents : undefined })
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Could not create your Advent. Try again.')
    } finally {
      submitting.current = false
    }
  }

  if (created) {
    const inviteUrl = new URL(created.inviteUrl, window.location.origin).href
    return (
      <section className={panelClass} aria-label="Share your Advent">
        <p className="mb-4" role="status">Created {created.name} ({created.year}).</p>
        <InputField label="Invitation link" value={inviteUrl} readOnly onFocus={(event) => event.currentTarget.select()} />
        <div className="my-4 flex flex-wrap gap-3">
          {navigator.clipboard && (
            <Button onClick={async () => {
              setError('')
              try {
                await navigator.clipboard.writeText(inviteUrl)
                setCopied(true)
              } catch {
                setCopied(false)
                setError('Select and copy the invitation link above.')
              }
            }}>
              Copy invitation link
            </Button>
          )}
          <ButtonLink to={`/advent/${encodeURIComponent(created.id)}`}>Open calendar</ButtonLink>
        </div>
        {copied ? <p role="status">Invitation link copied.</p> : null}
        {error ? <p role="alert">{error}</p> : null}
      </section>
    )
  }

  return (
    <form className={panelClass} onSubmit={submit}>
      <fieldset className="mb-6 min-w-0" disabled={isSubmitting}>
        <legend className="font-display font-bold text-primary-strong">Advent details</legend>
        <div className={`mt-2 ${detailsFieldGrid}`}>
          <InputField tile label="Calendar name" name="name" required error={nameError} onChange={() => setNameError('')} />
          <InputField tile label="Year" name="year" type="number" min={1} max={9999} step={1}
            defaultValue={new Date().getFullYear()} required error={yearError} onChange={() => setYearError('')} />
        </div>
      </fieldset>
      <fieldset className="mb-6 min-w-0" disabled={isSubmitting}>
        <legend className="font-display font-bold text-primary-strong">Door content</legend>
        <div className={`mt-2 ${doorFieldGrid}`}>
          {ADVENT_DAYS.map((day) => (
            <DoorField key={day} day={day} name={`day-${day}`} />
          ))}
        </div>
      </fieldset>
      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Creating…' : 'Create calendar'}
      </Button>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  )
}
