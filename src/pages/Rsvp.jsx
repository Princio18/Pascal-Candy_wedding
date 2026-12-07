import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { event } from '../content/event.js'
import { rsvpContent } from '../content/rsvp.js'
import { isSupabaseConfigured, submitRsvp } from '../lib/rsvp.js'
import { Button, Card, Container, Input, Reveal, SectionTitle, Select, Textarea, Toast } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

const schema = z
  .object({
    fullName: z.string().trim().min(2, rsvpContent.errors.fullName),
    contact: z
      .string()
      .trim()
      .min(5, rsvpContent.errors.contactRequired)
      .refine(
        (v) => /@/.test(v) || /\d{8,}/.test(v.replace(/\s/g, '')),
        rsvpContent.errors.contactInvalid,
      ),
    attendance: z.enum(['yes', 'no', 'maybe'], { message: rsvpContent.errors.attendance }),
    events: z.array(z.string()).default([]),
    companionCount: z.coerce.number().int().min(0).max(4).default(0),
    companions: z.array(z.object({ name: z.string().trim().optional() })).default([]),
    menuNotes: z.string().max(300, rsvpContent.errors.max300).optional(),
    allergies: z.string().max(300, rsvpContent.errors.max300).optional(),
    message: z.string().max(500, rsvpContent.errors.max500).optional(),
    // Champ piège anti-spam (doit rester vide). Caché visuellement.
    website: z.string().max(0).optional(),
  })
  .refine((d) => d.attendance !== 'yes' || d.events.length > 0, {
    message: rsvpContent.errors.events,
    path: ['events'],
  })

const defaultValues = {
  fullName: '',
  contact: '',
  attendance: 'yes',
  events: ['ceremony'],
  companionCount: 0,
  companions: [],
  menuNotes: '',
  allergies: '',
  message: '',
  website: '',
}

function isClosed() {
  // Comparaison côté client (le serveur re-vérifie aussi via le trigger SQL).
  const deadline = new Date(`${event.rsvpDeadline}T23:59:59`)
  return new Date() > deadline
}

export default function Rsvp() {
  usePageTitle('Confirmer ma présence')
  const [status, setStatus] = useState('idle') // idle | success | error
  const [serverError, setServerError] = useState('')
  const closed = isClosed()

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const { fields, replace } = useFieldArray({ control, name: 'companions' })
  const attendance = watch('attendance')
  const companionCount = Number(watch('companionCount') || 0)

  function onCompanionCountChange(value) {
    const count = Math.max(0, Math.min(4, Number(value || 0)))
    setValue('companionCount', count, { shouldValidate: true })
    const next = Array.from({ length: count }, (_, i) => fields[i] || { name: '' })
    replace(next)
  }

  async function onSubmit(values) {
    setServerError('')
    // Anti-spam : si le champ piège est rempli, on fait semblant de réussir.
    if (values.website) {
      setStatus('success')
      return
    }
    try {
      await submitRsvp(values)
      setStatus('success')
    } catch (err) {
      setServerError(err.message || "Une erreur est survenue.")
      setStatus('error')
    }
  }

  if (closed) {
    return (
      <section className="py-16 sm:py-24">
        <Container className="max-w-2xl">
          <Reveal>
            <SectionTitle title={rsvpContent.closedTitle} subtitle={rsvpContent.closedText} />
            <p className="mt-8 text-center text-sm text-stone">
              Contact : <a className="text-palm underline decoration-sand" href={`mailto:${event.contact.email}`}>{event.contact.email}</a>
            </p>
          </Reveal>
        </Container>
      </section>
    )
  }

  if (status === 'success') {
    return (
      <section className="py-16 sm:py-24">
        <Container className="max-w-2xl">
          <Reveal>
            <Card className="py-12 text-center">
              <p className="font-script text-4xl text-palm">{event.couple.monogram}</p>
              <h1 className="mt-4 font-serif text-3xl text-palm sm:text-4xl">{rsvpContent.successTitle}</h1>
              <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-ink/80">
                {rsvpContent.successText}
              </p>
              <div className="mt-9 flex justify-center">
                <Button to="/invitation" variant="secondary">{rsvpContent.invitationCta}</Button>
              </div>
            </Card>
          </Reveal>
        </Container>
      </section>
    )
  }

  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <Reveal>
          <SectionTitle title={rsvpContent.title} subtitle={rsvpContent.intro} />
        </Reveal>

        <Reveal className="mt-10">
          <Card>
            {!isSupabaseConfigured ? (
              <div className="mb-6">
                <Toast tone="error" message={rsvpContent.demoMode} />
              </div>
            ) : null}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
              {/* Champ piège anti-spam : caché, ne pas remplir */}
              <div className="absolute -left-[9999px] top-auto h-0 w-0 overflow-hidden" aria-hidden="true">
                <label htmlFor="website">Site web</label>
                <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
              </div>

              <Input
                label={rsvpContent.fields.fullName}
                placeholder={rsvpContent.fields.fullNamePlaceholder}
                autoComplete="name"
                error={errors.fullName?.message}
                {...register('fullName')}
              />

              <Input
                label={rsvpContent.fields.contact}
                placeholder={rsvpContent.fields.contactPlaceholder}
                autoComplete="email"
                error={errors.contact?.message}
                {...register('contact')}
              />

              <Select label={rsvpContent.fields.attendance} error={errors.attendance?.message} {...register('attendance')}>
                {rsvpContent.attendanceOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>

              {attendance === 'yes' ? (
                <fieldset className="space-y-3">
                  <legend className="text-sm font-medium text-ink">{rsvpContent.fields.eventsLegend}</legend>
                  <div className="space-y-2">
                    {rsvpContent.eventOptions.map((opt) => (
                      <label key={opt.id} className="flex items-start gap-3 text-sm text-ink/85">
                        <input
                          type="checkbox"
                          value={opt.id}
                          className="mt-1 h-4 w-4 rounded border-sand text-palm accent-[#2E5B3C]"
                          {...register('events')}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.events ? <p className="text-xs text-red-700">{errors.events.message}</p> : null}
                </fieldset>
              ) : null}

              <div className="grid gap-6 sm:grid-cols-2">
                <Select
                  label={rsvpContent.fields.companionCount}
                  value={companionCount}
                  onChange={(e) => onCompanionCountChange(e.target.value)}
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
                <div className="hidden sm:block" />
              </div>

              {fields.length > 0 ? (
                <div className="space-y-4 rounded-xl border border-sand/50 bg-sand-light/30 p-4">
                  <p className="text-sm font-medium text-ink">{rsvpContent.fields.companionsTitle}</p>
                  {fields.map((field, index) => (
                    <Input
                      key={field.id}
                      label={`${rsvpContent.fields.companionLabel} ${index + 1}`}
                      placeholder={rsvpContent.fields.companionPlaceholder}
                      {...register(`companions.${index}.name`)}
                    />
                  ))}
                </div>
              ) : null}

              <Textarea
                label={rsvpContent.fields.menuNotes}
                placeholder={rsvpContent.fields.menuNotesPlaceholder}
                rows={3}
                error={errors.menuNotes?.message}
                {...register('menuNotes')}
              />

              <Textarea
                label={rsvpContent.fields.allergies}
                placeholder={rsvpContent.fields.allergiesPlaceholder}
                rows={3}
                error={errors.allergies?.message}
                {...register('allergies')}
              />

              <Textarea
                label={rsvpContent.fields.message}
                placeholder={rsvpContent.fields.messagePlaceholder}
                rows={4}
                maxLength={500}
                error={errors.message?.message}
                {...register('message')}
              />
              <p className="-mt-4 text-right text-xs text-stone">{(watch('message') || '').length}/500</p>

              {serverError ? <Toast tone="error" message={serverError} /> : null}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? rsvpContent.submittingLabel : rsvpContent.submitLabel}
                </Button>
                <p className="text-xs text-stone">{rsvpContent.fields.required}</p>
              </div>
            </form>
          </Card>
        </Reveal>
      </Container>
    </section>
  )
}
