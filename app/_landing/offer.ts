/* The only file allowed to declare a price, a date, a time or a destination. */

/* Guard on a positive number: .env.example ships every key blank, and
   Number('') is 0, which would advertise and charge 0 € without an error. */
const RAW = Number(process.env.NEXT_PUBLIC_PRICE_EUR);
export const PRICE_EUR = Number.isFinite(RAW) && RAW > 0 ? RAW : 9.99;
export const PRICE_CENTS = Math.round(PRICE_EUR * 100);
export const CURRENCY = 'EUR';
export const PRICE = `${PRICE_EUR.toLocaleString('fr-FR')} €`;

export const WORKSHOP_NAME = 'Atelier parental de 2 heures en direct';

export const EVENT_DATE = '19 janvier 2027';
export const EVENT_DAY = 'Mardi';
/* ⚠️ Not in the source ("L'heure exacte de début ... reste à confirmer").
   Leave empty until SuperMe confirms; every surface shows a TODO meanwhile. */
export const START_TIME = '';

export const CHECKOUT_HREF = '/checkout';
export const CTA_LABEL = `Je réserve ma place pour ${PRICE}`;

export const WHATSAPP_INVITE = (process.env.NEXT_PUBLIC_WHATSAPP_INVITE ?? '').trim();

/* The source's per-visitor launch-price window, same storage key as the
   client's HTML so a visitor who saw the preview keeps the same deadline. */
export const EARLYBIRD = {
  storageKey: 'superme-2027-01-19-earlybird-expiry-v1',
  durationMs: 20 * 60 * 1000,
} as const;
