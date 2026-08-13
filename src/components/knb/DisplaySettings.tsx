import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  deleteTransaction,
  money,
  uid,
  updateUser,
  upsertTransaction,
  type Transaction,
  type TxType,
  type User,
} from "@/lib/knb-store";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface Draft {
  id: string;
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  meridiem: "AM" | "PM";
  counterparty: string;
  type: TxType;
  amount: string;
  account: Transaction["account"];
}

function draftFrom(tx?: Transaction): Draft {
  const d = tx ? new Date(tx.date) : new Date();
  const h = d.getHours();
  return {
    id: tx?.id ?? uid(),
    year: String(d.getFullYear()),
    month: String(d.getMonth()),
    day: String(d.getDate()),
    hour: String(h % 12 === 0 ? 12 : h % 12),
    minute: String(d.getMinutes()).padStart(2, "0"),
    meridiem: h >= 12 ? "PM" : "AM",
    counterparty: tx?.counterparty ?? "",
    type: tx?.type ?? "credit",
    amount: tx ? String(tx.amount) : "",
    account: tx?.account ?? "checking",
  };
}

export function DisplaySettings({ user, onClose }: { user: User; onClose: () => void }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const firstTime = !user.pin;

  useEffect(() => {
    setUnlocked(false);
    setPinInput("");
    setConfirmPin("");
  }, [user.accountId]);

  function handlePin() {
    if (!/^\d{4}$/.test(pinInput)) {
      toast.error("Enter a 4-digit PIN.");
      return;
    }
    if (firstTime) {
      if (pinInput !== confirmPin) {
        toast.error("PINs do not match.");
        return;
      }
      updateUser({ pin: pinInput });
      setUnlocked(true);
      toast.success("Security PIN set.");
      return;
    }
    if (pinInput !== user.pin) {
      toast.error("Incorrect PIN.");
      return;
    }
    setUnlocked(true);
  }

  function saveDraft() {
    if (!draft) return;
    const amount = Number(draft.amount);
    if (!draft.counterparty.trim() || !amount) {
      toast.error("Add a counterparty and amount.");
      return;
    }
    let hour = Number(draft.hour) % 12;
    if (draft.meridiem === "PM") hour += 12;
    const date = new Date(
      Number(draft.year),
      Number(draft.month),
      Number(draft.day),
      hour,
      Number(draft.minute),
    );
    upsertTransaction({
      id: draft.id,
      date: date.toISOString(),
      counterparty: draft.counterparty.trim(),
      type: draft.type,
      amount,
      account: draft.account,
    });
    setDraft(null);
    toast.success("Ledger entry saved and sorted chronologically.");
  }

  if (!unlocked) {
    return (
      <Card className="card-elevated">
        <CardHeader className="items-start">
          <span className="grid size-11 place-items-center rounded-xl bg-gold/15 ring-1 ring-gold/40">
            <Lock className="size-5 text-gold" />
          </span>
          <CardTitle className="text-lg">
            {firstTime ? "Create your Security PIN" : "Passkey required"}
          </CardTitle>
          <CardDescription>
            {firstTime
              ? "Display Settings are protected by a 4-digit PIN. Set it once to continue."
              : "Enter your 4-digit Security PIN to open Display Settings."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pin">Security PIN</Label>
            <Input
              id="pin"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              type="password"
              placeholder="••••"
            />
          </div>
          {firstTime && (
            <div className="space-y-2">
              <Label htmlFor="pin2">Confirm PIN</Label>
              <Input
                id="pin2"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                inputMode="numeric"
                type="password"
                placeholder="••••"
              />
            </div>
          )}
          <div className="flex gap-2">
            <Button variant="gold" onClick={handlePin}>
              {firstTime ? "Set PIN & unlock" : "Unlock"}
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="card-elevated">
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Local Transaction Editor</CardTitle>
            <CardDescription>Add, edit or backdate ledger entries for testing.</CardDescription>
          </div>
          <Button variant="gold" size="sm" onClick={() => setDraft(draftFrom())}>
            <Plus className="size-4" /> New entry
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {user.transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
            >
              <div>
                <p className="font-medium">{tx.counterparty}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(tx.date).toLocaleString()} · {tx.type} · {tx.account}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={tx.type === "credit" ? "font-semibold text-success" : "font-semibold"}>
                  {tx.type === "credit" ? "+" : "−"}
                  {money(tx.amount)}
                </span>
                <Button size="icon" variant="ghost" onClick={() => setDraft(draftFrom(tx))}>
                  <Pencil className="size-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => deleteTransaction(tx.id)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
          {user.transactions.length === 0 && (
            <p className="text-sm text-muted-foreground">No entries yet.</p>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Ledger entry</DialogTitle>
            <DialogDescription>Fully customizable date, time, counterparty and amount.</DialogDescription>
          </DialogHeader>
          {draft && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="d-year">Year</Label>
                  <Input id="d-year" value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label>Month</Label>
                  <Select value={draft.month} onValueChange={(v) => setDraft({ ...draft, month: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {months.map((m, i) => (
                        <SelectItem key={m} value={String(i)}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="d-day">Day</Label>
                  <Input id="d-day" value={draft.day} onChange={(e) => setDraft({ ...draft, day: e.target.value })} inputMode="numeric" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="d-hour">Hour</Label>
                  <Input id="d-hour" value={draft.hour} onChange={(e) => setDraft({ ...draft, hour: e.target.value })} inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="d-min">Minute</Label>
                  <Input id="d-min" value={draft.minute} onChange={(e) => setDraft({ ...draft, minute: e.target.value })} inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label>AM / PM</Label>
                  <Select value={draft.meridiem} onValueChange={(v) => setDraft({ ...draft, meridiem: v as "AM" | "PM" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AM">AM</SelectItem>
                      <SelectItem value="PM">PM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="d-cp">Counterparty / recipient</Label>
                <Input id="d-cp" value={draft.counterparty} onChange={(e) => setDraft({ ...draft, counterparty: e.target.value })} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label>Type</Label>
                  <Select value={draft.type} onValueChange={(v) => setDraft({ ...draft, type: v as TxType })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit">Credit</SelectItem>
                      <SelectItem value="debit">Debit</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="d-amt">Amount</Label>
                  <Input id="d-amt" value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} inputMode="decimal" />
                </div>
              </div>

              <div className="space-y-1">
                <Label>Account</Label>
                <Select value={draft.account} onValueChange={(v) => setDraft({ ...draft, account: v as Transaction["account"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="checking">Checking</SelectItem>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="cd">Certificate of Deposit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button variant="gold" className="w-full" onClick={saveDraft}>
                Save entry
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
