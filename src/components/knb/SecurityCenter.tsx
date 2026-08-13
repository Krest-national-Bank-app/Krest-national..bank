import { useState } from "react";
import { toast } from "sonner";
import { QrCode, Smartphone, MessageSquare, Fingerprint } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { updateUser, type Security, type User } from "@/lib/knb-store";

export function SecurityCenter({ user }: { user: User }) {
  const [authOpen, setAuthOpen] = useState(false);
  const [otp, setOtp] = useState("");

  function toggle(key: keyof Security, value: boolean) {
    if (key === "authenticator" && value) {
      setAuthOpen(true);
      return;
    }
    updateUser({ security: { ...user.security, [key]: value } });
    toast.success(`${key === "sms" ? "SMS codes" : "Biometric PIN"} ${value ? "enabled" : "disabled"}.`);
  }

  const rows: Array<{ key: keyof Security; label: string; desc: string; icon: typeof Smartphone }> = [
    { key: "authenticator", label: "Authenticator App", desc: "Time-based codes from your authenticator.", icon: Smartphone },
    { key: "sms", label: "SMS Verification", desc: "One-time codes sent to your phone.", icon: MessageSquare },
    { key: "biometric", label: "Biometric PIN", desc: "Face or fingerprint unlock on this device.", icon: Fingerprint },
  ];

  return (
    <>
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="text-lg">Security &amp; Authentication Center</CardTitle>
          <CardDescription>Layer additional protection on your KNB profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {rows.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
              <div className="flex items-start gap-3">
                <row.icon className="mt-0.5 size-5 text-gold" />
                <div>
                  <p className="font-medium">{row.label}</p>
                  <p className="text-sm text-muted-foreground">{row.desc}</p>
                </div>
              </div>
              <Switch checked={user.security[row.key]} onCheckedChange={(v) => toggle(row.key, v)} />
            </div>
          ))}
          <p className="text-sm text-muted-foreground">
            Security PIN {user.pin ? "is configured" : "not yet set"} for Display Settings.
          </p>
        </CardContent>
      </Card>

      <Dialog open={authOpen} onOpenChange={setAuthOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set up Authenticator App</DialogTitle>
            <DialogDescription>Scan the code, then enter the 6-digit code to verify.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="mx-auto grid size-40 place-items-center rounded-xl border border-gold/40 bg-secondary/40">
              <QrCode className="size-24 text-gold" />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Manual key: KNB-{user.accountId.replace(/-/g, "")}
            </p>
            <div className="space-y-2">
              <Label htmlFor="otp">6-digit verification code</Label>
              <Input
                id="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                placeholder="123456"
              />
            </div>
            <Button
              variant="gold"
              className="w-full"
              onClick={() => {
                if (otp.length !== 6) {
                  toast.error("Enter all 6 digits.");
                  return;
                }
                updateUser({ security: { ...user.security, authenticator: true } });
                setAuthOpen(false);
                setOtp("");
                toast.success("Authenticator app linked.");
              }}
            >
              Verify &amp; enable
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
