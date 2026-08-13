import { useSyncExternalStore } from "react";

export type TxType = "credit" | "debit" | "transfer";

export interface Transaction {
  id: string;
  date: string; // ISO
  counterparty: string;
  type: TxType;
  amount: number;
  account: "checking" | "savings" | "cd";
  note?: string;
}

export interface GoalBucket {
  id: string;
  name: string;
  target: number;
  saved: number;
  recurring: "off" | "daily" | "weekly" | "monthly";
}

export interface CD {
  id: string;
  principal: number;
  termMonths: 3 | 6 | 12 | 24;
  apy: number;
  openedAt: string;
}

export interface Security {
  authenticator: boolean;
  sms: boolean;
  biometric: boolean;
}

export interface User {
  accountId: string; // 4839-2018-92
  name: string;
  identifier: string; // email or phone or social id
  method: "email" | "phone" | "social";
  password: string;
  checking: number;
  savings: number;
  savingsApy: number;
  transactions: Transaction[];
  goals: GoalBucket[];
  cds: CD[];
  pin: string | null;
  security: Security;
  recurring: { checkingToSavings: "off" | "daily" | "weekly" | "monthly" };
  simulatedDays: number;
}

interface State {
  users: Record<string, User>;
  sessionId: string | null;
}

const KEY = "knb_state_v1";
const empty: State = { users: {}, sessionId: null };

let state: State = empty;
let loaded = false;
const listeners = new Set<() => void>();

function persist() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(state));
}

export function loadState() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...empty, ...JSON.parse(raw) };
  } catch {
    state = empty;
  }
  emit();
}

function emit() {
  listeners.forEach((l) => l());
}

function setState(next: State) {
  state = next;
  persist();
  emit();
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(state),
    () => selector(empty),
  );
}

export function useCurrentUser(): User | null {
  return useStore((s) => (s.sessionId ? s.users[s.sessionId] ?? null : null));
}

export function generateAccountId(): string {
  const d = () => Math.floor(Math.random() * 10);
  const seg = (n: number) => Array.from({ length: n }, d).join("");
  return `${seg(4)}-${seg(4)}-${seg(2)}`;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

function seedTransactions(): Transaction[] {
  const now = Date.now();
  const base: Array<[string, TxType, number]> = [
    ["Payroll — Meridian Group", "credit", 4820.5],
    ["Whole Foods Market", "debit", 132.19],
    ["Transfer to Savings", "transfer", 500],
    ["Con Edison", "debit", 98.4],
    ["Apple Store", "debit", 249],
  ];
  return base.map(([counterparty, type, amount], i) => ({
    id: uid(),
    date: new Date(now - (i + 1) * 86400000 * 2).toISOString(),
    counterparty,
    type,
    amount,
    account: "checking" as const,
  }));
}

export function registerUser(input: {
  name: string;
  identifier: string;
  method: User["method"];
  password: string;
}): User {
  loadState();
  const accountId = generateAccountId();
  const user: User = {
    accountId,
    name: input.name || "New Member",
    identifier: input.identifier,
    method: input.method,
    password: input.password,
    checking: 12480.75,
    savings: 8250,
    savingsApy: 4.35,
    transactions: seedTransactions(),
    goals: [
      { id: uid(), name: "Emergency Fund", target: 10000, saved: 3200, recurring: "monthly" },
      { id: uid(), name: "Vacation", target: 5000, saved: 1150, recurring: "weekly" },
    ],
    cds: [],
    pin: null,
    security: { authenticator: false, sms: true, biometric: false },
    recurring: { checkingToSavings: "monthly" },
    simulatedDays: 0,
  };
  setState({ users: { ...state.users, [accountId]: user }, sessionId: accountId });
  return user;
}

export function signIn(identifier: string, password: string): User | null {
  loadState();
  const user = Object.values(state.users).find(
    (u) =>
      (u.identifier.toLowerCase() === identifier.trim().toLowerCase() ||
        u.accountId === identifier.trim()) &&
      u.password === password,
  );
  if (!user) return null;
  setState({ ...state, sessionId: user.accountId });
  return user;
}

export function recoverByAccountId(accountId: string): User | null {
  loadState();
  const user = state.users[accountId.trim()];
  if (!user) return null;
  setState({ ...state, sessionId: user.accountId });
  return user;
}

export function signOut() {
  setState({ ...state, sessionId: null });
}

export function updateUser(patch: Partial<User> | ((u: User) => Partial<User>)) {
  const id = state.sessionId;
  if (!id) return;
  const current = state.users[id];
  if (!current) return;
  const p = typeof patch === "function" ? patch(current) : patch;
  setState({ ...state, users: { ...state.users, [id]: { ...current, ...p } } });
}

export function sortTransactions(tx: Transaction[]) {
  return [...tx].sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export function upsertTransaction(tx: Transaction) {
  updateUser((u) => {
    const rest = u.transactions.filter((t) => t.id !== tx.id);
    return { transactions: sortTransactions([...rest, tx]) };
  });
}

export function deleteTransaction(id: string) {
  updateUser((u) => ({ transactions: u.transactions.filter((t) => t.id !== id) }));
}

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export function cdRate(term: CD["termMonths"]) {
  return { 3: 3.75, 6: 4.1, 12: 4.65, 24: 4.9 }[term];
}

export function compoundGrowth(principal: number, apy: number, days: number) {
  return principal * Math.pow(1 + apy / 100 / 365, days);
}
