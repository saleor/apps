import { describe, expect, it } from "vitest";

import { SaleorMoney } from "./saleor-money";

// Amounts from https://docs.stripe.com/currencies (issue saleor/apps#2450). USD and JPY are controls.
const stripeAmountCases = [
  { currency: "ISK", saleorAmount: 5, stripeAmount: 500 },
  { currency: "ISK", saleorAmount: 4990, stripeAmount: 499000 },
  { currency: "UGX", saleorAmount: 5, stripeAmount: 500 },
  { currency: "MGA", saleorAmount: 500, stripeAmount: 500 },
  { currency: "USD", saleorAmount: 5.25, stripeAmount: 525 },
  { currency: "JPY", saleorAmount: 500, stripeAmount: 500 },
];

describe("SaleorMoney", () => {
  describe("createFromStripe", () => {
    it("creates a valid money object for valid input", () => {
      const result = SaleorMoney.createFromStripe({ amount: 1000, currency: "usd" });

      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()).toBeInstanceOf(SaleorMoney);
    });

    it("rejects negative amounts", () => {
      const result = SaleorMoney.createFromStripe({ amount: -100, currency: "usd" });

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(SaleorMoney.ValidationError);
    });

    it("rejects invalid currency code length", () => {
      const result = SaleorMoney.createFromStripe({ amount: 100, currency: "usdd" });

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(SaleorMoney.ValidationError);
    });

    it("rejects unsupported currency codes", () => {
      const result = SaleorMoney.createFromStripe({ amount: 100, currency: "abc" });

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(SaleorMoney.ValidationError);
    });
  });

  describe("amount", () => {
    it("handles 0-digit currencies", () => {
      const money = SaleorMoney.createFromStripe({
        amount: 2137,
        currency: "jpy",
      })._unsafeUnwrap();

      expect(money.amount).toBe(2137);
    });

    it("handles 2-digit currencies", () => {
      const money = SaleorMoney.createFromStripe({
        amount: 1099,
        currency: "usd",
      })._unsafeUnwrap();

      expect(money.amount).toBe(10.99);
    });

    it("handles 3-digit currencies", () => {
      const money = SaleorMoney.createFromStripe({
        amount: 10123,
        currency: "iqd",
      })._unsafeUnwrap();

      expect(money.amount).toBe(10.123);
    });

    it("handles 4-digit currencies", () => {
      const money = SaleorMoney.createFromStripe({
        amount: 101234,
        currency: "uyw",
      })._unsafeUnwrap();

      expect(money.amount).toBe(10.1234);
    });
  });

  describe("currency", () => {
    it("returns currency in uppercase", () => {
      const result = SaleorMoney.createFromStripe({ amount: 1000, currency: "usd" });

      expect(result._unsafeUnwrap().currency).toBe("USD");
    });
  });

  describe("currencies where Stripe decimals differ from ISO 4217", () => {
    it.each(stripeAmountCases)(
      "converts Stripe amount $stripeAmount $currency to $saleorAmount",
      ({ currency, saleorAmount, stripeAmount }) => {
        const money = SaleorMoney.createFromStripe({
          amount: stripeAmount,
          currency: currency.toLowerCase(),
        })._unsafeUnwrap();

        expect(money.amount).toBe(saleorAmount);
        expect(money.currency).toBe(currency);
      },
    );
  });
});
