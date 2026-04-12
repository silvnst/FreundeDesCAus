import { log } from "./index";

const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN || "freunde-des-caus.ch";
const MAILGUN_FROM = `CAus <info@${MAILGUN_DOMAIN}>`;
export const ADMIN_EMAIL =
  process.env.ADMIN_EMAIL || "silvan.stoeckli2@gmail.com";

function isConfigured(): boolean {
  return !!(MAILGUN_API_KEY && MAILGUN_DOMAIN);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export interface OrderEmailData {
  firstName: string;
  lastName: string;
  vulgo?: string | null;
  userEmail?: string;
  productTitle: string;
  amountPledged: number;
  lang?: "de" | "fr";
}

async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  if (!isConfigured()) {
    log("Mailgun not configured — skipping email");
    return;
  }

  const formData = new URLSearchParams();
  formData.append("from", MAILGUN_FROM);
  formData.append("to", params.to);
  formData.append("subject", params.subject);
  formData.append("text", params.text);
  formData.append("html", params.html);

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
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    log(`Failed to send email to ${params.to}: ${response.status} ${errorText}`);
  } else {
    log(`Email sent to ${params.to}`);
  }
}

function donorEmailContent(data: OrderEmailData, lang: "de" | "fr") {
  const safe = {
    firstName: escapeHtml(data.firstName),
    productTitle: escapeHtml(data.productTitle),
    vulgo: data.vulgo ? escapeHtml(data.vulgo) : null,
  };

  if (lang === "fr") {
    const vulgoLine = safe.vulgo ? `\nTon Vulgo: ${safe.vulgo}` : "";
    const text = `Cher/Chère ${data.firstName},

Merci beaucoup pour ton soutien au CC!

Ton engagement a été enregistré avec succès:

Produit: ${data.productTitle}
Montant: ${data.amountPledged} CHF${vulgoLine}

Nous sommes ravis de t'accueillir comme ami du CC. Tu recevras bientôt de plus amples informations.

Cordiales salutations,
Ton CC`;

    const html = `
<div style="font-family: 'Merriweather', Georgia, serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #e60004;">Merci beaucoup, ${safe.firstName}!</h2>
  <p>Ton soutien au CC a été enregistré avec succès.</p>
  <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
    <p style="margin: 4px 0;"><strong>Produit:</strong> ${safe.productTitle}</p>
    <p style="margin: 4px 0;"><strong>Montant:</strong> ${data.amountPledged} CHF</p>
    ${safe.vulgo ? `<p style="margin: 4px 0;"><strong>Vulgo:</strong> ${safe.vulgo}</p>` : ""}
  </div>
  <p>Nous sommes ravis de t'accueillir comme ami du CC. Tu recevras bientôt de plus amples informations.</p>
  <p>Cordiales salutations,<br/>Ton CC</p>
</div>`;

    return {
      subject: "Ton soutien au CC — Confirmation",
      text,
      html,
    };
  }

  // German (default)
  const vulgoLine = safe.vulgo ? `\nDein Vulgo: ${safe.vulgo}` : "";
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
  <h2 style="color: #e60004;">Herzlichen Dank, ${safe.firstName}!</h2>
  <p>Deine Unterstützung des CAus wurde erfolgreich registriert.</p>
  <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
    <p style="margin: 4px 0;"><strong>Produkt:</strong> ${safe.productTitle}</p>
    <p style="margin: 4px 0;"><strong>Betrag:</strong> ${data.amountPledged} CHF</p>
    ${safe.vulgo ? `<p style="margin: 4px 0;"><strong>Vulgo:</strong> ${safe.vulgo}</p>` : ""}
  </div>
  <p>Wir freuen uns, dich als Freund des CAus begrüssen zu dürfen. Du erhältst in Kürze weitere Informationen.</p>
  <p>Herzliche Grüsse,<br/>Dein CAus</p>
</div>`;

  return {
    subject: "Deine Unterstützung des CAus — Bestätigung",
    text,
    html,
  };
}

function adminEmailContent(data: OrderEmailData) {
  const safe = {
    firstName: escapeHtml(data.firstName),
    lastName: escapeHtml(data.lastName),
    productTitle: escapeHtml(data.productTitle),
    vulgo: data.vulgo ? escapeHtml(data.vulgo) : null,
    userEmail: data.userEmail ? escapeHtml(data.userEmail) : null,
  };

  const text = `Neue Unterstützung eingegangen:

Name: ${data.firstName} ${data.lastName}
Vulgo: ${data.vulgo || "—"}
E-Mail: ${data.userEmail || "—"}
Produkt: ${data.productTitle}
Betrag: ${data.amountPledged} CHF`;

  const html = `
<div style="font-family: 'Merriweather', Georgia, serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #e60004;">Neue Unterstützung</h2>
  <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
    <p style="margin: 4px 0;"><strong>Name:</strong> ${safe.firstName} ${safe.lastName}</p>
    <p style="margin: 4px 0;"><strong>Vulgo:</strong> ${safe.vulgo || "—"}</p>
    <p style="margin: 4px 0;"><strong>E-Mail:</strong> ${safe.userEmail || "—"}</p>
    <p style="margin: 4px 0;"><strong>Produkt:</strong> ${safe.productTitle}</p>
    <p style="margin: 4px 0;"><strong>Betrag:</strong> ${data.amountPledged} CHF</p>
  </div>
</div>`;

  return {
    subject: `Neue Unterstützung: ${data.productTitle} — ${data.amountPledged} CHF`,
    text,
    html,
  };
}

export async function sendOrderEmails(data: OrderEmailData): Promise<void> {
  const lang = data.lang || "de";

  // Always notify admin
  const admin = adminEmailContent(data);
  sendEmail({
    to: ADMIN_EMAIL,
    ...admin,
  }).catch((err) => log(`Admin email failed: ${err}`));

  // Send confirmation to donor if they provided an email
  if (data.userEmail) {
    const donor = donorEmailContent(data, lang);
    sendEmail({
      to: data.userEmail,
      ...donor,
    }).catch((err) => log(`Donor email failed: ${err}`));
  }
}
