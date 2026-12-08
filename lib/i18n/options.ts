import { translate } from './index'

/**
 * Greek for product OPTION names and values (WooCommerce attributes), which
 * WooCommerce stores in one language only. Display only: carts, variation
 * matching and WooCommerce orders keep the original English values.
 *
 * Kept apart from the UI dictionaries so short catalogue words ("Gold",
 * "Black") can never change interface text, and so missing entries are easy
 * to spot. Values that read the same in Greek (sizes, lengths, thicknesses,
 * model names, the S/MS/M/MH/H stiffness codes) are deliberately absent and
 * shown unchanged. Greek drafted for owner review.
 */
export const optionGreek: Record<string, string> = {
  // Option names
  'Belt Color': 'Χρώμα ζώνης',
  'Color': 'Χρώμα',
  'Foot Pocket': 'Πέδιλο',
  'Length': 'Μήκος',
  'Logo Color': 'Χρώμα λογότυπου',
  'Nerve Stiffness': 'Σκληρότητα νεύρων',
  'Shoe Size': 'Νούμερο παπουτσιού',
  'Size': 'Μέγεθος',
  'Skin Color': 'Χρώμα επιφάνειας',
  'Stiffness': 'Σκληρότητα',
  'Thickness': 'Πάχος',

  // Colours
  'All Black': 'Ολόμαυρο',
  'Black': 'Μαύρο',
  'Blue': 'Μπλε',
  'Blue/Black': 'Μπλε/Μαύρο',
  'Brown': 'Καφέ',
  'Emerald': 'Σμαραγδί',
  'Gold': 'Χρυσό',
  'Green': 'Πράσινο',
  'Grey': 'Γκρι',
  'Light blue': 'Γαλάζιο',
  'Lilac': 'Λιλά',
  'Lime': 'Λαχανί',
  'Orange': 'Πορτοκαλί',
  'Pink': 'Ροζ',
  'Purple': 'Μωβ',
  'Red': 'Κόκκινο',
  'Sand': 'Άμμου',
  'Silver': 'Ασημί',
  'Steel Black': 'Ατσαλί μαύρο',
  'Teal': 'Πετρόλ',
  'Turquoise': 'Τιρκουάζ',
  'White': 'Λευκό',
  'Yellow': 'Κίτρινο',

  // Words
  'Hard Nerves': 'Σκληρά νεύρα',
  'Soft Nerves': 'Μαλακά νεύρα',
  'Made to measure': 'Επί μέτρω',
  'No foot pocket': 'Χωρίς πέδιλο',
}

/** An option name or value in the shopper's language; unknown text is returned unchanged. */
export function translateOption(locale: string, text: string): string {
  if (locale !== 'el') return text
  return Object.hasOwn(optionGreek, text) ? optionGreek[text] : translate('el', text)
}

/** "Black · Gold" → "Μαύρο · Χρυσό". */
export function translateOptionList(locale: string, text: string, separator = ' · '): string {
  return locale === 'el' ? text.split(separator).map(part => translateOption(locale, part)).join(separator) : text
}
