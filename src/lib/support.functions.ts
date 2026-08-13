import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  accountId: z.string().min(1),
  name: z.string().min(1),
  message: z.string().min(1).max(4000),
});

export const sendSupportMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env["RESEND_API_KEY"];
    if (!apiKey) return { ok: false, error: "Support email is not configured." };

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "onboarding@resend.dev",
        to: ["philipbenjamin3452@gmail.com"],
        subject: `KNB Support — ${data.name} (${data.accountId})`,
        html: `<h2>New support request</h2>
          <p><strong>Member:</strong> ${data.name}</p>
          <p><strong>Account ID:</strong> ${data.accountId}</p>
          <p><strong>Message:</strong></p>
          <p>${data.message.replace(/</g, "&lt;")}</p>`,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error("Resend error", res.status, body);
      return { ok: false, error: "Could not deliver your message right now." };
    }
    return { ok: true };
  });
