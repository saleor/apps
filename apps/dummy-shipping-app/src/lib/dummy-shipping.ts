/**
 * Methods the fake carrier offers. Exported so the app's page can show exactly what the webhooks
 * return.
 */
export const dummyShippingMethods = [
  {
    id: "dummy-postnord-letter",
    name: "Dummy PostNord Letter",
    amount: 10.0,
    currency: "USD",
  },
  {
    id: "dummy-dhl-express",
    name: "Dummy DHL Express",
    amount: 20.0,
    currency: "USD",
  },
];

/**
 * Stands in for a real shipping provider API. A real app would call the carrier here.
 */
export class DummyExternalShippingAPI {
  getShippingMethodsForCheckout() {
    return dummyShippingMethods;
  }

  getShippingMethodForOrder() {
    return dummyShippingMethods;
  }
}
