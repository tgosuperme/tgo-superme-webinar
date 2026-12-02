/* ⚠️ Checkout and thank-you strings written by LAUNCH (the client's HTML has
   none for these pages). Kept in one file so a native reviewer, or NO-BRAINER,
   can go through them in a single pass. Facts still come from offer.ts. */

export const CHECKOUT_UI = {
  back: 'Retour',
  headline: 'Ajoutez vos coordonnées pour réserver votre place.',
  summaryEyebrow: 'Récapitulatif',
  summaryHeading: 'Votre atelier, en détail',
  bonusesLabel: '3 bonus offerts',
  bonusValue: 'Offert',
  total: 'Total',
  totalNote: 'Paiement unique',
  totalToday: 'Total aujourd’hui',
  methodTitle: 'Paiement par carte bancaire',
  methodBody: 'Visa, Mastercard et autres cartes, sur une page de paiement sécurisée.',
  formEyebrow: 'Vos coordonnées',
  formHeading: 'Où devons-nous envoyer votre confirmation ?',
  formHint: 'Votre confirmation et le lien du groupe WhatsApp sont envoyés à ces coordonnées.',
  fields: {
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'E-mail',
    city: 'Ville',
    country: 'Pays',
    phone: 'Téléphone',
    occupation: 'Vous êtes',
    occupationPlaceholder: 'Choisissez une option',
  },
  errors: {
    firstName: 'Indiquez votre prénom.',
    lastName: 'Indiquez votre nom.',
    email: 'Indiquez une adresse e-mail valide.',
    city: 'Indiquez votre ville.',
    phone: 'Indiquez un numéro de téléphone valide.',
    occupation: 'Choisissez une option.',
    notConfigured: 'Le paiement n’est pas encore activé. Aucun montant n’a été débité.',
    generic: 'Le paiement n’a pas pu démarrer. Veuillez réessayer.',
  },
  busy: 'Ouverture du paiement…',
  pointers: ['Paiement sécurisé par Razorpay', 'Connexion chiffrée SSL', 'Paiement unique'],
  consentBefore: 'En continuant, vous acceptez les ',
  consentTerms: 'conditions générales',
  consentMiddle: ' et la ',
  consentPrivacy: 'politique de confidentialité',
  consentAfter: ' de SuperMe.',
} as const;

export const OCCUPATION_OPTIONS = [
  { value: 'working_professional', label: 'En activité professionnelle' },
  { value: 'homemaker', label: 'Parent au foyer' },
] as const;

/* `iso` is ISO 3166-1 alpha-2 (Meta's country key), `dial` the calling code.
   Markets per source-facts.md: France, Switzerland, UK, plus French-speaking
   neighbours. */
export const COUNTRIES = [
  { iso: 'fr', dial: '+33', label: 'France (+33)' },
  { iso: 'ch', dial: '+41', label: 'Suisse (+41)' },
  { iso: 'be', dial: '+32', label: 'Belgique (+32)' },
  { iso: 'lu', dial: '+352', label: 'Luxembourg (+352)' },
  { iso: 'mc', dial: '+377', label: 'Monaco (+377)' },
  { iso: 'ca', dial: '+1', label: 'Canada (+1)' },
  { iso: 'gb', dial: '+44', label: 'Royaume-Uni (+44)' },
  { iso: 'de', dial: '+49', label: 'Allemagne (+49)' },
  { iso: 'es', dial: '+34', label: 'Espagne (+34)' },
  { iso: 'it', dial: '+39', label: 'Italie (+39)' },
  { iso: 'pt', dial: '+351', label: 'Portugal (+351)' },
  { iso: 'nl', dial: '+31', label: 'Pays-Bas (+31)' },
  { iso: 'ma', dial: '+212', label: 'Maroc (+212)' },
  { iso: 'dz', dial: '+213', label: 'Algérie (+213)' },
  { iso: 'tn', dial: '+216', label: 'Tunisie (+216)' },
  { iso: 'sn', dial: '+221', label: 'Sénégal (+221)' },
  { iso: 'ci', dial: '+225', label: 'Côte d’Ivoire (+225)' },
  { iso: 'us', dial: '+1', label: 'États-Unis (+1)' },
] as const;

export const THANKYOU_UI = {
  sealLabel: 'Inscription confirmée',
  headline: 'Votre place est réservée.',
  sub: 'Merci. Il reste une seule étape pour ne rien manquer.',
  receipt: 'Référence de paiement',
  stepEyebrow: 'Étape suivante',
  stepTitle: 'Rejoignez le groupe WhatsApp maintenant.',
  stepBody:
    'C’est votre bonus 2, la communauté d’entraide autour des écrans. C’est aussi là que nous partageons le lien Zoom, les rappels et vos ressources.',
  stepCta: 'Rejoindre le groupe WhatsApp',
  stepHint: 'S’ouvre dans WhatsApp · 1 clic',
  stepMissing: 'lien d’invitation du groupe WhatsApp (NEXT_PUBLIC_WHATSAPP_INVITE)',
  detailsEyebrow: 'Votre atelier',
  insideEyebrow: 'Ce que vous recevez',
  earlyTitle: 'Connectez-vous 5 minutes avant le début.',
  earlyBody: 'Installez Zoom, vérifiez votre son, et prévoyez un moment au calme pour l’atelier.',
  prepEyebrow: 'Pour bien vous préparer',
  prep: [
    'Notez la date dans votre agenda.',
    'Rejoignez le groupe WhatsApp.',
    'Pensez à une situation récente autour des écrans que vous aimeriez mieux gérer.',
    'Préparez de quoi prendre des notes.',
  ],
  finalTitle: 'Une dernière chose : rejoignez le groupe.',
  finalBody: 'Sans le groupe, vous risquez de manquer le lien Zoom.',
} as const;
