import { SALEOR_ADMIN } from "./snapshot";

export class SaleorRequestError extends Error {}

type Json = Record<string, unknown>;
type PayloadError = { message?: string; field?: string; path?: string; code?: string };

/**
 * Mutations report failures in their payload's `errors`, which is data rather than a GraphQL
 * error, so an unchecked one looks like a success until something comes out short. Every
 * top-level payload is checked here; bulk errors name their input as `path`, others `field`.
 */
const assertNoPayloadErrors = (data: Json) => {
  for (const [name, payload] of Object.entries(data)) {
    const errors = (payload as { errors?: PayloadError[] } | null)?.errors;

    if (Array.isArray(errors) && errors.length) {
      throw new SaleorRequestError(
        `${name} failed: ${errors
          .map((error) =>
            `${error.path ?? error.field ?? "?"} ${error.code ?? ""} ${error.message ?? ""}`.trim(),
          )
          .join(" | ")
          .slice(0, 1000)}`,
      );
    }
  }
};

export const saleorClient = (apiUrl: string) => {
  const gql = async <T = Json>(query: string, variables: Json = {}, token?: string): Promise<T> => {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
    });
    const text = await response.text();

    if (!response.ok) {
      throw new SaleorRequestError(`Saleor returned ${response.status}: ${text.slice(0, 500)}`);
    }
    const parsed = JSON.parse(text) as { data?: Json; errors?: { message: string }[] };

    if (parsed.errors?.length) {
      throw new SaleorRequestError(parsed.errors.map((error) => error.message).join("; "));
    }
    assertNoPayloadErrors(parsed.data ?? {});

    return (parsed.data ?? {}) as T;
  };

  /** A token for the admin every snapshot carries. */
  const adminToken = async () => {
    const { tokenCreate } = await gql<{ tokenCreate: { token: string | null } }>(
      `mutation($email: String!, $password: String!) {
        tokenCreate(email: $email, password: $password) { token errors { field code message } }
      }`,
      SALEOR_ADMIN,
    );

    if (!tokenCreate.token) throw new SaleorRequestError("Saleor issued no admin token");

    return tokenCreate.token;
  };

  return { gql, adminToken };
};
