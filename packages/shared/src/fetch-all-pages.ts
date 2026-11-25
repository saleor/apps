import { err, ok, type Result } from "neverthrow";

type Connection<TNode> = {
  edges: Array<{ node: TNode }>;
  pageInfo: { hasNextPage: boolean; endCursor?: string | null };
};

/**
 * Walks a Saleor cursor connection to the end and returns every node. `fetchPage` gets the cursor
 * to continue after (`null` first, unless `after` is given) and returns that page, or an error that
 * stops the walk.
 */
export const fetchAllPages = async <TNode, TError>({
  fetchPage,
  after = null,
}: {
  fetchPage: (
    after: string | null,
  ) => Promise<Result<Connection<TNode> | null | undefined, TError>>;
  after?: string | null;
}): Promise<Result<TNode[], TError>> => {
  const nodes: TNode[] = [];
  let cursor = after;

  for (;;) {
    const page = await fetchPage(cursor);

    if (page.isErr()) {
      return err(page.error);
    }

    nodes.push(...(page.value?.edges ?? []).map((edge) => edge.node));

    const endCursor = page.value?.pageInfo.endCursor;

    // A `hasNextPage` without a cursor would fetch the same page forever.
    if (!page.value?.pageInfo.hasNextPage || !endCursor) {
      return ok(nodes);
    }

    cursor = endCursor;
  }
};
