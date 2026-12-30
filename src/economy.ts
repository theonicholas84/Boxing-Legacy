import type { Career } from "./career.ts";
export const gyms = ["Corner Gym", "Harbor Club", "Summit Gym"];
export const coaches = ["Pelatih klub", "Mira • Teknik", "Damar • Fisik"];
export const fees = [0, 25, 60],
  wages = [0, 18, 35];
export const weekly = (c: Career) => 20 + fees[c.gym] + wages[c.coach];
export function post(c: Career, label: string, amount: number) {
  if (c.cash + amount < 0) return false;
  if (amount) {
    c.cash += amount;
    if (amount > 0) c.income += amount;
    else c.expenses -= amount;
    c.ledger.unshift({ day: c.day, label, amount, balance: c.cash });
    if (c.ledger.length > 100) c.ledger.pop();
  }
  return true;
}
export function bills(c: Career) {
  if (c.cash < weekly(c) && (c.gym || c.coach)) {
    c.gym = c.coach = 0;
    c.note = "Dana tipis • Kembali ke Corner Gym";
  }
  if (c.cash < 20) post(c, "Bantuan klub", 20 - c.cash);
  post(c, "Biaya hidup", -20);
  post(c, "Iuran gym", -fees[c.gym]);
  post(c, "Pelatih", -wages[c.coach]);
}
