import { z } from 'zod'

export const vehicleReservationFormSchema = z
  .object({
    dateFrom: z.iso.datetime({ local: true, precision: -1, error: 'Enter a start date and time.' }),
    dateTo: z.iso.datetime({ local: true, precision: -1, error: 'Enter an end date and time.' }),
    destination: z
      .string()
      .trim()
      .min(1, 'Destination is required.')
      .max(50, 'Destination must not exceed 50 characters.'),
    travelPurpose: z
      .string()
      .trim()
      .min(1, 'Purpose of travel is required.')
      .max(200, 'Purpose of travel must not exceed 200 characters.'),
    passengerCount: z
      .number({ error: 'Number of passengers is required.' })
      .int('Number of passengers must be a whole number.')
      .min(1, 'At least one passenger is required.')
      .max(5, 'You can enter up to 5 passengers.'),
    mileage: z
      .number({ error: 'Mileage is required.' })
      .min(0, 'Mileage must be zero or greater.'),
  })
  .refine(({ dateFrom, dateTo }) => !dateFrom || !dateTo || Date.parse(dateTo) > Date.parse(dateFrom), {
    path: ['dateTo'],
    message: 'End date and time must be after the start.',
  })

export type VehicleReservationFormValues = z.infer<typeof vehicleReservationFormSchema>
