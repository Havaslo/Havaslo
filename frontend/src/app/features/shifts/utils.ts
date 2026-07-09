import type { Shift, ShiftStatus } from "./types";

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("ru-RU", { weekday: "long" });
const DATE_FORMATTER = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

export function formatShiftTimeRange(startTime: string, endTime: string) {
  return `${startTime.slice(0, 5)}-${endTime.slice(0, 5)}`;
}

export function formatShiftDateLabel(dateString: string) {
  const target = new Date(`${dateString}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (target.getTime() === today.getTime()) {
    return "Сегодня";
  }

  if (target.getTime() === tomorrow.getTime()) {
    return "Завтра";
  }

  const weekday = WEEKDAY_FORMATTER.format(target);
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${DATE_FORMATTER.format(target)}`;
}

export function getShiftDurationHours(shift: Shift) {
  const start = new Date(`1970-01-01T${shift.start_time}`);
  const end = new Date(`1970-01-01T${shift.end_time}`);
  return Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60)));
}

export function groupEmployerShiftStatus(shift: Shift): "active" | "scheduled" | "completed" {
  if (shift.status === "completed") {
    return "completed";
  }

  if (shift.status === "cancelled") {
    return "scheduled";
  }

  const shiftDate = new Date(`${shift.shift_date}T${shift.start_time}`);
  const now = new Date();
  return shiftDate <= now ? "active" : "scheduled";
}

export function getShiftStatusLabel(status: ShiftStatus) {
  if (status === "draft") return "Черновик";
  if (status === "completed") return "Завершена";
  if (status === "cancelled") return "Отменена";
  return "Опубликована";
}