import { createContext, useContext, useState } from "react";

export type Lang = "de" | "fr";

export const translations = {
  de: {
    siteTitle: "Freunde des CAus",
    heroTitle: "Werde ein Freund des CAus",
    heroDesc:
      "Der CAus wird dieses Jahr von der Zofingia HSG gestellt. Mit deiner Unterstützung trägst du dazu bei, dass unsere Traditionen weiterleben.",
    benefitsTitle: "Vorteile als Freund des CAus",
    benefitsSubtitle:
      "Jeder Unterstützer wird automatisch Teil des exklusiven Donatoren-Clubs.",
    benefit1: "Exklusives Donatorengeschenk (abholbar am CF oder versendet)",
    benefit2: "Ewiger Dank und maximale Steilheit des CAus",
    productsTitle: "Unterstützungsmöglichkeiten",
    leaderboardShowAll: "Alle anzeigen",
    sponsorCta:
      "Du möchtest ein Inserat mit deiner Firma sponsern oder den CAus sonst unterstützen? Melde dich gerne!",
    sponsorCtaBtn: "Kontakt aufnehmen",
    causIntroBtn: "Der CAus stellt sich vor",
    causWebsiteLink: "Mehr über den CAus",
    footerText:
      "Centralausschuss HSG 2026/27 — Vielen Dank für deine Unterstützung.",
    support: "Unterstützen",
    donate: "Spenden",
    soldOut: "Ausverkauft",
    unlimited: "Unbegrenzt",
    minAmount: "Mindestbetrag: 50 CHF",
    supportersLabel: "Unterstützer:",
    anonymous: "Anonym",
    leaderboardTitle: "Top Spendende",
    amountPlaceholder: "Betrag in CHF",
    checkoutTitle: "Unterstützung bestätigen",
    checkoutDesc: "Fülle das Formular aus, um deine Unterstützung zuzusagen.",
    firstName: "Vorname",
    lastName: "Nachname",
    vulgo: "Vulgo (optional)",
    phone: "Telefon",
    email: "E-Mail (optional)",
    comment: "Kommentar (optional)",
    stayAnonymous:
      "Ich möchte anonym bleiben (Vulgo nicht öffentlich anzeigen)",
    submit: "Verbindlich zusagen",
    sending: "Wird gesendet...",
    thankYouTitle: "Herzlichen Dank, lieber Farbenbruder!",
    thankYouBody:
      "Deine Zusage wurde registriert. Wir freuen uns, dich als Freund des CAus begrüssen zu dürfen. Du erhältst in Kürze weitere Informationen.",
    backToOverview: "Zurück zur Übersicht",
    freeContribLabel: "ab 50 CHF",
    freeContribFallback: "ab 50 CHF",
    free: "Gratis",
    errorGeneric: "Fehler",
    amountLabel: "Betrag (CHF)",
    urgencyPre: "Nur noch",
    urgencyPost: "übrig!",
    privacyNote:
      "Deine Daten werden ausschliesslich für die Bearbeitung deiner Unterstützung verwendet.",
    statsSupporters: "Freunde haben bereits zugesagt",
    statsPledged: "CHF bereits versprochen",
    benefitHeading1: "Exklusives Donatorengeschenk",
    benefitHeading2: "Ewiger Dank & maximale Steilheit",
    validFirstName: "Vorname ist erforderlich",
    validLastName: "Nachname ist erforderlich",
    validPhone: "Telefonnummer ist erforderlich",
    validEmail: "Ungültige E-Mail-Adresse",
    placeholderFirstName: "Max",
    placeholderLastName: "Muster",
    placeholderVulgo: "Dein Vulgo",
    placeholderPhone: "+41 79 123 45 67",
    placeholderEmail: "max@beispiel.ch",
    placeholderComment: "Deine Nachricht...",
    // Admin
    adminLoginTitle: "Admin Login",
    adminPasswordLabel: "Passwort",
    adminPasswordPlaceholder: "Admin-Passwort",
    adminWrongPassword: "Falsches Passwort",
    adminSignIn: "Anmelden",
    adminDashboardTitle: "Admin Dashboard",
    adminBackToMain: "Hauptseite",
    adminLogout: "Abmelden",
    adminTotalPledged: "Gesamtbetrag zugesagt",
    adminTotalOrders: "Gesamtbestellungen",
    adminTabOrders: "Bestellungen",
    adminTabProducts: "Produkte",
    adminLoading: "Laden...",
    adminNoOrders: "Noch keine Bestellungen vorhanden.",
    adminColDate: "Datum",
    adminColName: "Name",
    adminColVulgo: "Vulgo",
    adminColEmail: "E-Mail",
    adminColPhone: "Telefon",
    adminColProduct: "Produkt",
    adminColAmount: "Betrag",
    adminColComment: "Kommentar",
    adminColPublic: "Öffentlich",
    adminColAmountPublic: "Betrag öffentlich",
    adminColTitle: "Titel",
    adminColPrice: "Preis",
    adminColStock: "Bestand",
    adminColLimited: "Begrenzt",
    adminColActions: "Aktionen",
    adminAddProduct: "Neues Produkt",
    adminYes: "Ja",
    adminNo: "Nein",
    adminVariablePrice: "Variabel",
    adminNewProductTitle: "Neues Produkt",
    adminEditProductTitle: "Produkt bearbeiten",
    adminNewProductDesc: "Erstelle ein neues Unterstützungs-Angebot.",
    adminEditProductDesc: "Bearbeite die Produktdetails.",
    adminFieldTitle: "Titel",
    adminFieldPrice: "Preis (CHF, leer für variabel)",
    adminFieldDescription: "Beschreibung (DE)",
    adminFieldDescriptionFr: "Beschreibung (FR)",
    adminFieldTitleFr: "Titel (FR)",
    adminFieldMaxStock: "Max. Bestand",
    adminFieldCurrentStock: "Aktueller Bestand",
    adminFieldLimited: "Begrenzt verfügbar",
    adminSave: "Speichern",
    adminDeleteProductTitle: "Produkt löschen",
    adminDeleteProductDesc:
      "Dieses Produkt und alle zugehörigen Bestellungen werden unwiderruflich gelöscht. Bist du sicher?",
    adminDeleteOrderTitle: "Bestellung löschen",
    adminDeleteOrderDesc:
      "Diese Bestellung wird unwiderruflich gelöscht. Der Bestand des Produkts wird wiederhergestellt. Bist du sicher?",
    adminCancel: "Abbrechen",
    adminDelete: "Löschen",
    adminToastProductCreated: "Produkt erstellt",
    adminToastProductUpdated: "Produkt aktualisiert",
    adminToastStockReset: "Bestand zurückgesetzt",
    adminToastVisibilityUpdated: "Sichtbarkeit aktualisiert",
    adminToastProductDeleted: "Produkt gelöscht",
    adminToastOrderDeleted: "Bestellung gelöscht",
    priceUndisclosed: "Betrag nicht öffentlich",
  },
  fr: {
    siteTitle: "Amis du CC",
    heroTitle: "Devenir un ami du CC",
    heroDesc:
      "Le CC est assuré cette année par la Zofingia HSG. Grâce à ton soutien, tu contribues à la pérennité de nos traditions.",
    benefitsTitle: "Ce que tu reçois",
    benefitsSubtitle:
      "Chaque donateur devient automatiquement membre du club exclusif des donateurs.",
    benefit1: "Cadeau de donateur exclusif (à retirer au CF ou envoyé)",
    benefit2: "Gratitude éternelle et prestige maximal du CC",
    productsTitle: "Possibilités de soutien",
    leaderboardShowAll: "Voir tout",
    sponsorCta:
      "Tu souhaites sponsoriser une annonce avec ton entreprise ou soutenir le CC autrement? N'hésite pas à nous contacter!",
    sponsorCtaBtn: "Nous contacter",
    causIntroBtn: "Présentation du CC",
    causWebsiteLink: "En savoir plus sur le CC",
    footerText: "CC HSG 2026/27 — Merci beaucoup pour ton soutien.",
    support: "Soutenir",
    donate: "Donner",
    soldOut: "Épuisé",
    unlimited: "Illimité",
    minAmount: "Montant minimum: 50 CHF",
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
    stayAnonymous:
      "Je veux rester anonyme (ne pas afficher mon Vulgo publiquement)",
    submit: "Confirmer",
    sending: "Envoi en cours...",
    thankYouTitle: "Merci beaucoup, Farbenbruder!",
    thankYouBody:
      "Ton engagement a été enregistré. Nous sommes ravis de t'accueillir comme ami du CC. Tu recevras bientôt de plus amples informations.",
    backToOverview: "Retour à l'aperçu",
    freeContribLabel: "dès 50 CHF",
    freeContribFallback: "dès 50 CHF",
    free: "Gratuit",
    errorGeneric: "Erreur",
    amountLabel: "Montant (CHF)",
    urgencyPre: "Plus que",
    urgencyPost: "disponibles!",
    privacyNote:
      "Tes données sont utilisées exclusivement pour le traitement de ton soutien.",
    statsSupporters: "amis ont déjà promis leur soutien",
    statsPledged: "CHF déjà promis",
    benefitHeading1: "Cadeau exclusif de donateur",
    benefitHeading2: "Gratitude éternelle & prestige du CC",
    validFirstName: "Prénom est requis",
    validLastName: "Nom est requis",
    validPhone: "Numéro de téléphone est requis",
    validEmail: "Adresse e-mail invalide",
    placeholderFirstName: "Marc",
    placeholderLastName: "Dupont",
    placeholderVulgo: "Ton Vulgo",
    placeholderPhone: "+41 79 123 45 67",
    placeholderEmail: "marc@exemple.ch",
    placeholderComment: "Ton message...",
    // Admin
    adminLoginTitle: "Admin Login",
    adminPasswordLabel: "Mot de passe",
    adminPasswordPlaceholder: "Mot de passe admin",
    adminWrongPassword: "Mot de passe incorrect",
    adminSignIn: "Se connecter",
    adminDashboardTitle: "Tableau de bord",
    adminBackToMain: "Page principale",
    adminLogout: "Déconnexion",
    adminTotalPledged: "Total promis",
    adminTotalOrders: "Total commandes",
    adminTabOrders: "Commandes",
    adminTabProducts: "Produits",
    adminLoading: "Chargement...",
    adminNoOrders: "Aucune commande pour l'instant.",
    adminColDate: "Date",
    adminColName: "Nom",
    adminColVulgo: "Vulgo",
    adminColEmail: "E-mail",
    adminColPhone: "Téléphone",
    adminColProduct: "Produit",
    adminColAmount: "Montant",
    adminColComment: "Commentaire",
    adminColPublic: "Public",
    adminColAmountPublic: "Montant visible",
    adminColTitle: "Titre",
    adminColPrice: "Prix",
    adminColStock: "Stock",
    adminColLimited: "Limité",
    adminColActions: "Actions",
    adminAddProduct: "Nouveau produit",
    adminYes: "Oui",
    adminNo: "Non",
    adminVariablePrice: "Variable",
    adminNewProductTitle: "Nouveau produit",
    adminEditProductTitle: "Modifier le produit",
    adminNewProductDesc: "Crée une nouvelle offre de soutien.",
    adminEditProductDesc: "Modifie les détails du produit.",
    adminFieldTitle: "Titre",
    adminFieldPrice: "Prix (CHF, vide = variable)",
    adminFieldDescription: "Description (DE)",
    adminFieldDescriptionFr: "Description (FR)",
    adminFieldTitleFr: "Titre (FR)",
    adminFieldMaxStock: "Stock max.",
    adminFieldCurrentStock: "Stock actuel",
    adminFieldLimited: "Disponibilité limitée",
    adminSave: "Enregistrer",
    adminDeleteProductTitle: "Supprimer le produit",
    adminDeleteProductDesc:
      "Ce produit et toutes ses commandes seront supprimés définitivement. Es-tu sûr(e)?",
    adminDeleteOrderTitle: "Supprimer la commande",
    adminDeleteOrderDesc:
      "Cette commande sera supprimée définitivement. Le stock du produit sera restauré. Es-tu sûr(e)?",
    adminCancel: "Annuler",
    adminDelete: "Supprimer",
    adminToastProductCreated: "Produit créé",
    adminToastProductUpdated: "Produit mis à jour",
    adminToastStockReset: "Stock réinitialisé",
    adminToastVisibilityUpdated: "Visibilité mise à jour",
    adminToastProductDeleted: "Produit supprimé",
    adminToastOrderDeleted: "Commande supprimée",
    priceUndisclosed: "Montant non public",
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
