import { useState } from "react";
import { toast } from "sonner";
import {
  Building2,
  Copy,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Settings2,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Savings } from "./Savings";
import { DisplaySettings } from "./DisplaySettings";
import { SecurityCenter } from "./SecurityCenter";
import { money, signOut, sortTransactions, type User } from "@/lib/knb-store";

type Section = "overview" | "savings" | "security" | "display";

const nav: Array<{ id: Section; label: string; icon: typeof Wallet }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "savings", label: "Savings", icon: PiggyBank },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "display", label: "Display Settings", icon: Settings2 },
];

export function Dashboard({ user }: { user: User }) {
  const [section, setSection] = useState<Section>("overview");
  const transactions = sortTransactions(user.transactions);

  async function copyId() {
    try {
      await navigator.clipboard.writeText(user.accountId);
      toast.success("Account ID copied");
    } catch {
      toast.error("Copy is unavailable in this browser.");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-navy-deep/95 backdrop-blur">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold/15 ring-1 ring-gold/40">
              <Building2 className="size-5 text-gold" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold">Krest National Bank</p>
              <p className="truncate text-xs text-muted-foreground">Personal Digital Banking Dashboard</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {nav.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={section === item.id ? "gold" : "ghost"}
              className="shrink-0"
              onClick={() => setSection(item.id)}
            >
              <item.icon className="size-4" />
              {item.label}
            </Button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 pb-28 sm:px-6">
        <Card className="brand-gradient card-elevated border-gold/25">
          <CardHeader className="gap-3">
            <CardDescription className="text-gold">
              Krest National Bank — Elevating Your Financial Future
            </CardDescription>
            <CardTitle className="truncate text-xl">Welcome back, {user.name}</CardTitle>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-gold/30 bg-navy-deep/50 px-3 py-2">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Account ID</p>
                <p className="truncate font-mono text-base font-semibold tracking-wider text-gold">
                  {user.accountId}
                </p>
              </div>
              <Button size="icon" variant="goldOutline" onClick={copyId} aria-label="Copy account ID">
                <Copy className="size-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border/60 bg-card/60 p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Checking</p>
              <p className="mt-1 text-2xl font-bold">{money(user.checking)}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-card/60 p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Savings</p>
              <p className="mt-1 text-2xl font-bold">{money(user.savings)}</p>
              <Badge className="mt-2 bg-gold/15 text-gold">{user.savingsApy}% APY</Badge>
            </div>
          </CardContent>
        </Card>

        {section === "overview" && (
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="text-lg">Transaction history</CardTitle>
              <CardDescription>Sorted newest first, across all accounts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{tx.counterparty}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {new Date(tx.date).toLocaleString()} · {tx.account}
                    </p>
                  </div>
                  <p
                    className={
                      tx.type === "credit"
                        ? "shrink-0 font-semibold text-success"
                        : "shrink-0 font-semibold"
                    }
                  >
                    {tx.type === "credit" ? "+" : "−"}
                    {money(tx.amount)}
                  </p>
                </div>
              ))}
              {transactions.length === 0 && (
                <p className="text-sm text-muted-foreground">No transactions yet.</p>
              )}
            </CardContent>
          </Card>
        )}

        {section === "savings" && <Savings user={user} />}
        {section === "security" && <SecurityCenter user={user} />}
        {section === "display" && (
          <DisplaySettings user={user} onClose={() => setSection("overview")} />
        )}
      </main>

      <footer className="border-t border-border/70 bg-navy-deep px-4 pb-20 pt-6 text-center sm:pb-6 text-xs text-muted-foreground">
        © 2026 Krest National Bank. All rights reserved.
      </footer>
    </div>
  );
}
