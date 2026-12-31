import type { Career } from "./career.ts";
import { send } from "./universe.ts";
export const gyms = ["Corner Gym", "Harbor Club", "Summit Gym"];
export const coaches = ["Pelatih klub", "Mira • Teknik", "Damar • Fisik"];
export const fees = [0, 25, 60],
  wages = [0, 18, 35];
export const weekly = (c: Career) => fees[c.gym] + wages[c.coach];
export const month = (day: number) => Math.floor(((day - 1) * 12) / 364);
export const nextMonth = (c: Career) =>
  Math.ceil(((month(c.day) + 1) * 364) / 12) + 1;
export const rent = (c: Career) =>
  c.pro ? 138 + Math.floor(c.rep * 1.55) : 90;
export function post(c: Career, label: string, amount: number, fixed = false) {
  if (!Number.isSafeInteger(amount) || c.cash + amount < 0) return false;
  if (amount) {
    c.cash += amount;
    if (amount > 0) c.income += amount;
    else {
      c.expenses -= amount;
      if (fixed) c.fixed -= amount;
      else c.variable -= amount;
    }
    c.ledger.unshift({ day: c.day, label, amount, balance: c.cash });
    if (c.ledger.length > 100) c.ledger.pop();
  }
  return true;
}
export function bills(c: Career) {
  const upcoming =
    (nextMonth(c) - c.day <= 7 ? rent(c) : 0) +
    (c.gymPaid <= c.day + 7 ? fees[c.gym] : 0) +
    (c.coachPaid <= c.day + 7 ? wages[c.coach] : 0);
  if (c.cash < upcoming && c.day >= c.alertDay) {
    send(
      c,
      "Saldo",
      "Corner Gym",
      "Dana 7 hari ke depan",
      "Siapkan $" +
        upcoming +
        ". Bantu gym atau turunkan biaya. Klub menutup kekurangan biaya hidup.",
      c.day + 7,
    );
    c.alertDay = c.day + 28;
  }
  const m = month(c.day);
  if (m > c.lastMonth) {
    c.lastMonth = m;
    const n = rent(c);
    if (c.cash < n) post(c, "Bantuan klub", n - c.cash);
    post(c, "Biaya hidup", -n, true);
  }
  for (const k of ["gym", "coach"] as const) {
    const due = k === "gym" ? "gymPaid" : "coachPaid";
    if (c.day < c[due]) continue;
    if (
      !post(
        c,
        k === "gym" ? "Iuran gym" : "Pelatih",
        -(k === "gym" ? fees : wages)[c[k]],
        true,
      )
    ) {
      c[k] = 0;
      c.note = "Saldo rendah • kembali ke fasilitas gratis";
    }
    c[due] = c.day + 7;
  }
}
