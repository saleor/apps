import { default as currencyJs } from "currency.js";
import { default as currencyCodesData } from "currency-codes";
import { err, ok, type Result } from "neverthrow";

import { BaseError } from "@/lib/errors";

/**
 * Stripe takes amounts in the currency's minor unit, but its decimal places do not always match
 * ISO 4217 (which `currency-codes` and Saleor use). Using ISO digits for these currencies sends
 * and records wrong amounts:
 * - ISK, UGX: ISO 0, Stripe 2 ("backward compatibility", decimals always `00`). With ISO,
 *   500 ISK was sent as `500` and Stripe charged 5 ISK.
 * - MGA: ISO 2, Stripe 0 (zero-decimal). With ISO, 500 MGA would be sent as `50000`.
 *
 * Source: https://docs.stripe.com/currencies#zero-decimal and #special-cases
 * HUF and TWD are special there only for payouts, so they keep ISO digits.
 */
const STRIPE_DIGITS_DIFFERENT_FROM_ISO: Record<string, number> = {
  ISK: 2,
  UGX: 2,
  MGA: 0,
};

/**
 * Decimal places of the amount Stripe expects for the currency, or undefined if the currency is unknown.
 * Use it for every conversion between Saleor and Stripe amounts.
 */
export const getStripeCurrencyDigits = (currency: string): number | undefined => {
  const upperCaseCurrency = currency.toUpperCase();

  return (
    STRIPE_DIGITS_DIFFERENT_FROM_ISO[upperCaseCurrency] ??
    currencyCodesData.code(upperCaseCurrency)?.digits
  );
};

export class StripeMoney {
  public readonly amount: number;
  public readonly currency: string;

  static ValdationError = BaseError.subclass("ValidationError", {
    props: {
      _internalName: "StripeMoney.ValidationError" as const,
    },
  });

  private constructor(args: { amount: number; currency: string }) {
    this.amount = args.amount;
    this.currency = args.currency;
  }

  static createFromSaleorAmount(args: {
    amount: number;
    currency: string;
  }): Result<StripeMoney, InstanceType<typeof StripeMoney.ValdationError>> {
    if (args.amount < 0) {
      return err(new StripeMoney.ValdationError("Amount must be greater than 0"));
    }

    if (args.currency.length !== 3) {
      return err(new StripeMoney.ValdationError("Currency code must be 3 characters long"));
    }

    const digits = getStripeCurrencyDigits(args.currency);

    if (digits === undefined) {
      return err(new StripeMoney.ValdationError("Currency code is not supported"));
    }

    const convertedAmount = currencyJs(args.amount, {
      precision: digits,
    });

    return ok(
      new StripeMoney({
        amount: convertedAmount.intValue,
        currency: args.currency.toLowerCase(),
      }),
    );
  }
}
