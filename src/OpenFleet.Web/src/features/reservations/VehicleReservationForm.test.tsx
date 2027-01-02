import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { reservationToFormValues, VehicleReservationForm } from './VehicleReservationForm'

function renderForm() {
  const user = userEvent.setup()
  const onSubmit = vi.fn()
  render(<VehicleReservationForm onSubmit={onSubmit} submitLabel="Check details" />)
  return { user, onSubmit, submit: screen.getByRole('button', { name: 'Check details' }) }
}

function setDates(from: string, to: string) {
  fireEvent.change(screen.getByLabelText(/From/), { target: { value: from } })
  fireEvent.change(screen.getByLabelText(/To/), { target: { value: to } })
}

it('prefills an existing reservation and disables submission while loading', () => {
  const values = reservationToFormValues({
    id: '1',
    dateFrom: new Date(2027, 0, 10, 9, 15).toISOString(),
    dateTo: new Date(2027, 0, 11, 12, 30).toISOString(),
    destination: 'Kotor',
    travelPurpose: 'Meeting',
    passengerCount: 3,
    mileage: 0,
    createdAt: '2027-01-01',
    updatedAt: '2027-01-01',
  })
  render(
    <VehicleReservationForm
      defaultValues={values}
      onSubmit={vi.fn()}
      submitLabel="Check details"
      isLoading
    />,
  )
  expect(screen.getByLabelText(/From/)).toHaveValue('2027-01-10T09:15')
  expect(screen.getByLabelText(/To/)).toHaveValue('2027-01-11T12:30')
  expect(screen.getByLabelText(/Destination/)).toHaveValue('Kotor')
  expect(screen.getByLabelText(/Purpose of travel/)).toHaveValue('Meeting')
  expect(screen.getByLabelText(/Number of passengers/)).toHaveValue(3)
  expect(screen.getByLabelText(/Mileage/)).toHaveValue(0)
  expect(screen.getByRole('button')).toBeDisabled()
})

it('requires both dates and all trip details', async () => {
  const { user, onSubmit, submit } = renderForm()
  await user.type(screen.getByLabelText(/Destination/), '   ')
  await user.click(submit)
  expect(await screen.findAllByRole('alert')).toHaveLength(6)
  expect(onSubmit).not.toHaveBeenCalled()
})

it.each(['2027-01-10T09:00', '2027-01-10T08:59'])(
  'rejects an end time of %s at or before the start and revalidates when the start changes',
  async (end) => {
    const { user, onSubmit, submit } = renderForm()
    setDates('2027-01-10T09:00', end)
    await user.type(screen.getByLabelText(/Destination/), 'Kotor')
    await user.type(screen.getByLabelText(/Purpose of travel/), 'Meeting')
    await user.type(screen.getByLabelText(/Number of passengers/), '2')
    await user.type(screen.getByLabelText(/Mileage/), '10')
    await user.click(submit)
    expect(await screen.findByText(/must be after the start/)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText(/From/), { target: { value: '2027-01-09T18:00' } })
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  },
)

it('validates passenger count and mileage before submitting numeric values', async () => {
  const { user, onSubmit, submit } = renderForm()
  setDates('2027-01-10T09:00', '2027-01-10T10:30')
  await user.type(screen.getByLabelText(/Destination/), '  Kotor ')
  await user.type(screen.getByLabelText(/Purpose of travel/), 'Meeting')
  const passengers = screen.getByLabelText(/Number of passengers/)
  const mileage = screen.getByLabelText(/Mileage/)
  await user.type(passengers, '6')
  await user.type(mileage, '-1')
  await user.click(submit)
  expect(await screen.findAllByRole('alert')).toHaveLength(2)
  await user.clear(passengers)
  await user.type(passengers, '1.5')
  expect(await screen.findByText(/whole number/)).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()

  await user.clear(passengers)
  await user.type(passengers, '5')
  await user.clear(mileage)
  await user.type(mileage, '0')
  await user.click(submit)
  await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
  expect(onSubmit.mock.calls[0][0]).toEqual({
    dateFrom: '2027-01-10T09:00',
    dateTo: '2027-01-10T10:30',
    destination: 'Kotor',
    travelPurpose: 'Meeting',
    passengerCount: 5,
    mileage: 0,
  })
})
