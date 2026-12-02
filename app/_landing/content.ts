/* Every landing string, verbatim from
   _intake/SuperMe_Webinar_French_Dark_Alternating_Final.html, in page order.
   Prices and dates come from offer.ts. */
import { EVENT_DATE, EVENT_DAY, PRICE, WORKSHOP_NAME } from './offer';

export const META = {
  title: 'Conflits autour des écrans : une approche plus sereine | SuperMe',
};

export const HERO = {
  eyebrow: WORKSHOP_NAME,
  audience: 'Pour les parents d’enfants de 6 à 11 ans, épuisés par les conflits quotidiens autour des écrans',
  headline: 'Amenez votre enfant à lâcher les écrans ',
  headlineEm: 'et retrouvez des soirées plus sereines en famille.',
  mechanism: 'Avec des outils concrets issus de la psychologie de l’enfant',
  reassure: 'Sans crier, sans menacer, sans céder.',
  speaker: {
    kicker: 'Votre intervenante',
    name: 'Nathalie Lamarque',
    role: 'Psychologue et coach parentale',
    alt: 'Portrait de Nathalie Lamarque',
  },
  tiles: [
    { icon: 'calendar', strong: EVENT_DATE, small: EVENT_DAY },
    { icon: 'clock', strong: '2 heures', small: 'Atelier en direct' },
    { icon: 'video', strong: 'En direct sur Zoom', small: 'En français' },
    { icon: 'book', strong: 'Cahier pratique', small: '+ questions-réponses en direct' },
  ],
  priceBadge: 'Tarif de lancement',
  fine: 'Posez des limites avec bienveillance. Gagnez en confiance dans votre rôle de parent.',
  inclusions: [
    { icon: 'video', text: 'Atelier de 2 heures en direct' },
    { icon: 'gift', text: '3 bonus offerts' },
    { icon: 'people', text: 'Communauté d’entraide privée pour les parents' },
  ],
} as const;

export const CURRICULUM = {
  title: 'En seulement ',
  titleEm: '2 heures,',
  titleAfter: ' vous apprendrez à…',
  cards: [
    {
      img: '/img/curriculum-1.webp',
      w: 780,
      h: 320,
      alt: 'Un parent écoute son enfant exprimer ses émotions',
      title: 'Comprendre votre enfant',
      items: [
        'Comprendre pourquoi il est si difficile d’arrêter un jeu ou une vidéo.',
        'Repérer les besoins que votre enfant cherche peut-être à satisfaire grâce aux écrans.',
        'Identifier ce qui déclenche la colère, les pleurs ou le refus lorsqu’il faut éteindre les écrans.',
        'Aider votre enfant à gérer sa frustration sans minimiser ce qu’il ressent.',
      ],
    },
    {
      img: '/img/curriculum-2.webp',
      w: 800,
      h: 600,
      alt: 'Une mère maintient calmement une limite pendant que son fils lui rend une tablette.',
      title: 'Réagir avec assurance',
      items: [
        'Utiliser une méthode de dialogue en 3 étapes lorsqu’il faut éteindre les écrans.',
        'Savoir quoi dire lorsque votre enfant pleure, se met en colère ou refuse d’arrêter.',
        'Dire non avec bienveillance, sans menaces ni négociations interminables.',
        'Gérer votre propre frustration avant qu’une dispute ne s’envenime.',
      ],
    },
    {
      img: '/img/curriculum-3.webp',
      w: 800,
      h: 600,
      alt: 'Des parents et leur enfant préparent ensemble un tableau de routines familiales.',
      title: 'Instaurer des routines familiales plus sereines',
      items: [
        'Définir ensemble des règles claires sur les écrans, adaptées à l’âge de votre enfant.',
        'Aider votre enfant à passer des écrans à une autre activité, avec moins de négociations.',
        'Mettre en place des routines régulières pour les repas du soir, les devoirs et le coucher.',
        'Partager davantage de moments de complicité avec votre enfant et réduire les rapports de force.',
      ],
    },
  ],
  fine: 'Repartez avec des outils concrets pour votre prochaine discussion autour des écrans.',
} as const;

export const CHALLENGES = {
  title: 'Ces situations ',
  titleEm: 'vous parlent-elles ?',
  items: [
    '« Encore cinq minutes ! » se transforme en une demi-heure de plus.',
    'Votre enfant se met en colère ou pleure lorsqu’il faut éteindre les écrans.',
    'Vous répétez la même demande jusqu’à perdre patience.',
    'Le repas du soir, les devoirs ou le coucher deviennent sources de conflits autour des écrans.',
    'Vous fixez des règles, mais finissez par céder pour éviter une nouvelle dispute.',
    'Vous menacez votre enfant de le priver d’écrans, puis vous le regrettez.',
  ],
  fine: 'Apprenez à poser des limites fermes tout en préservant le lien avec votre enfant.',
} as const;

export const BONUSES = {
  title: 'Inscrivez-vous dès aujourd’hui et recevez ',
  titleEm: 'ces 3 bonus OFFERTS',
  intro: 'Des ressources pratiques pour appliquer à la maison ce que vous aurez appris.',
  cards: [
    {
      kicker: 'BONUS 1',
      img: '/img/bonus-1.webp',
      w: 900,
      h: 466,
      alt: 'Illustration du cahier pratique numérique pour des écrans sans conflit et de ses fiches',
      title: 'Le cahier pratique pour des écrans sans conflit',
      body: 'Des réflexions guidées et un plan concret pour des habitudes plus sereines autour des écrans.',
    },
    {
      kicker: 'BONUS 2',
      img: '/img/bonus-2.webp',
      w: 654,
      h: 980,
      alt: 'Simulation de conversation dans la communauté WhatsApp, et non de véritables témoignages',
      title: 'La communauté d’entraide autour des écrans',
      body: 'Un groupe WhatsApp privé pour partager vos expériences, vos idées et vous encourager mutuellement.',
    },
    {
      kicker: 'BONUS 3',
      img: '/img/bonus-3.webp',
      w: 900,
      h: 435,
      alt: 'Illustration des accords familiaux, plannings et cartes de dialogue',
      title: 'La boîte à outils pour des écrans plus sereins',
      body: 'Des cartes de dialogue, des accords familiaux, des plannings et des listes à cocher, prêts à l’emploi.',
    },
  ],
  disclosure: 'Visuels illustratifs des ressources. La conversation WhatsApp est une simulation.',
  bookTitle: 'Accédez à l’atelier de 2 heures en direct + aux 3 bonus ',
  bookTitleEm: `Pour seulement ${PRICE}`,
  fine: 'Paiement unique · Les 3 bonus inclus',
} as const;

export const MENTOR = {
  title: 'Découvrez votre ',
  titleEm: 'intervenante',
  img: '/img/nathalie-lamarque.webp',
  alt: 'Portrait de Nathalie Lamarque, intervenante de l’atelier',
  name: 'Nathalie Lamarque',
  role: 'Psychologue et coach parentale',
  specialty: 'Spécialisée dans les relations parents-enfants et l’impact du numérique sur les enfants',
  bio: [
    'Nathalie associe psychologie et coaching pour aider les familles à mieux se comprendre, à surmonter les difficultés relationnelles et à améliorer leur quotidien à la maison.',
    'Son activité comprend également la formation et la supervision de coachs, ainsi que des ressources pédagogiques pour les parents et une masterclass sur le numérique dans la vie familiale.',
  ],
  bioStrong:
    'Lors de cet atelier, elle vous aidera à comprendre pourquoi votre enfant refuse d’éteindre les écrans et à découvrir des moyens concrets de poser des limites sans fragiliser le lien qui vous unit.',
  fine: 'Atelier de 2 heures en direct · Les 3 bonus inclus',
} as const;

export const FAQ = {
  title: 'Questions ',
  titleEm: 'fréquentes',
  items: [
    {
      q: 'À qui s’adresse cet atelier ?',
      a: 'Il s’adresse aux parents d’enfants de 6 à 11 ans qui rencontrent des difficultés lorsque le temps d’écran prend fin : disputes, négociations ou fortes émotions. Aucune formation préalable à la parentalité n’est nécessaire.',
    },
    {
      q: 'J’ai déjà essayé les minuteurs, les règles et les restrictions. En quoi cet atelier est-il différent ?',
      a: 'Plutôt que de vous concentrer uniquement sur la durée d’utilisation des écrans, Nathalie vous aidera à comprendre pourquoi il est difficile de s’arrêter et à vous exercer à dire et à faire ce qui convient lorsque votre enfant résiste.',
    },
    {
      q: 'Dois-je interdire les écrans ou devenir plus strict ?',
      a: 'Non. L’objectif est de vous aider à poser des limites claires et réalistes tout en préservant votre lien avec votre enfant. Vous apprendrez à accueillir ses émotions sans pour autant céder.',
    },
    {
      q: 'Avec quoi repartirai-je à l’issue de l’atelier ?',
      a: 'Une méthode concrète en trois étapes pour éteindre les écrans, des idées pour des routines familiales plus sereines, le cahier pratique pour des écrans sans conflit, la boîte à outils pour des écrans plus sereins et l’accès au groupe WhatsApp privé d’entraide entre parents.',
    },
    {
      q: 'Comment se déroule l’atelier en direct ? Un replay sera-t-il disponible ?',
      a: `L’atelier de deux heures est prévu le ${EVENT_DATE}, en direct sur Zoom et en français, avec un temps consacré aux questions d’ordre général. L’heure exacte de début et les éventuelles possibilités de replay restent à confirmer.`,
    },
    {
      q: 'Y a-t-il des frais supplémentaires ?',
      a: `Le tarif de lancement est de ${PRICE}, atelier en direct et trois bonus compris. Aucun supplément n’est demandé pour ces prestations. Un éventuel coaching personnalisé, facultatif, ferait l’objet d’une prestation distincte.`,
    },
  ],
  bookTitle: BONUSES.bookTitle,
  bookTitleEm: BONUSES.bookTitleEm,
  fine: 'Paiement unique · Atelier en ligne et en direct · Les 3 bonus inclus',
} as const;

/* The source's countdown and expiry labels. */
export const EARLYBIRD_COPY = {
  running: 'Fin du tarif de lancement dans',
  ended: 'Tarif de lancement expiré',
  endedOffer: 'Offre de lancement terminée',
} as const;
