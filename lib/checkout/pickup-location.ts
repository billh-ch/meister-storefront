/**
 * Store pickup details shown at checkout and in pickup emails. English source
 * strings; the Greek lives in the i18n dictionary like all other copy.
 * Change opening hours here (and their Greek in lib/i18n/dictionaries/shopper.ts).
 */
export const PICKUP_ADDRESS = 'Leoforos Athinon 387, 12243 Egaleo'
export const PICKUP_HOURS = [
  'Mon & Wed: 10:00–18:00',
  'Tue, Thu & Fri: 10:00–20:30',
  'Sat: 10:00–15:00',
  'Sun: closed',
] as const
