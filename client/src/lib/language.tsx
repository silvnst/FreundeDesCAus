import { createContext, useContext, useState, useEffect } from "react";

export type Lang = "de" | "fr";

export const translations = {
  de: {
    siteTitle: "Freunde des CAus",
    heroTitle: "Werde ein Freund des CAus",
    heroDesc: "Der CAus wird dieses Jahr von der Zofingia HSG gestellt. Mit deiner Unterstützung trägst du dazu bei, dass unsere Traditionen weiterleben.",
    benefitsTitle: "Werde ein Freund des CAus",
    benefitsSubtitle: "Jeder Unterstützer wird automatisch Teil des exklusiven Donatoren-Clubs.",
    benefit1: "Exklusives Donatorengeschenk (abholbar am CF oder versendet)",
    benefit2: "Ewiger Dank und maximale Steilheit des CAus",
    causIntroBtn: "Der CAus stellt sich vor",
    footerText: "CAus — Vielen Dank für deine Unterstützung.",
    support: "Unterstützen",
    donate: "Spenden",
    soldOut: "Ausverkauft",
    unlimited: "Unbegrenzt",
    minAmount: "Mindestbetrag: 100 CHF",
    supportersLabel: "Unterstützer:",
    anonymous: "Anonym",
    leaderboardTitle: "Top Spendende",
    amountPlaceholder: "Betrag in CHF",
    checkoutTitle: "Unterstützung bestätigen",
    checkoutDesc: "Fülle das Formular aus, um deine Unterstützung verbindlich zuzusagen.",
    firstName: "Vorname",
    lastName: "Nachname",
    vulgo: "Vulgo (optional)",
    phone: "Telefon",
    email: "E-Mail (optional)",
    comment: "Kommentar (optional)",
    stayAnonymous: "Ich möchte anonym bleiben (Vulgo nicht öffentlich anzeigen)",
    submit: "Verbindlich zusagen",
    sending: "Wird gesendet...",
    thankYouTitle: "Herzlichen Dank, Farbenbruder!",
    thankYouBody: "Deine Unterstützung wurde registriert. Wir freuen uns, dich als Freund des CAus begrüssen zu dürfen. Du erhältst in Kürze weitere Informationen.",
    backToOverview: "Zurück zur Übersicht",
    freeContribLabel: "ab 100 CHF",
    free: "Gratis",
  },
  fr: {
    siteTitle: "Amis du CAus",
    heroTitle: "Devenir un ami du CAus",
    heroDesc: "Le CAus est assuré cette année par la Zofingia HSG. Grâce à ton soutien, tu contribues à la pérennité de nos traditions.",
    benefitsTitle: "Devenir un ami du CAus",
    benefitsSubtitle: "Chaque donateur devient automatiquement membre du club exclusif des donateurs.",
    benefit1: "Cadeau de donateur exclusif (à retirer au CF ou envoyé)",
    benefit2: "Gratitude éternelle et prestige maximal du CAus",
    causIntroBtn: "Présentation du CAus",
    footerText: "CAus — Merci beaucoup pour ton soutien.",
    support: "Soutenir",
    donate: "Donner",
    soldOut: "Épuisé",
    unlimited: "Illimité",
    minAmount: "Montant minimum: 100 CHF",
    supportersLabel: "Supporters:",
    anonymous: "Anonyme",
    leaderboardTitle: "Top Donateurs",
    amountPlaceholder: "Montant en CHF",
    checkoutTitle: "Confirmer le soutien",
    checkoutDesc: "Remplis le formulaire pour confirmer ton soutien.",
    firstName: "Prénom",
    lastName: "Nom",
    vulgo: "Vulgo (optionnel)",
    phone: "Téléphone",
    email: "E-mail (optionnel)",
    comment: "Commentaire (optionnel)",
    stayAnonymous: "Je veux rester anonyme (ne pas afficher mon Vulgo publiquement)",
    submit: "Confirmer",
    sending: "Envoi en cours...",
    thankYouTitle: "Merci beaucoup, Farbenbruder!",
    thankYouBody: "Ton soutien a été enregistré. Nous sommes ravis de t'accueillir comme ami du CAus. Tu recevras bientôt de plus amples informations.",
    backToOverview: "Retour à l'aperçu",
    freeContribLabel: "dès 100 CHF",
    free: "Gratuit",
  },
} as const;

export type TranslationKey = keyof typeof translations.de;

interface LanguageContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "de",
  setLang: () => {},
  t: (key) => translations.de[key],
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem("caus-lang");
    return stored === "fr" ? "fr" : "de";
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("caus-lang", l);
  };

  const t = (key: TranslationKey): string => translations[lang][key];

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
