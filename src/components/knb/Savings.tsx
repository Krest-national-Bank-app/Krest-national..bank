import { useState } from "react";
import { toast } from "sonner";
import { PiggyBank, Landmark, Target, Repeat, Sparkles, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  cdRate,
  compoundGrowth,
  money,
  uid,
  updateUser,
  type CD,
  type GoalBucket,
  type User,
} from "@/lib/knb-store";

const schedules = ["off", "daily", "weekly", "monthly"] as const;

export function Savings({ user }: { user: User }) {
  const [simDays, setSimDays] = useState(365);
  const [cdAmount, setCdAmount] = useState("5000");
  const [cdTerm, setCdTerm] = useState<CD["termMonths"]>(12);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState(2500);

  const projected = compoundGrowth(user.savings, user.savingsApy, simDays);
  const interest = projected - user.savings;

  function simulate() {
    updateUser((u) => ({
      savings: Number(compoundGrowth(u.savings, u.savingsApy, simDays).toFixed(2)),
      simulatedDays: u.simulatedDays + simDays,
    }));
    toast.success(`Fast-forwarded ${simDays} days — ${money(interest)} interest credited.`);
  }

  function addCd() {
    const principal = Number(cdAmount);
    if (!principal || principal <= 0) {
      toast.error("Enter a valid deposit amount.");
      return;
    }
    const cd: CD = {
      id: uid(),
      principal,
      termMonths: cdTerm,
      apy: cdRate(cdTerm),
      openedAt: new Date().toISOString(),
    };
    updateUser((u) => ({ cds: [cd, ...u.cds] }));
    toast.success(`${cdTerm}-month CD opened at ${cd.apy}% APY.`);
  }

  function addGoal() {
    if (!goalName.trim()) {
      toast.error("Name your goal bucket.");
      return;
    }
    const goal: GoalBucket = {
      id: uid(),
      name: goalName.trim(),
      target: goalTarget,
      saved: 0,
      recurring: "monthly",
    };
    updateUser((u) => ({ goals: [...u.goals, goal] }));
    setGoalName("");
    toast.success(`"${goal.name}" bucket created.`);
  }

  function patchGoal(id: string, patch: Partial<GoalBucket>) {
    updateUser((u) => ({ goals: u.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  }

  return (
    <Tabs defaultValue="hysa" className="space-y-5">
      <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
        <TabsTrigger value="hysa" className="shrink-0">
          <PiggyBank className="mr-1 size-4" /> HYSA
        </TabsTrigger>
        <TabsTrigger value="cds" className="shrink-0">
          <Landmark className="mr-1 size-4" /> CDs
        </TabsTrigger>
        <TabsTrigger value="goals" className="shrink-0">
          <Target className="mr-1 size-4" /> Goal Buckets
        </TabsTrigger>
        <TabsTrigger value="rules" className="shrink-0">
          <Repeat className="mr-1 size-4" /> Recurring
        </TabsTrigger>
      </TabsList>

      <TabsContent value="hysa" className="space-y-4">
        <Card className="card-elevated">
          <CardHeader>
            <CardDescription>High-Yield Savings Account</CardDescription>
            <CardTitle className="text-3xl">{money(user.savings)}</CardTitle>
            <Badge className="w-fit bg-gold/15 text-gold">{user.savingsApy}% APY</Badge>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["Daily interest", compoundGrowth(user.savings, user.savingsApy, 1) - user.savings],
                ["Monthly interest", compoundGrowth(user.savings, user.savingsApy, 30) - user.savings],
                ["Annual interest", compoundGrowth(user.savings, user.savingsApy, 365) - user.savings],
              ].map(([label, value]) => (
                <div key={label as string} className="rounded-xl border border-border bg-secondary/40 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{label as string}</p>
                  <p className="mt-1 text-lg font-semibold text-gold">{money(value as number)}</p>
                </div>
              ))}
            </div>
            <div className="space-y-3 rounded-xl border border-border p-4">
              <div className="flex items-center justify-between text-sm">
                <span>Simulate {simDays} days ahead</span>
                <span className="font-semibold text-gold">+{money(interest)}</span>
              </div>
              <Slider value={[simDays]} min={30} max={1825} step={30} onValueChange={(v) => setSimDays(v[0] ?? simDays)} />
              <Button variant="gold" onClick={simulate}>
                <Sparkles className="size-4" /> Simulate Growth
              </Button>
              {user.simulatedDays > 0 && (
                <p className="text-xs text-muted-foreground">
                  Ledger fast-forwarded {user.simulatedDays} days in total.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="cds" className="space-y-4">
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="text-lg">Open a Certificate of Deposit</CardTitle>
            <CardDescription>Fixed terms with maturity calculator.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cd-amt">Deposit amount</Label>
                <Input id="cd-amt" value={cdAmount} onChange={(e) => setCdAmount(e.target.value)} inputMode="decimal" />
              </div>
              <div className="space-y-2">
                <Label>Term</Label>
                <Select value={String(cdTerm)} onValueChange={(v) => setCdTerm(Number(v) as CD["termMonths"])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[3, 6, 12, 24].map((t) => (
                      <SelectItem key={t} value={String(t)}>
                        {t} months — {cdRate(t as CD["termMonths"])}% APY
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm">
              Value at maturity:{" "}
              <span className="font-semibold text-gold">
                {money(compoundGrowth(Number(cdAmount) || 0, cdRate(cdTerm), cdTerm * 30.44))}
              </span>
            </div>
            <Button variant="gold" onClick={addCd}>
              <Plus className="size-4" /> Open CD
            </Button>
          </CardContent>
        </Card>

        {user.cds.map((cd) => {
          const maturity = new Date(cd.openedAt);
          maturity.setMonth(maturity.getMonth() + cd.termMonths);
          return (
            <Card key={cd.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
                <div>
                  <p className="font-semibold">
                    {cd.termMonths}-month CD · {cd.apy}% APY
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Matures {maturity.toLocaleDateString()} · {money(cd.principal)} deposited
                  </p>
                </div>
                <p className="text-lg font-semibold text-gold">
                  {money(compoundGrowth(cd.principal, cd.apy, cd.termMonths * 30.44))}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </TabsContent>

      <TabsContent value="goals" className="space-y-4">
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="text-lg">New goal bucket</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input placeholder="Vacation, New car, Emergency Fund…" value={goalName} onChange={(e) => setGoalName(e.target.value)} />
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Target</span>
                <span className="font-semibold text-gold">{money(goalTarget)}</span>
              </div>
              <Slider value={[goalTarget]} min={250} max={50000} step={250} onValueChange={(v) => setGoalTarget(v[0] ?? goalTarget)} />
            </div>
            <Button variant="gold" onClick={addGoal}>
              <Plus className="size-4" /> Create bucket
            </Button>
          </CardContent>
        </Card>

        {user.goals.map((goal) => (
          <Card key={goal.id}>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{goal.name}</p>
                <span className="text-sm text-muted-foreground">
                  {money(goal.saved)} / {money(goal.target)}
                </span>
              </div>
              <Progress value={Math.min(100, (goal.saved / goal.target) * 100)} />
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Adjust target</p>
                <Slider
                  value={[goal.target]}
                  min={250}
                  max={50000}
                  step={250}
                  onValueChange={(v) => patchGoal(goal.id, { target: v[0] ?? goal.target })}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {schedules.map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={goal.recurring === s ? "gold" : "goldOutline"}
                    onClick={() => patchGoal(goal.id, { recurring: s })}
                  >
                    {s === "off" ? "No auto-transfer" : s}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    patchGoal(goal.id, {
                      saved: Number(compoundGrowth(goal.saved + 250, user.savingsApy, 30).toFixed(2)),
                    });
                    toast.success(`${goal.name} advanced one month.`);
                  }}
                >
                  <Sparkles className="size-4" /> Simulate Growth
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      <TabsContent value="rules">
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="text-lg">Recurring transfer rules</CardTitle>
            <CardDescription>Automate movement from checking into savings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {schedules
              .filter((s) => s !== "off")
              .map((s) => (
                <div key={s} className="flex items-center justify-between rounded-xl border border-border p-4">
                  <div>
                    <p className="font-medium capitalize">{s} auto-transfer</p>
                    <p className="text-sm text-muted-foreground">Move funds to your HYSA {s}.</p>
                  </div>
                  <Switch
                    checked={user.recurring.checkingToSavings === s}
                    onCheckedChange={(on) =>
                      updateUser({ recurring: { checkingToSavings: on ? s : "off" } })
                    }
                  />
                </div>
              ))}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
