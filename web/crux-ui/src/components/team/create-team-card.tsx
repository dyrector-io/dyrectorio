import DyoButton from '@app/elements/dyo-button'
import { DyoCard } from '@app/elements/dyo-card'
import DyoForm from '@app/elements/dyo-form'
import { DyoHeading } from '@app/elements/dyo-heading'
import { DyoInput } from '@app/elements/dyo-input'
import { DyoLabel } from '@app/elements/dyo-label'
import { defaultApiErrorHandler } from '@app/errors'
import useDyoFormik from '@app/hooks/use-dyo-formik'
import { CreateTeam, Team, teamSlugFromName } from '@app/models'
import { API_TEAMS } from '@app/routes'
import { sendForm } from '@app/utils'
import { createTeamSchema } from '@app/validations'
import useTranslation from 'next-translate/useTranslation'

interface CreateTeamCardProps {
  className?: string
  onTeamCreated: (team: Team) => void
}

const CreateTeamCard = (props: CreateTeamCardProps) => {
  const { className, onTeamCreated } = props

  const { t } = useTranslation('teams')

  const handleApiError = defaultApiErrorHandler(t)

  const formik = useDyoFormik({
    initialValues: {
      name: '',
      slug: '',
    },
    validationSchema: createTeamSchema,
    t,
    onSubmit: async (values, { setFieldError }) => {
      const res = await sendForm('POST', API_TEAMS, values satisfies CreateTeam)

      if (res.ok) {
        const json = await res.json()
        const team = json as Team

        onTeamCreated(team)
      } else {
        await handleApiError(res, setFieldError)
      }
    },
  })

  return (
    <DyoCard className={className}>
      <DyoHeading element="h4" className="text-lg text-bright">
        {t('createTeam')}
      </DyoHeading>

      <DyoLabel textColor="text-bright-muted">{t('tips')}</DyoLabel>

      <DyoForm className="flex flex-col" onSubmit={formik.handleSubmit} onReset={formik.handleReset}>
        <DyoInput
          className="min-w-lg"
          grow
          name="name"
          type="text"
          label={t('common:name')}
          onChange={async (ev): Promise<void> => {
            formik.handleChange(ev)

            const { value } = ev.target
            await formik.setFieldValue('slug', teamSlugFromName(value), false)
          }}
          value={formik.values.name}
          message={formik.errors.name}
        />

        <DyoInput
          className="min-w-lg"
          grow
          name="slug"
          type="text"
          label={t('common:slug')}
          onChange={formik.handleChange}
          value={formik.values.slug}
          message={formik.errors.slug}
        />

        <DyoButton className="mt-8" type="submit">
          {t('common:create')}
        </DyoButton>
      </DyoForm>
    </DyoCard>
  )
}

export default CreateTeamCard
