export type PetAudience = "dogs" | "cats"
export type AppointmentStatus = "pending" | "confirmed" | "completed"

export type Appointment = {
  id: string
  audience: PetAudience
  petName: string
  petDescription: string
  serviceName: string
  price: number
  providerName: string
  date: string
  time: string
  notes: string
  status: AppointmentStatus
  createdAt: string
}

export const APPOINTMENTS_STORAGE_KEY = "petcare:appointments"

function isAppointment(value: unknown): value is Appointment {
  if (!value || typeof value !== "object") return false

  const appointment = value as Record<string, unknown>
  return (
    typeof appointment.id === "string" &&
    (appointment.audience === "dogs" || appointment.audience === "cats") &&
    typeof appointment.petName === "string" &&
    typeof appointment.petDescription === "string" &&
    typeof appointment.serviceName === "string" &&
    typeof appointment.price === "number" &&
    typeof appointment.providerName === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(String(appointment.date)) &&
    /^\d{1,2}:\d{2}$/.test(String(appointment.time)) &&
    typeof appointment.notes === "string" &&
    (appointment.status === "pending" ||
      appointment.status === "confirmed" ||
      appointment.status === "completed") &&
    typeof appointment.createdAt === "string"
  )
}

export function loadAppointments(): Appointment[] {
  try {
    const stored = window.localStorage.getItem(APPOINTMENTS_STORAGE_KEY)
    if (!stored) return []

    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.filter(isAppointment) : []
  } catch {
    return []
  }
}

export function persistAppointments(appointments: Appointment[]): void {
  window.localStorage.setItem(
    APPOINTMENTS_STORAGE_KEY,
    JSON.stringify(appointments),
  )
}

export function appointmentDateTime(
  appointment: Pick<Appointment, "date" | "time">,
): Date {
  const [year, month, day] = appointment.date.split("-").map(Number)
  const [hours, minutes] = appointment.time.split(":").map(Number)
  return new Date(year, month - 1, day, hours, minutes, 0, 0)
}

export function splitAppointments(
  appointments: Appointment[],
  now = new Date(),
) {
  const upcoming: Appointment[] = []
  const history: Appointment[] = []

  for (const appointment of appointments) {
    const target = appointmentDateTime(appointment)
    if (Number.isNaN(target.getTime()) || target.getTime() < now.getTime()) {
      history.push(appointment)
    } else {
      upcoming.push(appointment)
    }
  }

  upcoming.sort(
    (a, b) =>
      appointmentDateTime(a).getTime() - appointmentDateTime(b).getTime(),
  )
  history.sort(
    (a, b) =>
      appointmentDateTime(b).getTime() - appointmentDateTime(a).getTime(),
  )
  return { upcoming, history }
}

export function formatAppointmentDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number)
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day))
}

export function formatAppointmentTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number)
  const suffix = hours >= 12 ? "p. m." : "a. m."
  const hour = hours % 12 || 12
  return `${hour}:${String(minutes).padStart(2, "0")} ${suffix}`
}

export function appointmentMonth(date: string): string {
  const [, month] = date.split("-").map(Number)
  return new Intl.DateTimeFormat("es-ES", { month: "short" })
    .format(new Date(2020, month - 1, 1))
    .replace(".", "")
    .toUpperCase()
}
