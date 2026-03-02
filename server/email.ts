import nodemailer from "nodemailer";
import { log } from "./index";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587");
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || SMTP_USER;

function isConfigured(): boolean {
  return !!(SMTP_HOST && SMTP_USER && SMTP_PASS);
}

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!isConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  }
  return transporter;
}

interface OrderEmailData {
  firstName: string;
  lastName: string;
  vulgo?: string | null;
  userEmail: string;
  productTitle: string;
  amountPledged: number;
}

export async function sendOrderConfirmation(data: OrderEmailData): Promise<void> {
  const transport = getTransporter();
  if (!transport) {
    log("SMTP not configured — skipping order confirmation email");
    return;
  }

  const vulgoLine = data.vulgo ? `\nDein Vulgo: ${data.vulgo}` : "";

  const text = `Lieber ${data.firstName},

Herzlichen Dank für deine Unterstützung des CAus!

Deine Zusage wurde erfolgreich registriert:

Produkt: ${data.productTitle}
Betrag: ${data.amountPledged} CHF${vulgoLine}

Wir freuen uns, dich als Freund des CAus begrüssen zu dürfen. Du erhältst in Kürze weitere Informationen.

Herzliche Grüsse,
Dein CAus`;

  const html = `
<div style="font-family: 'Merriweather', Georgia, serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #e60004;">Herzlichen Dank, ${data.firstName}!</h2>
  <p>Deine Unterstützung des CAus wurde erfolgreich registriert.</p>
  <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
    <p style="margin: 4px 0;"><strong>Produkt:</strong> ${data.productTitle}</p>
    <p style="margin: 4px 0;"><strong>Betrag:</strong> ${data.amountPledged} CHF</p>
    ${data.vulgo ? `<p style="margin: 4px 0;"><strong>Vulgo:</strong> ${data.vulgo}</p>` : ""}
  </div>
  <p>Wir freuen uns, dich als Freund des CAus begrüssen zu dürfen. Du erhältst in Kürze weitere Informationen.</p>
  <p>Herzliche Grüsse,<br/>Dein CAus</p>
</div>`;

  try {
    await transport.sendMail({
      from: SMTP_FROM,
      to: data.userEmail,
      subject: "Deine Unterstützung des CAus — Bestätigung",
      text,
      html,
    });
    log(`Confirmation email sent to ${data.userEmail}`);
  } catch (error) {
    log(`Failed to send confirmation email: ${error}`);
  }
}
