import { log } from "./index";

  const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
  const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN || "freunde-des-caus.ch";
  const MAILGUN_FROM = `CAus <info@${MAILGUN_DOMAIN}>`;
  export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "silvan.stoeckli2@gmail.com";

  function isConfigured(): boolean {
    return !!(MAILGUN_API_KEY && MAILGUN_DOMAIN);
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
    if (!isConfigured()) {
      log("Mailgun not configured — skipping order confirmation email");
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

    const formData = new URLSearchParams();
    formData.append("from", MAILGUN_FROM);
    formData.append("to", data.userEmail);
    formData.append("subject", "Deine Unterstützung des CAus — Bestätigung");
    formData.append("text", text);
    formData.append("html", html);

    try {
      const credentials = Buffer.from(`api:${MAILGUN_API_KEY}`).toString("base64");
      const response = await fetch(
        `https://api.mailgun.net/v3/${MAILGUN_DOMAIN}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formData.toString(),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        log(`Failed to send confirmation email: ${response.status} ${errorText}`);
      } else {
        log(`Confirmation email sent to ${data.userEmail}`);
      }
    } catch (error) {
      log(`Failed to send confirmation email: ${error}`);
    }
  }
  