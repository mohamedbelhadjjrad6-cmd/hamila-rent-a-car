import { findConflict } from "@/lib/availability";

export async function listVehicleBookings(base44, vehicleId) {
  const [rentalsPage, transfersPage] = await Promise.all([
    base44.entities.Reservation.filter(
      { vehicle_id: vehicleId, status: { $ne: "annulée" } },
      { limit: 200 }
    ),
    base44.entities.TransferReservation.filter(
      { vehicle_id: vehicleId, status: { $ne: "annulée" } },
      { limit: 200 }
    ),
  ]);

  const rentals = (rentalsPage?.items ?? []).map((item) => ({ start: item.start_date, end: item.end_date }));
  const transfers = (transfersPage?.items ?? []).map((item) => ({
    start: item.transfer_date,
    end: item.transfer_date,
  }));

  return [...rentals, ...transfers].filter((period) => period.start);
}

export async function findVehicleConflict(base44, vehicleId, start, end) {
  const bookings = await listVehicleBookings(base44, vehicleId);
  return findConflict(bookings, start, end);
}