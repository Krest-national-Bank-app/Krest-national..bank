import { useState } from "react";
import { toast } from "sonner";
import { Headset, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useServerFn } from "@tanstack/react-start";
import { sendSupportMessage } from "@/lib/support.functions";
import type { User } from "@/lib/knb-store";

interface Msg {
  id: number;
  from: "agent" | "you";
  text: string;
}

export function SupportWidget({ user }: { user: User | null }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 1,
      from: "agent",
      text: "Welcome to Krest National Bank support. How can we help you today?",
    },
  ]);
  const send = useServerFn(sendSupportMessage);

  async function submit() {
    const text = input.trim();
    if (!text) return;
    setInput("");
    setMessages((m) => [...m, { id: Date.now(), from: "you", text }]);
    setSending(true);
    try {
      const res = await send({
        data: {
          accountId: user?.accountId ?? "guest",
          name: user?.name ?? "Guest visitor",
          message: text,
        },
      });
      if (res.ok) {
        setMessages((m) => [
          ...m,
          { id: Date.now() + 1, from: "agent", text: "Thanks — a KNB specialist has your message and will reply by email shortly." },
        ]);
        toast.success("Support response received", {
          description: "A specialist is reviewing your request.",
        });
      } else {
        toast.error(res.error ?? "Message could not be delivered.");
      }
    } catch {
      toast.error("Network issue — please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {open && (
        <div className="fixed inset-x-3 bottom-20 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-border bg-card card-elevated sm:inset-x-auto sm:right-6 sm:w-88">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border bg-secondary/50 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">KNB Live Support</p>
              <p className="text-xs text-muted-foreground">Typically replies in minutes</p>
            </div>
            <Button size="icon" variant="ghost" onClick={() => setOpen(false)} aria-label="Close support chat">
              <X className="size-4" />
            </Button>
          </div>
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.from === "you"
                      ? "ml-auto max-w-[85%] rounded-2xl bg-primary px-3 py-2 text-sm text-primary-foreground"
                      : "max-w-[85%] rounded-2xl bg-secondary px-3 py-2 text-sm"
                  }
                >
                  {m.text}
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="flex items-center gap-2 border-t border-border p-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="Type your message…"
            />
            <Button size="icon" variant="gold" onClick={submit} disabled={sending} aria-label="Send message">
              <Send className="size-4" />
            </Button>
          </div>
        </div>
      )}

      <Button
        variant="gold"
        className="fixed bottom-4 right-4 z-50 rounded-full shadow-lg"
        onClick={() => setOpen((o) => !o)}
      >
        <Headset className="size-4" /> Support
      </Button>
    </>
  );
}
