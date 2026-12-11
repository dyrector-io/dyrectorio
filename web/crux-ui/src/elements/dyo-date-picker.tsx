import { getUserDateFormat } from '@app/utils'
import useTranslation from 'next-translate/useTranslation'
import { ForwardedRef, forwardRef } from 'react'
import DatePicker, { DatePickerProps } from 'react-datepicker'
import { DyoInput } from './dyo-input'

type DatePickerLocale = Exclude<DatePickerProps['locale'], string | undefined>

const DyoDatePicker = forwardRef((props: DatePickerProps, ref: ForwardedRef<DatePicker>) => {
  const { className, ...rest } = props

  const { t } = useTranslation('common')

  const days: string[] = t('daysOfTheWeekShort', null, { returnObjects: true })

  const months: string[] = t('months', null, { returnObjects: true })

  const dateFormat = getUserDateFormat(t('dateFormat'))

  const locale = {
    localize: {
      day: (n: string | number) => days[n],
      month: (n: string | number) => months[n],
    },
    formatLong: {
      date: () => dateFormat,
    },
    options: {
      weekStartsOn: 1 /* Monday */,
      firstWeekContainsDate: 4,
    },
    match: {}, // Date picker requires locale.match, but doesn't use it
  } as unknown as DatePickerLocale

  return (
    <div className={className}>
      <DatePicker
        locale={locale}
        closeOnScroll
        dateFormat={dateFormat}
        showPopperArrow={false}
        ref={ref}
        customInput={<DyoInput grow className="w-full" />}
        {...rest}
      />
    </div>
  )
})

DyoDatePicker.displayName = 'DyoDatePicker'

export default DyoDatePicker
