import { weights } from "./roster.ts";
export type Account = {
  initial: number;
  cash: number;
  income: number;
  expense: number;
};
export const account = (n: number): Account => ({
  initial: n,
  cash: n,
  income: 0,
  expense: 0,
});
export function move(a: Account, v: number) {
  if (!Number.isSafeInteger(v) || a.cash + v < 0) return false;
  a.cash += v;
  if (v > 0) a.income += v;
  else a.expense -= v;
  return true;
}
export type Partner = {
  id: number;
  until: number;
  pay: number;
  bonus: number;
  due: number;
  done: number;
  goal: number;
  wins: number;
  appeal: number;
};
export type Talk = {
  key: string;
  kind: string;
  who: string;
  topic: string;
  tone: number;
  expires: number;
  ref: number;
};
export function beyond(d: number, nation: string, day = 1) {
  const fans = baseFans(nation);
  return {
    skills: Array<number>(14).fill(0),
    fans,
    loyalty: 45,
    fanLine: [[day, fans]] as number[][],
    fanNotes: [] as string[],
    contacts: {} as Record<string, number>,
    dialogs: [] as Talk[],
    chatKeys: [] as string[],
    chat: [] as string[],
    lastChat: 0,
    lastMedia: 0,
    brands: [160000, 220000, 280000, 410000].map(account),
    sponsor: null as Partner | null,
    sponsorTrial: 0,
    offices: [400000, 500000, 620000, 420000, 520000].map(account),
    alliances: Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) =>
        i === j ? 100 : (((i + j) * 13) % 41) - 18,
      ),
    ),
    lastMonth: Math.floor(((day - 1) * 12) / 364),
    gymPaid: day + 7,
    coachPaid: day + 7,
    alertDay: 0,
    fixed: 0,
    variable: 0,
    priorExpenses: 0,
    scale: weights[d],
    plan: 0,
    checked: false,
    penalty: 0,
    strain: 0,
    fightLog: [] as string[],
    pressDay: 0,
    previous: 0,
    blockedBrand: -1,
    noBid: -1,
    noBidUntil: 0,
    negotiationWith: -1,
  };
}
export function baseFans(nation: string) {
  return 60 + ((nation.charCodeAt(0) * 13 + nation.charCodeAt(1) * 7) % 135);
}
