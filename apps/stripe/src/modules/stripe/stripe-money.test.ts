import { describe, expect, it } from "vitest";

import { getStripeCurrencyDigits, StripeMoney } from "./stripe-money";

// Amounts from https://docs.stripe.com/currencies (issue saleor/apps#2450). USD and JPY are controls.
const stripeAmountCases = [
  { currency: "ISK", saleorAmount: 5, stripeAmount: 500 },
  { currency: "ISK", saleorAmount: 4990, stripeAmount: 499000 },
  { currency: "UGX", saleorAmount: 5, stripeAmount: 500 },
  { currency: "MGA", saleorAmount: 500, stripeAmount: 500 },
  { currency: "USD", saleorAmount: 5.25, stripeAmount: 525 },
  { currency: "JPY", saleorAmount: 500, stripeAmount: 500 },
];

describe("StripeMoney", () => {
  describe("createFromSaleorAmount", () => {
    it("creates a valid StripeMoney instance", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 10.0,
        currency: "USD",
      })._unsafeUnwrap();

      expect(money.amount).toBe(1000);
      expect(money.currency).toBe("usd");
    });

    it("handles different currency precisions correctly", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 10.0,
        currency: "JPY",
      })._unsafeUnwrap();

      expect(money.amount).toBe(10);
      expect(money.currency).toBe("jpy");
    });

    it("returns error for negative amount", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: -10.0,
        currency: "USD",
      });

      expect(money._unsafeUnwrapErr()).toBeInstanceOf(StripeMoney.ValdationError);
    });

    it("returns error for invalid currency code length", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 100.0,
        currency: "USDD",
      });

      expect(money._unsafeUnwrapErr()).toBeInstanceOf(StripeMoney.ValdationError);
    });

    it("returns error for unsupported currency", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 100.0,
        currency: "ABC",
      });

      expect(money._unsafeUnwrapErr()).toBeInstanceOf(StripeMoney.ValdationError);
    });
  });

  describe("getAmount", () => {
    it("handles 0-digit currencies", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 2137,
        currency: "JPY",
      })._unsafeUnwrap();

      expect(money.amount).toBe(2137);
    });

    it("handles 2-digit currencies", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 10.99,
        currency: "USD",
      })._unsafeUnwrap();

      expect(money.amount).toBe(1099);
    });

    it("handles 3-digit currencies", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 10.123,
        currency: "IQD",
      })._unsafeUnwrap();

      expect(money.amount).toBe(10123);
    });

    it("handles 4-digit currencies", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 10.1234,
        currency: "UYW",
      })._unsafeUnwrap();

      expect(money.amount).toBe(101234);
    });
  });

  describe("getCurrency", () => {
    it("returns lowercase currency code", () => {
      const money = StripeMoney.createFromSaleorAmount({
        amount: 1000,
        currency: "EUR",
      })._unsafeUnwrap();

      expect(money.currency).toBe("eur");
    });
  });

  describe("currencies where Stripe decimals differ from ISO 4217", () => {
    it.each(stripeAmountCases)(
      "converts $saleorAmount $currency to Stripe amount $stripeAmount",
      ({ currency, saleorAmount, stripeAmount }) => {
        const money = StripeMoney.createFromSaleorAmount({
          amount: saleorAmount,
          currency,
        })._unsafeUnwrap();

        expect(money.amount).toBe(stripeAmount);
      },
    );

    it.each(["ISK", "UGX"])("sends %s amounts evenly divisible by 100", (currency) => {
      for (const amount of [1, 5, 99, 4990, 123456]) {
        const money = StripeMoney.createFromSaleorAmount({ amount, currency })._unsafeUnwrap();

        expect(money.amount % 100).toBe(0);
      }
    });

    /*
     * Zero-decimal list from https://docs.stripe.com/currencies#zero-decimal. ISK and UGX are
     * on the list but are Stripe "special cases" with 2 decimals.
     * If Stripe changes the list, update it here and in STRIPE_DIGITS_DIFFERENT_FROM_ISO.
     */
    it.each([
      "BIF",
      "CLP",
      "DJF",
      "GNF",
      "JPY",
      "KMF",
      "KRW",
      "MGA",
      "PYG",
      "RWF",
      "VND",
      "VUV",
      "XAF",
      "XOF",
      "XPF",
    ])("uses 0 decimals for Stripe zero-decimal currency %s", (currency) => {
      expect(getStripeCurrencyDigits(currency)).toBe(0);
    });

    it.each(["ISK", "UGX", "HUF", "TWD", "USD"])("uses 2 decimals for %s", (currency) => {
      expect(getStripeCurrencyDigits(currency)).toBe(2);
    });

    it("accepts lowercase currency codes", () => {
      expect(getStripeCurrencyDigits("isk")).toBe(2);
    });
  });
});
