/** Published on dive-meister.com, whose footer and policy identify dive-meister.gr. */
export const BUSINESS_CONTACT = {
  email: 'info@dive-meister.com', telephone: '+302105317549', displayTelephone: '+30 210 5317549',
  streetAddress: 'Leoforos Athinon 387', addressLocality: 'Egaleo', postalCode: '12243', addressCountry: 'GR',
  source: 'https://dive-meister.com/', privacySource: 'https://dive-meister.com/23876-2/',
} as const

/**
 * The seller's legal identity, shown on the legal pages, in the footer and in
 * customer emails (EU e-commerce and consumer-rights information duties).
 * These are public registry identifiers, not secrets.
 */
export const LEGAL_ENTITY = {
  /** Registered name and form (Ε.Ε. = limited partnership), exactly as in GEMI. */
  name: 'MEISTER DIVING Ε.Ε.',
  /** ΑΦΜ (Greek tax/VAT number). The EU VAT id is EL + ΑΦΜ. */
  vatNumber: '802717727',
  /** ΓΕΜΗ (General Commercial Registry) number. */
  gemiNumber: '181485501000',
  /** ΔΟΥ (tax office). A Greek proper name, shown as is in both languages. */
  taxOffice: 'ΚΕΦΟΔΕ Αττικής',
} as const
