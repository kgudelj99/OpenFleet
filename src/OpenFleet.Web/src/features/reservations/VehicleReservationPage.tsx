import { PageTitle } from '@/components/layout/PageTitle'
import { Card, CardContent } from '@/components/ui/Card'
import { useToast } from '@/components/ui/Toaster'
import { VehicleReservationForm } from './VehicleReservationForm'

export function VehicleReservationPage() {
  const toast = useToast()

  function handleSubmit() {
    toast.info('Details are valid', 'No reservation has been saved.')
  }

  return (
    <>
      <PageTitle title="Vehicle reservation" />
      <Card>
        <CardContent>
          <VehicleReservationForm onSubmit={handleSubmit} submitLabel="Check details" />
        </CardContent>
      </Card>
    </>
  )
}
