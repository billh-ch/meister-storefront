/**
 * Customer legal pages: Shipping, Returns (withdrawal, legal guarantee, care,
 * model withdrawal form), Terms of Sale and Privacy.
 *
 * Every sentence is written as an [English, Greek] pair, side by side, so the
 * two languages cannot drift apart and a reviewer can read them together. The
 * English text is the page source (and the i18n key); the Greek dictionary is
 * generated from the same pairs (lib/i18n/dictionaries/legal.ts).
 *
 * Legal basis and research notes: docs/guides/legal-pages.md. Change a policy
 * here, in both languages, and update `LEGAL_LAST_UPDATED`.
 */
import { BUSINESS_CONTACT, LEGAL_ENTITY } from '@/lib/business-contact'

/** [English, Greek]. A plain string is identical in both languages (prices, names). */
export type Bilingual = readonly [en: string, el: string]
type Cell = Bilingual | string

export interface LegalSection {
  /** Anchor id, e.g. `withdrawal-form` (linked from the order confirmation email). */
  id?: string
  heading: Bilingual
  paragraphs?: Bilingual[]
  items?: Bilingual[]
  table?: { head: Cell[]; rows: Cell[][] }
  /** Paragraphs shown after the list/table. */
  notes?: Bilingual[]
  /** Render as a bordered box (the model withdrawal form). */
  boxed?: boolean
}
export interface LegalPage { title: Bilingual; description: Bilingual; sections: LegalSection[] }

export const LEGAL_LAST_UPDATED: Bilingual = ['Last updated: 8 December 2026', 'Τελευταία ενημέρωση: 8 Δεκεμβρίου 2026']

const E = BUSINESS_CONTACT.email
const P = BUSINESS_CONTACT.displayTelephone
const N = LEGAL_ENTITY.name
const ADDRESS_EN = `${BUSINESS_CONTACT.streetAddress}, ${BUSINESS_CONTACT.postalCode} ${BUSINESS_CONTACT.addressLocality}, Greece`
const ADDRESS_EL = `Λεωφ. Αθηνών 387, ${BUSINESS_CONTACT.postalCode} Αιγάλεω`

/** One sentence identifying the seller, reused on Terms and Privacy. */
const SELLER: Bilingual = [
  `${N} (a Greek limited partnership), ${ADDRESS_EN}. VAT No. (ΑΦΜ) ${LEGAL_ENTITY.vatNumber}, tax office ${LEGAL_ENTITY.taxOffice}, General Commercial Registry (ΓΕΜΗ) No. ${LEGAL_ENTITY.gemiNumber}. Email ${E}, telephone ${P}.`,
  `${N} (ετερόρρυθμη εταιρεία), ${ADDRESS_EL}. ΑΦΜ ${LEGAL_ENTITY.vatNumber}, ΔΟΥ ${LEGAL_ENTITY.taxOffice}, Αρ. ΓΕΜΗ ${LEGAL_ENTITY.gemiNumber}. Email ${E}, τηλέφωνο ${P}.`,
]

export const legalPages: Record<'/shipping' | '/returns' | '/terms' | '/privacy', LegalPage> = {
  '/shipping': {
    title: ['Shipping & Delivery', 'Αποστολή & Παράδοση'],
    description: [
      'Meister delivery times and prices for courier, BOX NOW lockers and free store pickup in Greece and Cyprus.',
      'Χρόνοι και κόστος παράδοσης Meister με courier, θυρίδες BOX NOW και δωρεάν παραλαβή από το κατάστημα, σε Ελλάδα και Κύπρο.',
    ],
    sections: [
      {
        heading: ['Dispatch and delivery times', 'Χρόνοι αποστολής και παράδοσης'],
        paragraphs: [[
          'Orders for items in stock are dispatched within 1 working day of payment. Working days are Monday to Friday, except Greek public holidays. After dispatch, delivery usually takes:',
          'Οι παραγγελίες για διαθέσιμα προϊόντα αποστέλλονται εντός 1 εργάσιμης ημέρας από την πληρωμή. Εργάσιμες είναι οι ημέρες Δευτέρα έως Παρασκευή, εκτός των επίσημων αργιών. Μετά την αποστολή, η παράδοση διαρκεί συνήθως:',
        ]],
        items: [
          ['Mainland Greece: 1–3 working days.', 'Ηπειρωτική Ελλάδα: 1–3 εργάσιμες ημέρες.'],
          ['Greek islands and remote areas: 2–5 working days.', 'Νησιά και δυσπρόσιτες περιοχές: 2–5 εργάσιμες ημέρες.'],
          ['Cyprus: 3–7 working days.', 'Κύπρος: 3–7 εργάσιμες ημέρες.'],
        ],
        notes: [
          [
            'These are the carriers’ usual times, not guarantees. Weather, strikes or ferry schedules can cause delays.',
            'Οι χρόνοι αυτοί είναι οι συνήθεις των μεταφορικών εταιρειών και όχι εγγυημένοι. Καιρικές συνθήκες, απεργίες ή δρομολόγια πλοίων μπορεί να προκαλέσουν καθυστέρηση.',
          ],
          [
            'If an item you ordered is not in stock, we contact you with the expected dispatch date. In every case we deliver within 30 days of your order, unless we agree a different date with you. If we cannot, you can cancel the order and we refund everything you paid without delay.',
            'Αν ένα προϊόν της παραγγελίας σας δεν είναι διαθέσιμο, επικοινωνούμε μαζί σας με την αναμενόμενη ημερομηνία αποστολής. Σε κάθε περίπτωση η παράδοση γίνεται εντός 30 ημερών από την παραγγελία, εκτός αν συμφωνήσουμε μαζί σας διαφορετική ημερομηνία. Αν δεν είναι δυνατό, μπορείτε να ακυρώσετε την παραγγελία και σας επιστρέφουμε αμέσως ολόκληρο το ποσό που πληρώσατε.',
          ],
        ],
      },
      {
        heading: ['Courier to your address', 'Courier στη διεύθυνσή σας'],
        paragraphs: [[
          'All prices include VAT. The delivery charge for your order is calculated from its total weight and shown at checkout before you pay.',
          'Όλες οι τιμές περιλαμβάνουν ΦΠΑ. Το κόστος αποστολής υπολογίζεται από το συνολικό βάρος της παραγγελίας και εμφανίζεται στο ταμείο πριν πληρώσετε.',
        ]],
        table: {
          head: [['Destination', 'Προορισμός'], ['Price', 'Κόστος']],
          rows: [
            [['Greece', 'Ελλάδα'], ['€3 up to 4 kg, plus €1.50 for each additional kg', '3 € έως 4 kg, και 1,50 € για κάθε επιπλέον κιλό']],
            [['Cyprus', 'Κύπρος'], ['€15 up to 2 kg, plus €5.50 for each additional kg', '15 € έως 2 kg, και 5,50 € για κάθε επιπλέον κιλό']],
          ],
        },
      },
      {
        heading: ['BOX NOW lockers', 'Θυρίδες BOX NOW'],
        paragraphs: [[
          'Collect your parcel from a BOX NOW locker of your choice, at any time. The price depends on the locker size your parcel needs:',
          'Παραλάβετε το δέμα σας από θυρίδα BOX NOW της επιλογής σας, όποια ώρα θέλετε. Το κόστος εξαρτάται από το μέγεθος θυρίδας που χρειάζεται το δέμα:',
        ]],
        table: {
          head: [['Locker size (height × width × depth)', 'Μέγεθος θυρίδας (ύψος × πλάτος × βάθος)'], ['Mainland Greece', 'Ηπειρωτική Ελλάδα'], ['Greek islands', 'Νησιά']],
          rows: [
            [['Small (8 × 45 × 60 cm)', 'Μικρό (8 × 45 × 60 cm)'], '€3', '€4'],
            [['Medium (17 × 45 × 60 cm)', 'Μεσαίο (17 × 45 × 60 cm)'], '€4', '€5'],
            [['Large (36 × 45 × 60 cm)', 'Μεγάλο (36 × 45 × 60 cm)'], '€8', '€9'],
          ],
        },
        notes: [
          ['BOX NOW to Cyprus: from €7, for parcels up to 4 kg.', 'BOX NOW προς Κύπρο: από 7 €, για δέματα έως 4 kg.'],
          [
            'Some products, such as long fins and spearguns, do not fit in a locker. If your cart contains one, BOX NOW is not offered at checkout and the product page tells you so.',
            'Ορισμένα προϊόντα, όπως τα μακριά πέδιλα και τα ψαροτούφεκα, δεν χωρούν σε θυρίδα. Αν το καλάθι σας περιέχει τέτοιο προϊόν, η επιλογή BOX NOW δεν προσφέρεται στο ταμείο και αναφέρεται στη σελίδα του προϊόντος.',
          ],
        ],
      },
      {
        heading: ['Free pickup from our store', 'Δωρεάν παραλαβή από το κατάστημα'],
        paragraphs: [[
          `Choose store pickup at checkout to collect your order free of charge from ${ADDRESS_EN}. We email you when it is ready, with our opening hours. Please wait for that email before you come, and bring your order number.`,
          `Επιλέξτε παραλαβή από το κατάστημα στο ταμείο για να παραλάβετε δωρεάν την παραγγελία σας από τη διεύθυνση ${ADDRESS_EL}. Θα λάβετε email όταν είναι έτοιμη, με το ωράριο λειτουργίας. Περιμένετε αυτό το email πριν έρθετε και έχετε μαζί σας τον αριθμό παραγγελίας.`,
        ]],
      },
      {
        heading: ['When your parcel arrives', 'Όταν φτάσει το δέμα σας'],
        paragraphs: [
          [
            'We are responsible for the goods until they are delivered to you. If the parcel is visibly damaged, please note it with the courier if you can and send us photos within a few days. This helps us claim from the carrier; it does not limit your rights.',
            'Φέρουμε την ευθύνη για τα προϊόντα μέχρι να σας παραδοθούν. Αν το δέμα έχει εμφανή ζημιά, αναφέρετέ το στον courier αν είναι δυνατό και στείλτε μας φωτογραφίες μέσα σε λίγες ημέρες. Αυτό μας βοηθά να διεκδικήσουμε αποζημίωση από τη μεταφορική· δεν περιορίζει τα δικαιώματά σας.',
          ],
          [
            'We deliver to Greece and Cyprus. Payment is by card at checkout; we do not offer cash on delivery or bank transfer.',
            'Αποστέλλουμε σε Ελλάδα και Κύπρο. Η πληρωμή γίνεται με κάρτα στο ταμείο· δεν προσφέρουμε αντικαταβολή ή τραπεζική κατάθεση.',
          ],
        ],
      },
    ],
  },

  '/returns': {
    title: ['Returns, Withdrawal & Legal Guarantee', 'Επιστροφές, Υπαναχώρηση & Νόμιμη Εγγύηση'],
    description: [
      'Your 14-day right of withdrawal, how to return an item, refunds, the 2-year legal guarantee, neoprene care and the model withdrawal form.',
      'Το δικαίωμα υπαναχώρησης 14 ημερών, πώς επιστρέφετε ένα προϊόν, επιστροφές χρημάτων, η νόμιμη εγγύηση 2 ετών, φροντίδα νεοπρενίου και το υπόδειγμα εντύπου υπαναχώρησης.',
    ],
    sections: [
      {
        heading: ['Your right to withdraw within 14 days', 'Δικαίωμα υπαναχώρησης εντός 14 ημερών'],
        paragraphs: [
          [
            'If you bought as a consumer, you can withdraw from your purchase within 14 days without giving any reason. The 14 days start on the day you, or someone you name other than the carrier, receive the goods. If your order arrives in several parcels, they start on the day you receive the last one.',
            'Αν αγοράσατε ως καταναλωτής, μπορείτε να υπαναχωρήσετε από την αγορά σας εντός 14 ημερών χωρίς να δηλώσετε λόγο. Οι 14 ημέρες ξεκινούν την ημέρα που εσείς, ή τρίτος που έχετε ορίσει και δεν είναι ο μεταφορέας, παραλαμβάνετε τα προϊόντα. Αν η παραγγελία σας φτάσει σε περισσότερα δέματα, ξεκινούν την ημέρα που παραλαμβάνετε το τελευταίο.',
          ],
          [
            `To withdraw, tell us clearly before the 14 days end: by email to ${E}, by telephone on ${P}, or by letter to ${N}, ${ADDRESS_EN}. Please include your order number. You can use the model withdrawal form at the end of this page, but you do not have to. It is enough to send your notice before the period ends.`,
            `Για να υπαναχωρήσετε, ενημερώστε μας με σαφή δήλωση πριν λήξουν οι 14 ημέρες: με email στο ${E}, τηλεφωνικά στο ${P} ή με επιστολή στην ${N}, ${ADDRESS_EL}. Αναφέρετε τον αριθμό παραγγελίας. Μπορείτε να χρησιμοποιήσετε το υπόδειγμα εντύπου υπαναχώρησης στο τέλος της σελίδας, χωρίς να είναι υποχρεωτικό. Αρκεί να στείλετε τη δήλωσή σας πριν λήξει η προθεσμία.`,
          ],
        ],
      },
      {
        heading: ['Returning the items', 'Επιστροφή των προϊόντων'],
        paragraphs: [
          [
            'Send the items back to us, or bring them to our store, without undue delay and at the latest 14 days after you told us you are withdrawing. The deadline is met if you send them before the 14 days end.',
            'Στείλτε μας τα προϊόντα ή φέρτε τα στο κατάστημα χωρίς αδικαιολόγητη καθυστέρηση και το αργότερο εντός 14 ημερών από την ημέρα που μας ενημερώσατε για την υπαναχώρηση. Η προθεσμία τηρείται αν τα αποστείλετε πριν λήξουν οι 14 ημέρες.',
          ],
          [
            'You pay the direct cost of returning the items. Please pack them well; we recommend a tracked service.',
            'Το άμεσο κόστος επιστροφής των προϊόντων το επιβαρύνεστε εσείς. Συσκευάστε τα προσεκτικά· προτείνουμε υπηρεσία με αριθμό αποστολής (tracking).',
          ],
        ],
      },
      {
        heading: ['Your refund', 'Επιστροφή χρημάτων'],
        paragraphs: [
          [
            'We refund all payments we received for the returned items, including the original delivery charge, within 14 days of the day you told us you are withdrawing. If you chose a delivery method more expensive than our cheapest standard delivery, we refund only the cost of the cheapest standard delivery.',
            'Σας επιστρέφουμε όλα τα ποσά που λάβαμε για τα προϊόντα που επιστρέφετε, μαζί με το αρχικό κόστος αποστολής, εντός 14 ημερών από την ημέρα που μας ενημερώσατε για την υπαναχώρηση. Αν επιλέξατε τρόπο αποστολής ακριβότερο από τον φθηνότερο τυπικό τρόπο που προσφέρουμε, επιστρέφουμε μόνο το κόστος του φθηνότερου τυπικού τρόπου.',
          ],
          [
            'We refund to the card you paid with, at no cost to you. We may hold the refund until we have received the items back or you have shown us proof that you sent them, whichever happens first.',
            'Η επιστροφή γίνεται στην κάρτα με την οποία πληρώσατε, χωρίς καμία χρέωση για εσάς. Μπορούμε να παρακρατήσουμε την επιστροφή μέχρι να παραλάβουμε τα προϊόντα ή να μας αποδείξετε ότι τα αποστείλατε, όποιο από τα δύο συμβεί πρώτο.',
          ],
        ],
      },
      {
        heading: ['Trying items on', 'Δοκιμή των προϊόντων'],
        paragraphs: [
          [
            'You can handle and try the items as you would in a shop, for example trying on a wetsuit or fins for size. You are responsible only for any loss in value caused by handling beyond what is needed to check their nature, characteristics and functioning, for example using them in the water. In that case we may reduce your refund by that loss in value.',
            'Μπορείτε να χειριστείτε και να δοκιμάσετε τα προϊόντα όπως θα κάνατε σε ένα κατάστημα, για παράδειγμα να δοκιμάσετε μια στολή ή πέδιλα για το μέγεθος. Ευθύνεστε μόνο για τυχόν μείωση της αξίας τους από χειρισμό πέρα από ό,τι χρειάζεται για να διαπιστώσετε τη φύση, τα χαρακτηριστικά και τη λειτουργία τους, για παράδειγμα από χρήση στο νερό. Στην περίπτωση αυτή μπορούμε να μειώσουμε το ποσό επιστροφής κατά τη μείωση της αξίας.',
          ],
          [
            'Returning items in their original packaging helps us, but it is not a condition of your right to withdraw.',
            'Η επιστροφή στην αρχική συσκευασία μας διευκολύνει, αλλά δεν αποτελεί προϋπόθεση για το δικαίωμα υπαναχώρησης.',
          ],
        ],
      },
      {
        heading: ['Items you cannot return', 'Προϊόντα που δεν επιστρέφονται'],
        paragraphs: [[
          'The right of withdrawal does not apply to:',
          'Το δικαίωμα υπαναχώρησης δεν ισχύει για:',
        ]],
        items: [
          ['made-to-measure wetsuits, made to your measurements;', 'στολές κατάδυσης κατά παραγγελία, ραμμένες στις δικές σας μετρήσεις·'],
          ['items made to your specifications or clearly personalised for you, for example with colours, cuts or printing you chose.', 'προϊόντα κατασκευασμένα σύμφωνα με τις δικές σας προδιαγραφές ή σαφώς εξατομικευμένα, για παράδειγμα με χρώματα, πατρόν ή τύπωμα της επιλογής σας.'],
        ],
        notes: [[
          'We confirm with you before making a custom item. Standard-size items that we order in for you are not custom and can be returned. Custom items are still covered by the legal guarantee if they are faulty.',
          'Πριν κατασκευάσουμε ένα προϊόν κατά παραγγελία, το επιβεβαιώνουμε μαζί σας. Τα προϊόντα τυποποιημένου μεγέθους που παραγγέλνουμε για εσάς δεν θεωρούνται κατά παραγγελία και επιστρέφονται. Τα προϊόντα κατά παραγγελία καλύπτονται κανονικά από τη νόμιμη εγγύηση αν είναι ελαττωματικά.',
        ]],
      },
      {
        heading: ['Exchanges', 'Αλλαγές'],
        paragraphs: [[
          'If you need a different size, the quickest way is to withdraw from the purchase as described above and place a new order. Call or email us and we will help you choose.',
          'Αν χρειάζεστε άλλο μέγεθος, ο πιο γρήγορος τρόπος είναι να υπαναχωρήσετε από την αγορά όπως περιγράφεται παραπάνω και να κάνετε νέα παραγγελία. Καλέστε μας ή στείλτε μας email και θα σας βοηθήσουμε να επιλέξετε.',
        ]],
      },
      {
        heading: ['Faulty or wrong items: the 2-year legal guarantee', 'Ελαττωματικά ή λάθος προϊόντα: νόμιμη εγγύηση 2 ετών'],
        paragraphs: [
          [
            'Every product comes with the legal guarantee of conformity under Greek law (Civil Code articles 534 and following, as amended by Law 4967/2022). We are responsible for any lack of conformity that exists when you receive the item and becomes apparent within 2 years of delivery. If it becomes apparent within 1 year, it is presumed to have existed at delivery, unless this is incompatible with the nature of the item or of the fault.',
            'Κάθε προϊόν καλύπτεται από τη νόμιμη εγγύηση συμμόρφωσης του ελληνικού δικαίου (άρθρα 534 επ. Αστικού Κώδικα, όπως ισχύουν μετά τον ν. 4967/2022). Ευθυνόμαστε για κάθε έλλειψη συμμόρφωσης που υπάρχει κατά την παράδοση και εκδηλώνεται εντός 2 ετών από αυτήν. Αν εκδηλωθεί εντός 1 έτους, τεκμαίρεται ότι υπήρχε κατά την παράδοση, εκτός αν αυτό δεν συμβιβάζεται με τη φύση του προϊόντος ή της έλλειψης.',
          ],
          [
            'You can ask us to repair or replace the item free of charge. If that is impossible, disproportionate, or not done within a reasonable time, you can ask for a price reduction or end the purchase for a refund. For a faulty item, or if we sent you the wrong one, we pay the return shipping.',
            'Μπορείτε να ζητήσετε δωρεάν επισκευή ή αντικατάσταση. Αν αυτό είναι αδύνατο, δυσανάλογο ή δεν γίνει σε εύλογο χρόνο, μπορείτε να ζητήσετε μείωση της τιμής ή να λύσετε τη σύμβαση με επιστροφή χρημάτων. Για ελαττωματικό προϊόν, ή αν σας στείλαμε λάθος προϊόν, πληρώνουμε εμείς τα έξοδα επιστροφής.',
          ],
          [
            `Contact us at ${E} or ${P} with your order number and photos of the problem. Normal wear and tear, and damage caused by misuse, accidents or not following the care instructions below, are not a lack of conformity. We do not offer a separate commercial warranty in addition to the legal guarantee.`,
            `Επικοινωνήστε μαζί μας στο ${E} ή στο ${P} με τον αριθμό παραγγελίας και φωτογραφίες του προβλήματος. Η φυσιολογική φθορά από τη χρήση, καθώς και ζημιές από κακή χρήση, ατύχημα ή μη τήρηση των οδηγιών φροντίδας παρακάτω, δεν αποτελούν έλλειψη συμμόρφωσης. Δεν παρέχουμε πρόσθετη εμπορική εγγύηση πέρα από τη νόμιμη εγγύηση.`,
          ],
        ],
      },
      {
        heading: ['Caring for neoprene', 'Φροντίδα και συντήρηση νεοπρενίου'],
        paragraphs: [[
          'Neoprene needs care when you use, clean and store it. Following these steps keeps your wetsuit and accessories in good condition:',
          'Το νεοπρένιο χρειάζεται ιδιαίτερη φροντίδα κατά τη χρήση, τον καθαρισμό και την αποθήκευσή του. Ακολουθώντας τα παρακάτω διατηρείτε τη στολή και τα αξεσουάρ σας σε καλή κατάσταση:',
        ]],
        items: [
          ['After every use, rinse by hand in cool fresh water and hang to dry in the shade, away from direct sunlight.', 'Μετά από κάθε χρήση, ξεπλύνετε στο χέρι με δροσερό γλυκό νερό και κρεμάστε να στεγνώσει σε σκιερό μέρος, μακριά από το άμεσο ηλιακό φως.'],
          ['Never put neoprene in a washing machine or tumble dryer. Avoid harsh detergents and chemicals. Chlorine and sunlight fade the colour and wear the material.', 'Ποτέ μην βάζετε το νεοπρένιο σε πλυντήριο ή στεγνωτήριο. Αποφύγετε τα σκληρά απορρυπαντικά και χημικά. Το χλώριο και ο ήλιος ξεθωριάζουν το χρώμα και φθείρουν το υλικό.'],
          ['Do not force the suit on or off, and use the palm of your hand rather than your fingertips.', 'Μην ασκείτε υπερβολική δύναμη όταν φοράτε ή βγάζετε τη στολή και χρησιμοποιείτε την παλάμη αντί για τις άκρες των δαχτύλων.'],
          ['Open-cell (unlined) suits: put them on with plenty of soapy solution. Smooth-skin suits: wet the outside before taking them off.', 'Στολές με ανοιχτή κυψέλη (χωρίς επένδυση εσωτερικά): φοράτε τις με άφθονο διάλυμα σαπουνιού. Στολές με λεία εξωτερική επιφάνεια: βρέξτε τις εξωτερικά πριν τις βγάλετε.'],
          ['Keep neoprene away from sharp objects.', 'Αποφύγετε την επαφή με αιχμηρά αντικείμενα.'],
        ],
      },
      {
        id: 'withdrawal-form',
        boxed: true,
        heading: ['Model withdrawal form', 'Υπόδειγμα εντύπου υπαναχώρησης'],
        paragraphs: [[
          '(Complete and return this form only if you wish to withdraw from the contract.)',
          '(Συμπληρώνετε και επιστρέφετε το παρόν έντυπο μόνο εάν επιθυμείτε να υπαναχωρήσετε από τη σύμβαση.)',
        ]],
        items: [
          [`To: ${N}, ${ADDRESS_EN}, ${E}`, `Προς: ${N}, ${ADDRESS_EL}, ${E}`],
          [
            'I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract of sale of the following goods (*):',
            'Με το παρόν εγώ/εμείς (*) σας γνωστοποιώ/γνωστοποιούμε (*) ότι υπαναχωρώ/υπαναχωρούμε (*) από τη σύμβασή μου/μας (*) για την πώληση των ακόλουθων αγαθών (*):',
          ],
          ['Ordered on (*) / received on (*):', 'Παραγγέλθηκε στις (*) / παραλήφθηκε στις (*):'],
          ['Order number:', 'Αριθμός παραγγελίας:'],
          ['Name of consumer(s):', 'Όνομα καταναλωτή(-ών):'],
          ['Address of consumer(s):', 'Διεύθυνση καταναλωτή(-ών):'],
          ['Signature of consumer(s) (only if this form is sent on paper):', 'Υπογραφή καταναλωτή(-ών) (μόνο εάν το παρόν έντυπο κοινοποιείται σε χαρτί):'],
          ['Date:', 'Ημερομηνία:'],
        ],
        notes: [['(*) Delete as appropriate.', '(*) Διαγράφεται η περιττή ένδειξη.']],
      },
    ],
  },

  '/terms': {
    title: ['Terms of Sale', 'Όροι Πώλησης'],
    description: [
      'Terms for buying from the Meister online store: seller details, prices, ordering, payment, delivery, returns and complaints.',
      'Όροι αγοράς από το ηλεκτρονικό κατάστημα Meister: στοιχεία πωλητή, τιμές, παραγγελία, πληρωμή, παράδοση, επιστροφές και παράπονα.',
    ],
    sections: [
      {
        heading: ['Who we are', 'Ποιοι είμαστε'],
        paragraphs: [
          ['This online store is operated by:', 'Το ηλεκτρονικό κατάστημα λειτουργεί η:'],
          SELLER,
          [
            'These terms apply to purchases made on this website. Nothing in them limits your rights as a consumer under Greek and EU law; if a term conflicts with a mandatory consumer protection rule, that rule applies.',
            'Οι παρόντες όροι ισχύουν για τις αγορές από τον ιστότοπο. Τίποτα σε αυτούς δεν περιορίζει τα δικαιώματά σας ως καταναλωτή κατά το ελληνικό και ενωσιακό δίκαιο· αν κάποιος όρος αντίκειται σε αναγκαστικό κανόνα προστασίας του καταναλωτή, ισχύει ο κανόνας αυτός.',
          ],
        ],
      },
      {
        heading: ['Products and prices', 'Προϊόντα και τιμές'],
        paragraphs: [
          [
            'Prices are in euros and include VAT. The delivery charge is added at checkout and shown, with the total, before you pay. Product photos are illustrative and colours can look slightly different on screen.',
            'Οι τιμές είναι σε ευρώ και περιλαμβάνουν ΦΠΑ. Το κόστος αποστολής προστίθεται στο ταμείο και εμφανίζεται, μαζί με το σύνολο, πριν πληρώσετε. Οι φωτογραφίες είναι ενδεικτικές και τα χρώματα μπορεί να διαφέρουν ελαφρώς στην οθόνη.',
          ],
          [
            'When we show a reduced price, the previous price shown is the lowest price we charged for that product in the 30 days before the reduction.',
            'Όταν εμφανίζουμε μειωμένη τιμή, η προηγούμενη τιμή που αναγράφεται είναι η χαμηλότερη τιμή του προϊόντος τις 30 ημέρες πριν από τη μείωση.',
          ],
          [
            'If a product is shown at an obviously wrong price because of an error, we contact you before dispatch and you can choose to pay the correct price or cancel for a full refund.',
            'Αν ένα προϊόν εμφανιστεί σε προφανώς λανθασμένη τιμή λόγω σφάλματος, επικοινωνούμε μαζί σας πριν την αποστολή και επιλέγετε αν θα πληρώσετε τη σωστή τιμή ή θα ακυρώσετε με πλήρη επιστροφή χρημάτων.',
          ],
        ],
      },
      {
        heading: ['Placing an order', 'Η παραγγελία'],
        paragraphs: [
          [
            'Add products to your cart, choose a delivery method and enter your details. Before paying you see the items, the delivery charge and the total. Your order is placed when you confirm payment on the secure payment page and the payment succeeds; the contract is made at that moment. We then send you a confirmation email.',
            'Προσθέστε προϊόντα στο καλάθι, επιλέξτε τρόπο αποστολής και συμπληρώστε τα στοιχεία σας. Πριν πληρώσετε βλέπετε τα προϊόντα, το κόστος αποστολής και το σύνολο. Η παραγγελία ολοκληρώνεται όταν επιβεβαιώσετε την πληρωμή στη σελίδα ασφαλούς πληρωμής και η πληρωμή εγκριθεί· τότε συνάπτεται η σύμβαση. Στη συνέχεια σας στέλνουμε email επιβεβαίωσης.',
          ],
          [
            'If an item turns out to be unavailable after you have paid, we tell you straight away. You can wait for it or cancel and we refund you in full.',
            'Αν ένα προϊόν αποδειχθεί μη διαθέσιμο μετά την πληρωμή, σας ενημερώνουμε αμέσως. Μπορείτε να περιμένετε ή να ακυρώσετε και σας επιστρέφουμε ολόκληρο το ποσό.',
          ],
        ],
      },
      {
        heading: ['Payment', 'Πληρωμή'],
        paragraphs: [[
          'Payment is made by card on the secure payment page of our payment provider, Stripe. We never see or store your card details, and we do not charge any payment fee. Cash on delivery and bank transfer are not available.',
          'Η πληρωμή γίνεται με κάρτα στη σελίδα ασφαλούς πληρωμής του παρόχου μας, Stripe. Δεν βλέπουμε ούτε αποθηκεύουμε τα στοιχεία της κάρτας σας και δεν χρεώνουμε κανένα έξοδο πληρωμής. Η αντικαταβολή και η τραπεζική κατάθεση δεν είναι διαθέσιμες.',
        ]],
      },
      {
        heading: ['Delivery, returns and guarantee', 'Παράδοση, επιστροφές και εγγύηση'],
        paragraphs: [[
          'Delivery methods, prices and times are described on the Shipping page. Your 14-day right of withdrawal, the 2-year legal guarantee and the model withdrawal form are described on the Returns page. Both pages form part of these terms.',
          'Οι τρόποι, το κόστος και οι χρόνοι αποστολής περιγράφονται στη σελίδα Αποστολή. Το δικαίωμα υπαναχώρησης 14 ημερών, η νόμιμη εγγύηση 2 ετών και το υπόδειγμα εντύπου υπαναχώρησης περιγράφονται στη σελίδα Επιστροφές. Και οι δύο σελίδες αποτελούν μέρος των παρόντων όρων.',
        ]],
      },
      {
        heading: ['Discount codes', 'Εκπτωτικοί κωδικοί'],
        paragraphs: [[
          'Discount codes are subject to the conditions shown when they are offered, such as an expiry date or a minimum order. They cannot be exchanged for cash. If you return items bought with a discount, we refund the amount you actually paid.',
          'Οι εκπτωτικοί κωδικοί υπόκεινται στους όρους που αναφέρονται όταν προσφέρονται, όπως ημερομηνία λήξης ή ελάχιστη αξία παραγγελίας. Δεν εξαργυρώνονται σε μετρητά. Αν επιστρέψετε προϊόντα που αγοράσατε με έκπτωση, επιστρέφουμε το ποσό που πράγματι πληρώσατε.',
        ]],
      },
      {
        heading: ['Your account', 'Ο λογαριασμός σας'],
        paragraphs: [[
          'You can buy without an account. If you create one, keep your password private and tell us if you think someone else has used your account.',
          'Μπορείτε να αγοράσετε χωρίς λογαριασμό. Αν δημιουργήσετε λογαριασμό, κρατήστε τον κωδικό σας απόρρητο και ενημερώστε μας αν πιστεύετε ότι τον χρησιμοποίησε κάποιος άλλος.',
        ]],
      },
      {
        heading: ['Website content', 'Περιεχόμενο ιστότοπου'],
        paragraphs: [[
          `Text, photos, logos and designs on this website belong to ${N} or its licensors. Do not copy them for commercial use without our written permission.`,
          `Τα κείμενα, οι φωτογραφίες, τα λογότυπα και τα σχέδια του ιστότοπου ανήκουν στην ${N} ή στους δικαιούχους τους. Δεν επιτρέπεται η αντιγραφή τους για εμπορική χρήση χωρίς τη γραπτή μας άδεια.`,
        ]],
      },
      {
        heading: ['Liability', 'Ευθύνη'],
        paragraphs: [[
          'We are responsible for the products we sell as the law provides. We are not responsible for delays or failures caused by events outside our reasonable control. Nothing in these terms limits liability that cannot be limited by law, including liability for intent or gross negligence and under product liability law.',
          'Ευθυνόμαστε για τα προϊόντα που πωλούμε όπως ορίζει ο νόμος. Δεν ευθυνόμαστε για καθυστερήσεις ή αδυναμία εκτέλεσης που οφείλονται σε γεγονότα εκτός του εύλογου ελέγχου μας. Τίποτα στους παρόντες όρους δεν περιορίζει ευθύνη που δεν μπορεί να περιοριστεί κατά νόμο, όπως την ευθύνη για δόλο ή βαριά αμέλεια και την ευθύνη του παραγωγού για ελαττωματικά προϊόντα.',
        ]],
      },
      {
        heading: ['Complaints and disputes', 'Παράπονα και επίλυση διαφορών'],
        paragraphs: [
          [
            `If something goes wrong, contact us first at ${E} or ${P} and we will do our best to resolve it quickly.`,
            `Αν κάτι δεν πάει καλά, επικοινωνήστε πρώτα μαζί μας στο ${E} ή στο ${P} και θα κάνουμε ό,τι μπορούμε για να το λύσουμε γρήγορα.`,
          ],
          [
            'If we cannot resolve it, you can turn to the Hellenic Consumer Ombudsman (Συνήγορος του Καταναλωτή, synigoroskatanaloti.gr), an independent authority for out-of-court resolution of consumer disputes. For purchases from another EU country, such as Cyprus, the European Consumer Centre Greece (eccgreece.gr) can help. You can also go to court.',
            'Αν δεν επιλυθεί, μπορείτε να απευθυνθείτε στον Συνήγορο του Καταναλωτή (synigoroskatanaloti.gr), ανεξάρτητη αρχή για την εξωδικαστική επίλυση καταναλωτικών διαφορών. Για αγορές από άλλη χώρα της ΕΕ, όπως η Κύπρος, μπορεί να βοηθήσει το Ευρωπαϊκό Κέντρο Καταναλωτή Ελλάδας (eccgreece.gr). Μπορείτε επίσης να προσφύγετε στα δικαστήρια.',
          ],
          [
            'These terms are governed by Greek law. If you are a consumer living in another EU country, you also keep the protection of the mandatory rules of that country and can bring proceedings in its courts.',
            'Οι όροι διέπονται από το ελληνικό δίκαιο. Αν είστε καταναλωτής με κατοικία σε άλλη χώρα της ΕΕ, διατηρείτε την προστασία των αναγκαστικών κανόνων της χώρας σας και μπορείτε να προσφύγετε στα δικαστήριά της.',
          ],
        ],
      },
      {
        heading: ['Changes to these terms', 'Αλλαγές στους όρους'],
        paragraphs: [
          [
            'We may update these terms. The version published when you placed your order applies to that order.',
            'Μπορεί να τροποποιήσουμε τους όρους. Για κάθε παραγγελία ισχύει η έκδοση που ήταν δημοσιευμένη τη στιγμή της παραγγελίας.',
          ],
          LEGAL_LAST_UPDATED,
        ],
      },
    ],
  },

  '/privacy': {
    title: ['Privacy Policy', 'Πολιτική Απορρήτου'],
    description: [
      'How Meister collects, uses and protects your personal data, who receives it, how long it is kept, your rights and the cookies this website uses.',
      'Πώς η Meister συλλέγει, χρησιμοποιεί και προστατεύει τα προσωπικά σας δεδομένα, ποιοι τα λαμβάνουν, για πόσο διατηρούνται, τα δικαιώματά σας και τα cookies του ιστότοπου.',
    ],
    sections: [
      {
        heading: ['Who is responsible for your data', 'Υπεύθυνος επεξεργασίας'],
        paragraphs: [
          ['The controller of your personal data is:', 'Υπεύθυνος επεξεργασίας των προσωπικών σας δεδομένων είναι η:'],
          SELLER,
          [
            `For any question or request about your personal data, email ${E} or write to us at the address above.`,
            `Για κάθε ερώτηση ή αίτημα σχετικά με τα προσωπικά σας δεδομένα, στείλτε email στο ${E} ή γράψτε μας στην παραπάνω διεύθυνση.`,
          ],
        ],
      },
      {
        heading: ['What we collect, why, and for how long', 'Τι συλλέγουμε, γιατί και για πόσο'],
        paragraphs: [[
          'We collect only what we need. The legal basis refers to article 6(1) of the General Data Protection Regulation (EU) 2016/679 (GDPR).',
          'Συλλέγουμε μόνο ό,τι χρειαζόμαστε. Η νομική βάση παραπέμπει στο άρθρο 6 παρ. 1 του Γενικού Κανονισμού Προστασίας Δεδομένων (ΕΕ) 2016/679 (ΓΚΠΔ).',
        ]],
        table: {
          head: [['Purpose', 'Σκοπός'], ['Data', 'Δεδομένα'], ['Legal basis', 'Νομική βάση'], ['How long', 'Διάρκεια']],
          rows: [
            [
              ['Processing, delivering and supporting your order', 'Εκτέλεση, αποστολή και υποστήριξη της παραγγελίας'],
              ['Name, email, telephone, delivery address or BOX NOW locker, items ordered, amounts', 'Ονοματεπώνυμο, email, τηλέφωνο, διεύθυνση αποστολής ή θυρίδα BOX NOW, προϊόντα, ποσά'],
              ['Contract (b)', 'Σύμβαση (β)'],
              ['For as long as Greek tax and accounting law requires us to keep order records', 'Όσο απαιτεί η ελληνική φορολογική και λογιστική νομοθεσία για τη διατήρηση των στοιχείων παραγγελιών'],
            ],
            [
              ['Invoicing and accounting', 'Τιμολόγηση και λογιστική'],
              ['Billing details and order records', 'Στοιχεία χρέωσης και παραγγελίας'],
              ['Legal obligation (c)', 'Νομική υποχρέωση (γ)'],
              ['As required by Greek tax and accounting law', 'Όσο απαιτεί η ελληνική φορολογική και λογιστική νομοθεσία'],
            ],
            [
              ['Payment', 'Πληρωμή'],
              ['Card details are entered on Stripe’s page; we receive only the payment status and amount', 'Τα στοιχεία της κάρτας καταχωρούνται στη σελίδα της Stripe· εμείς λαμβάνουμε μόνο την κατάσταση και το ποσό της πληρωμής'],
              ['Contract (b)', 'Σύμβαση (β)'],
              ['Together with the order record', 'Μαζί με τα στοιχεία της παραγγελίας'],
            ],
            [
              ['Your customer account (optional)', 'Λογαριασμός πελάτη (προαιρετικός)'],
              ['Name, email, password (stored only in hashed form), saved addresses, wishlist, order history', 'Ονοματεπώνυμο, email, κωδικός (αποθηκεύεται μόνο σε μη αναστρέψιμη, κατακερματισμένη μορφή), αποθηκευμένες διευθύνσεις, λίστα επιθυμιών, ιστορικό παραγγελιών'],
              ['Contract (b)', 'Σύμβαση (β)'],
              ['Until you ask us to delete the account; orders are kept as above', 'Μέχρι να ζητήσετε διαγραφή του λογαριασμού· οι παραγγελίες διατηρούνται όπως παραπάνω'],
            ],
            [
              ['Service emails (order updates, password reset, welcome email)', 'Email εξυπηρέτησης (ενημερώσεις παραγγελίας, επαναφορά κωδικού, email καλωσορίσματος)'],
              ['Email, name, order details', 'Email, όνομα, στοιχεία παραγγελίας'],
              ['Contract (b)', 'Σύμβαση (β)'],
              ['As long as the order or account record', 'Όσο διατηρείται η παραγγελία ή ο λογαριασμός'],
            ],
            [
              ['Answering your questions and complaints', 'Απαντήσεις σε ερωτήσεις και παράπονα'],
              ['What you send us and our replies', 'Όσα μας στέλνετε και οι απαντήσεις μας'],
              ['Legitimate interest (f) in helping customers and handling claims', 'Έννομο συμφέρον (στ) για την εξυπηρέτηση πελατών και τον χειρισμό αξιώσεων'],
              ['Up to 2 years after the matter is closed, or longer if a legal claim is pending', 'Έως 2 έτη μετά τη διευθέτηση, ή περισσότερο αν εκκρεμεί νομική αξίωση'],
            ],
            [
              ['Website security and preventing fraud', 'Ασφάλεια ιστότοπου και πρόληψη απάτης'],
              ['IP address, browser type, technical logs', 'Διεύθυνση IP, τύπος προγράμματος περιήγησης, τεχνικά αρχεία καταγραφής'],
              ['Legitimate interest (f) in keeping the store secure', 'Έννομο συμφέρον (στ) για την ασφάλεια του καταστήματος'],
              ['Short-term technical logs, normally deleted within 30 days', 'Βραχυπρόθεσμα τεχνικά αρχεία, που κανονικά διαγράφονται εντός 30 ημερών'],
            ],
          ],
        },
        notes: [[
          'You must give us the details needed to deliver and invoice your order; without them we cannot complete it. We do not make decisions about you by automated means alone, and we do not sell your data.',
          'Τα στοιχεία που χρειάζονται για την αποστολή και την τιμολόγηση της παραγγελίας είναι απαραίτητα· χωρίς αυτά δεν μπορούμε να την ολοκληρώσουμε. Δεν λαμβάνουμε αποφάσεις για εσάς αποκλειστικά με αυτοματοποιημένα μέσα και δεν πωλούμε τα δεδομένα σας.',
        ]],
      },
      {
        heading: ['Who receives your data', 'Αποδέκτες των δεδομένων'],
        paragraphs: [[
          'We share your data only with the providers we need to run the store, who process it on our behalf or as independent controllers where the law requires:',
          'Κοινοποιούμε τα δεδομένα σας μόνο στους παρόχους που χρειαζόμαστε για τη λειτουργία του καταστήματος, οι οποίοι τα επεξεργάζονται για λογαριασμό μας ή ως αυτοτελείς υπεύθυνοι όπου το απαιτεί ο νόμος:',
        ]],
        items: [
          ['Stripe (card payments and fraud prevention);', 'Stripe (πληρωμές με κάρτα και πρόληψη απάτης)·'],
          ['Vercel (website hosting);', 'Vercel (φιλοξενία ιστότοπου)·'],
          ['WooCommerce, our order management system, on servers we control or our hosting provider;', 'WooCommerce, το σύστημα διαχείρισης παραγγελιών μας, σε διακομιστές που ελέγχουμε ή στον πάροχο φιλοξενίας μας·'],
          ['Upstash (secure temporary storage used while processing payments and password resets);', 'Upstash (ασφαλής προσωρινή αποθήκευση κατά την επεξεργασία πληρωμών και την επαναφορά κωδικών)·'],
          ['Resend (sending order and account emails);', 'Resend (αποστολή email παραγγελιών και λογαριασμού)·'],
          ['the courier or BOX NOW, who deliver your order;', 'η εταιρεία courier ή η BOX NOW, που παραδίδουν την παραγγελία σας·'],
          ['our accountant, and public authorities or courts when the law requires it.', 'ο λογιστής μας, καθώς και δημόσιες αρχές ή δικαστήρια όταν το απαιτεί ο νόμος.'],
        ],
        notes: [[
          'Some of these providers are based in the United States. Transfers there are protected by the EU–US Data Privacy Framework where the provider is certified under it, and otherwise by the European Commission’s Standard Contractual Clauses. You can ask us for a copy of the safeguards.',
          'Ορισμένοι από αυτούς τους παρόχους είναι εγκατεστημένοι στις ΗΠΑ. Η διαβίβαση εκεί προστατεύεται από το Πλαίσιο Προστασίας Δεδομένων ΕΕ–ΗΠΑ όπου ο πάροχος είναι πιστοποιημένος, και διαφορετικά από τις Τυποποιημένες Συμβατικές Ρήτρες της Ευρωπαϊκής Επιτροπής. Μπορείτε να μας ζητήσετε αντίγραφο των εγγυήσεων.',
        ]],
      },
      {
        heading: ['Your rights', 'Τα δικαιώματά σας'],
        paragraphs: [[
          'You have the right to:',
          'Έχετε δικαίωμα:',
        ]],
        items: [
          ['access your data and receive a copy;', 'πρόσβασης στα δεδομένα σας και λήψης αντιγράφου·'],
          ['have inaccurate data corrected;', 'διόρθωσης ανακριβών δεδομένων·'],
          ['have your data deleted, unless we must keep it by law;', 'διαγραφής, εκτός αν οφείλουμε να τα διατηρήσουμε κατά νόμο·'],
          ['restrict how we use your data;', 'περιορισμού της επεξεργασίας·'],
          ['receive the data you gave us in a portable format;', 'φορητότητας των δεδομένων που μας δώσατε·'],
          ['object to processing based on our legitimate interest;', 'εναντίωσης σε επεξεργασία που βασίζεται σε έννομο συμφέρον·'],
          ['withdraw your consent at any time, without affecting earlier processing.', 'ανάκλησης της συγκατάθεσής σας ανά πάσα στιγμή, χωρίς να θίγεται η προηγούμενη επεξεργασία.'],
        ],
        notes: [
          [
            `Send your request to ${E}. It is free. We reply within one month; for complex requests we may extend this by up to two more months and will tell you why. We may ask you to confirm your identity first.`,
            `Στείλτε το αίτημά σας στο ${E}. Η εξέταση είναι δωρεάν. Απαντάμε εντός ενός μήνα· για σύνθετα αιτήματα η προθεσμία μπορεί να παραταθεί έως δύο ακόμη μήνες και θα σας εξηγήσουμε γιατί. Μπορεί πρώτα να σας ζητήσουμε να επιβεβαιώσετε την ταυτότητά σας.`,
          ],
          [
            'You also have the right to complain to the Hellenic Data Protection Authority (Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα), Kifisias 1-3, 11523 Athens, dpa.gr.',
            'Έχετε επίσης δικαίωμα να υποβάλετε καταγγελία στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα, Λεωφ. Κηφισίας 1-3, 11523 Αθήνα, dpa.gr.',
          ],
        ],
      },
      {
        id: 'cookies',
        heading: ['Cookies and similar technologies', 'Cookies και παρόμοιες τεχνολογίες'],
        paragraphs: [[
          'This website currently uses only cookies and browser storage that are needed for features you ask for, such as your cart and sign-in. They do not need your consent and are not used to track you.',
          'Ο ιστότοπος χρησιμοποιεί σήμερα μόνο cookies και αποθήκευση στο πρόγραμμα περιήγησης που είναι απαραίτητα για λειτουργίες που ζητάτε, όπως το καλάθι και η σύνδεση. Δεν απαιτούν τη συγκατάθεσή σας και δεν χρησιμοποιούνται για την παρακολούθησή σας.',
        ]],
        table: {
          head: [['Name', 'Όνομα'], ['Purpose', 'Σκοπός'], ['Type', 'Είδος'], ['Duration', 'Διάρκεια']],
          rows: [
            ['mm_cart', ['Remembers the items in your cart', 'Θυμάται τα προϊόντα του καλαθιού σας'], ['Necessary cookie', 'Απαραίτητο cookie'], ['30 days', '30 ημέρες']],
            ['mm_session', ['Keeps you signed in (encrypted)', 'Σας κρατά συνδεδεμένους (κρυπτογραφημένο)'], ['Necessary cookie', 'Απαραίτητο cookie'], ['14 days', '14 ημέρες']],
            ['meister_locale', ['Remembers your language choice', 'Θυμάται τη γλώσσα που επιλέξατε'], ['Browser storage', 'Αποθήκευση στο πρόγραμμα περιήγησης'], ['Until you clear it', 'Μέχρι να τη διαγράψετε']],
            [['Wishlist and comparison', 'Λίστα επιθυμιών και σύγκριση'], ['Saves products you pick when you are not signed in', 'Αποθηκεύει τα προϊόντα που επιλέγετε όταν δεν είστε συνδεδεμένοι'], ['Browser storage', 'Αποθήκευση στο πρόγραμμα περιήγησης'], ['Until you clear it', 'Μέχρι να τη διαγράψετε']],
            [['Cart count, gear finder', 'Μετρητής καλαθιού, gear finder'], ['Temporary display data', 'Προσωρινά δεδομένα εμφάνισης'], ['Session storage', 'Αποθήκευση συνεδρίας'], ['Until you close the tab', 'Μέχρι να κλείσετε την καρτέλα']],
          ],
        },
        notes: [
          [
            'Stripe sets its own cookies on its payment page to process your payment and prevent fraud; see Stripe’s privacy policy. The map in the footer loads from Google Maps only after you click to show it, because Google may then set cookies and receive your IP address.',
            'Η Stripe χρησιμοποιεί δικά της cookies στη σελίδα πληρωμής για την εκτέλεση της πληρωμής και την πρόληψη απάτης· δείτε την πολιτική απορρήτου της Stripe. Ο χάρτης στο υποσέλιδο φορτώνεται από τους Χάρτες Google μόνο αφού πατήσετε να εμφανιστεί, γιατί τότε η Google μπορεί να ορίσει cookies και να λάβει τη διεύθυνση IP σας.',
          ],
          [
            'If we start using analytics or advertising cookies, we will ask for your consent first, with equal options to accept or reject, and list them here. You will be able to change your choice at any time.',
            'Αν αρχίσουμε να χρησιμοποιούμε cookies στατιστικών ή διαφήμισης, θα ζητήσουμε πρώτα τη συγκατάθεσή σας, με ισότιμες επιλογές αποδοχής και απόρριψης, και θα τα αναφέρουμε εδώ. Θα μπορείτε να αλλάξετε την επιλογή σας ανά πάσα στιγμή.',
          ],
        ],
      },
      {
        heading: ['Security and changes', 'Ασφάλεια και αλλαγές'],
        paragraphs: [
          [
            'We protect your data with encrypted connections (HTTPS), hashed passwords, encrypted sign-in cookies and access limited to the people who need it.',
            'Προστατεύουμε τα δεδομένα σας με κρυπτογραφημένες συνδέσεις (HTTPS), κωδικούς σε μη αναστρέψιμη μορφή (hash), κρυπτογραφημένα cookies σύνδεσης και πρόσβαση μόνο από όσους τη χρειάζονται.',
          ],
          [
            'We may update this policy; the current version is always on this page.',
            'Μπορεί να επικαιροποιούμε την πολιτική· η ισχύουσα έκδοση βρίσκεται πάντα σε αυτή τη σελίδα.',
          ],
          LEGAL_LAST_UPDATED,
        ],
      },
    ],
  },
}

/** Customer pages linked in the footer and under every information page. */
export const LEGAL_LINKS = [
  { href: '/shipping', label: 'Shipping' },
  { href: '/returns', label: 'Returns' },
  { href: '/terms', label: 'Terms of Sale' },
  { href: '/privacy', label: 'Privacy Policy' },
] as const

const en = (text: Bilingual | string) => typeof text === 'string' ? text : text[0]

/** The English page in the shared InformationPage shape (for rendering, Markdown and the sitemap). */
export function englishLegalPage(page: LegalPage) {
  return {
    audience: 'customer' as const,
    title: en(page.title),
    description: en(page.description),
    sections: page.sections.map(section => ({
      id: section.id,
      boxed: section.boxed,
      heading: en(section.heading),
      paragraphs: (section.paragraphs ?? []).map(en),
      items: section.items?.map(en),
      table: section.table && { head: section.table.head.map(en), rows: section.table.rows.map(row => row.map(en)) },
      notes: section.notes?.map(en),
    })),
  }
}

/** Every [English, Greek] pair on the legal pages, as English → Greek. */
export function legalPairs(): Record<string, string> {
  const out: Record<string, string> = {}
  const add = (text: Bilingual | string) => { if (typeof text !== 'string') out[text[0]] = text[1] }
  for (const page of Object.values(legalPages)) {
    add(page.title); add(page.description)
    for (const s of page.sections) {
      add(s.heading)
      for (const list of [s.paragraphs, s.items, s.notes]) list?.forEach(add)
      s.table?.head.forEach(add); s.table?.rows.forEach(row => row.forEach(add))
    }
  }
  return out
}
