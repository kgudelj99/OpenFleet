import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { zodFormResolver } from '@/lib/form'
import type { VehicleReservationResponse } from '@/types/reservation'
import { vehicleReservationFormSchema, type VehicleReservationFormValues } from './schemas'

interface VehicleReservationFormProps {
  defaultValues?: Partial<VehicleReservationFormValues>
  onSubmit: (values: VehicleReservationFormValues) => void | Promise<void>
  submitLabel: string
  isLoading?: boolean
}

function toLocalDateTime(iso: string): string {
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export function reservationToFormValues(
  reservation: VehicleReservationResponse,
): VehicleReservationFormValues {
  const { destination, travelPurpose, passengerCount, mileage } = reservation
  return {
    dateFrom: toLocalDateTime(reservation.dateFrom),
    dateTo: toLocalDateTime(reservation.dateTo),
    destination,
    travelPurpose,
    passengerCount,
    mileage,
  }
}

export function VehicleReservationForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isLoading,
}: VehicleReservationFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VehicleReservationFormValues>({
    resolver: zodFormResolver(vehicleReservationFormSchema),
    defaultValues,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField label="From" required error={errors.dateFrom?.message}>
          <Input {...register('dateFrom', { deps: 'dateTo' })} type="datetime-local" />
        </FormField>

        <FormField label="To" required error={errors.dateTo?.message}>
          <Input {...register('dateTo')} type="datetime-local" min={watch('dateFrom')} />
        </FormField>

        <FormField label="Destination" required error={errors.destination?.message}>
          <Input {...register('destination')} autoComplete="off" placeholder="Montenegro" />
        </FormField>

        <FormField label="Purpose of travel" required error={errors.travelPurpose?.message}>
          <Input {...register('travelPurpose')} autoComplete="off" placeholder="Business trip" />
        </FormField>

        <FormField label="Number of passengers" required error={errors.passengerCount?.message}>
          <Input
            {...register('passengerCount', { valueAsNumber: true })}
            type="number"
            min={1}
            max={5}
            step={1}
            placeholder="2"
          />
        </FormField>

        <FormField label="Mileage" required error={errors.mileage?.message}>
          <Input {...register('mileage', { valueAsNumber: true })} type="number" min={0} />
        </FormField>
      </div>

      <div className="flex justify-end gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
        <Button type="submit" loading={isLoading || isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}


