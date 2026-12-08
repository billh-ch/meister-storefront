/** Greek for the legal pages, generated from the [English, Greek] pairs in lib/legal/pages.ts. */
import { legalPairs, LEGAL_LAST_UPDATED } from '@/lib/legal/pages'

export const legalGreek: Record<string, string> = {
  ...legalPairs(),
  [LEGAL_LAST_UPDATED[0]]: LEGAL_LAST_UPDATED[1],
  // Footer, page links, checkout and email copy around the legal pages.
  'Shipping': 'Αποστολή',
  'Returns': 'Επιστροφές',
  'VAT No. (ΑΦΜ) {vat}': 'ΑΦΜ {vat}',
  'Tax office {office}': 'ΔΟΥ {office}',
  'GEMI No. {gemi}': 'Αρ. ΓΕΜΗ {gemi}',
  'By continuing to payment you accept our Terms of Sale. You can withdraw within 14 days of receiving your order, as explained in our Returns policy.':
    'Συνεχίζοντας στην πληρωμή αποδέχεστε τους Όρους πώλησης. Μπορείτε να υπαναχωρήσετε εντός 14 ημερών από την παραλαβή της παραγγελίας, όπως εξηγείται στην πολιτική Επιστροφών.',
  'Show map': 'Εμφάνιση χάρτη',
  'The map loads from Google Maps, which may set cookies and receive your IP address.':
    'Ο χάρτης φορτώνεται από τους Χάρτες Google, που μπορεί να ορίσουν cookies και να λάβουν τη διεύθυνση IP σας.',
  'Open in Google Maps': 'Άνοιγμα στους Χάρτες Google',
  'Returns and your rights': 'Επιστροφές και δικαιώματά σας',
  'You can withdraw from this purchase within 14 days of receiving it, without giving a reason, by telling us at {email}. You pay the cost of sending items back; we refund you, including the original standard delivery charge, within 14 days. Made-to-measure and custom items are excluded. Every product has the 2-year legal guarantee of conformity.':
    'Μπορείτε να υπαναχωρήσετε από την αγορά εντός 14 ημερών από την παραλαβή, χωρίς να δηλώσετε λόγο, ενημερώνοντάς μας στο {email}. Το κόστος επιστροφής των προϊόντων το επιβαρύνεστε εσείς· σας επιστρέφουμε τα χρήματα, μαζί με το αρχικό τυπικό κόστος αποστολής, εντός 14 ημερών. Εξαιρούνται τα προϊόντα κατά παραγγελία και τα εξατομικευμένα. Κάθε προϊόν καλύπτεται από τη νόμιμη εγγύηση συμμόρφωσης 2 ετών.',
  'Returns policy and withdrawal form': 'Πολιτική επιστροφών και έντυπο υπαναχώρησης',
  'Terms of Sale: {url}': 'Όροι πώλησης: {url}',
  'Read the Privacy Policy for how we use cart, account and order data, and the Shipping, Returns and Terms of Sale pages for delivery, returns and the conditions of sale. The About page describes the equipment categories and how to choose a product. Contact customer service directly for help with sizing, product availability or an existing order; public product pages cannot show private order details.':
    'Διαβάστε την Πολιτική απορρήτου για τον τρόπο που χρησιμοποιούμε τα δεδομένα καλαθιού, λογαριασμού και παραγγελιών, και τις σελίδες Αποστολή, Επιστροφές και Όροι πώλησης για την παράδοση, τις επιστροφές και τους όρους αγοράς. Η σελίδα «Σχετικά» περιγράφει τις κατηγορίες εξοπλισμού και πώς να επιλέξετε προϊόν. Επικοινωνήστε απευθείας με την εξυπηρέτηση πελατών για βοήθεια με μεγέθη, διαθεσιμότητα ή υπάρχουσα παραγγελία· οι δημόσιες σελίδες προϊόντων δεν εμφανίζουν ιδιωτικά στοιχεία παραγγελιών.',
}
