export interface VehicleReservationResponse {
  id: string
  dateFrom: string
  dateTo: string
  destination: string
  travelPurpose: string
  passengerCount: number
  mileage: number
  createdAt: string
  updatedAt: string
}
