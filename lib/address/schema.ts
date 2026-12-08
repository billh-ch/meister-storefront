import { z } from 'zod'
import { isCountryCode } from './countries'

/** First/last name kept separate, not one field, so this maps directly onto
 *  WooCommerce's `first_name`/`last_name` fields with no guesswork split.
 *  Shared by checkout and the account "saved address" form — both collect
 *  and validate the same shape. */
export const addressSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  address1: z.string().min(1),
  address2: z.string().optional(),
  city: z.string().min(1),
  postcode: z.string().min(1),
  country: z.string().trim().toUpperCase().refine(isCountryCode, 'Choose a valid country.').default('GR'),
  phone: z.string().min(1),
  /** Only collected at guest checkout — logged-in orders take the email from
   *  the WooCommerce customer record. Optional here so the account address
   *  form (which never collects it) still validates. */
  email: z.string().email().optional(),
})

export type AddressInput = z.infer<typeof addressSchema>

/** Rates may be requested while the shopper is still entering an address. */
export const shippingAddressSchema = addressSchema
  .pick({ country: true, city: true, postcode: true, address1: true })
  .partial({ city: true, postcode: true, address1: true })

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>

/** Contact details every checkout needs, whatever the delivery method. */
export const contactSchema = addressSchema.pick({ firstName: true, lastName: true, phone: true, email: true, country: true })

/**
 * What checkout submits: contact details always, the street address only
 * when it was shown (home delivery). Whether a street address is required is
 * decided on the server once the delivery method is known
 * (`lib/checkout/delivery-kind.ts`), never by the browser.
 */
export const checkoutAddressSchema = contactSchema.extend({
  address1: z.string().optional(),
  address2: z.string().optional(),
  city: z.string().optional(),
  postcode: z.string().optional(),
})

export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>
