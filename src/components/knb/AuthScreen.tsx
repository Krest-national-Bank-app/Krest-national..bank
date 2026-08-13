import { useState } from "react";
import { toast } from "sonner";
import { Building2, Mail, Phone, Chrome, ShieldCheck, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { registerUser, signIn, recoverByAccountId, updateUser } from "@/lib/knb-store";

export function AuthScreen() {
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [method, setMethod] = useState<"email" | "phone" | "social">("email");

  const [signInOpen, setSignInOpen] = useState(false);
  const [siId, setSiId] = useState("");
  const [siPass, setSiPass] = useState("");
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryId, setRecoveryId] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  function handleRegister() {
    if (method !== "social" && (!identifier.trim() || password.length < 4)) {
      toast.error("Enter your details and a password of at least 4 characters.");
      return;
    }
    const user = registerUser({
      name: name.trim() || "New Member",
      identifier:
        method === "social" ? `sso-${Date.now().toString().slice(-6)}@krest.bank` : identifier.trim(),
      method,
      password: method === "social" ? "sso-linked" : password,
    });
    toast.success(`Welcome to KNB — your account ID is ${user.accountId}`);
  }

  return (
    <div className="min-h-screen brand-gradient">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-5 py-14 lg:flex-row lg:items-center">
        <div className="flex-1 space-y-6">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-xl bg-gold/15 ring-1 ring-gold/40">
              <Building2 className="size-6 text-gold" />
            </span>
            <div>
              <p className="font-display text-lg font-bold tracking-tight">Krest National Bank</p>
              <p className="text-xs uppercase tracking-[0.2em] text-gold">KNB</p>
            </div>
          </div>
          <h1 className="max-w-xl text-4xl font-bold leading-tight sm:text-5xl">
            Krest National Bank — <span className="gold-gradient-text">Elevating Your Financial Future</span>
          </h1>
          <p className="text-lg text-muted-foreground">Personal Digital Banking Dashboard</p>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {[
              "High-yield savings, CDs and goal buckets in one place",
              "Bank-grade security center with 2FA options",
              "Live support with real human follow-up",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-gold" /> {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card/90 p-6 card-elevated backdrop-blur">
          <h2 className="text-xl font-semibold">Create your account</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We&apos;ll issue a unique 10-digit account ID instantly.
          </p>

          <Tabs value={method} onValueChange={(v) => setMethod(v as typeof method)} className="mt-5">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="email">
                <Mail className="mr-1 size-4" /> Email
              </TabsTrigger>
              <TabsTrigger value="phone">
                <Phone className="mr-1 size-4" /> Phone
              </TabsTrigger>
              <TabsTrigger value="social">
                <Chrome className="mr-1 size-4" /> SSO
              </TabsTrigger>
            </TabsList>

            <div className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" />
              </div>

              <TabsContent value="email" className="m-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input id="email" type="email" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com" />
                </div>
              </TabsContent>
              <TabsContent value="phone" className="m-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input id="phone" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="+1 555 0134" />
                </div>
              </TabsContent>
              <TabsContent value="social" className="m-0">
                <p className="rounded-lg border border-border bg-secondary/40 p-3 text-sm text-muted-foreground">
                  Continue with single sign-on. We&apos;ll link a verified identity to your new KNB profile.
                </p>
              </TabsContent>

              {method !== "social" && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                </div>
              )}

              <Button variant="gold" className="w-full" onClick={handleRegister}>
                {method === "social" ? "Continue with SSO" : "Open my account"}
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => setSignInOpen(true)}>
                Already a member? Sign in
              </Button>
            </div>
          </Tabs>
        </div>
      </div>

      <Dialog open={signInOpen} onOpenChange={setSignInOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign in to KNB</DialogTitle>
            <DialogDescription>Use your email, phone or 10-digit account ID.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="si-id">Email, phone or account ID</Label>
              <Input id="si-id" value={siId} onChange={(e) => setSiId(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="si-pass">Password</Label>
              <Input id="si-pass" type="password" value={siPass} onChange={(e) => setSiPass(e.target.value)} />
            </div>
            <Button
              variant="gold"
              className="w-full"
              onClick={() => {
                if (signIn(siId, siPass)) toast.success("Welcome back to Krest National Bank.");
                else toast.error("We couldn't verify those credentials.");
              }}
            >
              Sign in
            </Button>
            <Button
              variant="link"
              className="w-full text-gold"
              onClick={() => {
                setSignInOpen(false);
                setRecoveryOpen(true);
              }}
            >
              <KeyRound className="mr-1 size-4" /> Account Recovery / Forgot Password
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={recoveryOpen} onOpenChange={setRecoveryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Account Recovery</DialogTitle>
            <DialogDescription>Enter your 10-digit account ID (e.g. 4839-2018-92).</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={recoveryId}
              onChange={(e) => setRecoveryId(e.target.value)}
              placeholder="4839-2018-92"
              inputMode="numeric"
            />
            <Button
              variant="gold"
              className="w-full"
              onClick={() => {
                if (recoverByAccountId(recoveryId)) {
                  setRecoveryOpen(false);
                  setResetOpen(true);
                } else {
                  toast.error("No profile found for that account ID.");
                }
              }}
            >
              Verify account ID
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set New Password</DialogTitle>
            <DialogDescription>Your new credentials are saved to this browser.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="np">New password</Label>
              <Input id="np" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cp">Confirm password</Label>
              <Input id="cp" type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} />
            </div>
            <Button
              variant="gold"
              className="w-full"
              onClick={() => {
                if (newPass.length < 4) {
                  toast.error("Use at least 4 characters.");
                  return;
                }
                if (newPass !== confirmPass) {
                  toast.error("Passwords do not match.");
                  return;
                }
                updateUser({ password: newPass });
                setResetOpen(false);
                toast.success("Password updated.");
              }}

            >
              Update password
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
