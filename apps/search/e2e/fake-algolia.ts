import { createServer } from "node:http";

type AlgoliaRecord = Record<string, unknown> & { objectID: string };

/**
 * The slice of Algolia's REST API the app calls: batch save/delete, delete by filter and index
 * settings. Records live in memory, so the test can read what the app wrote.
 */
export const startFakeAlgolia = (port: number) => {
  const indices = new Map<string, Map<string, AlgoliaRecord>>();
  const index = (name: string) => {
    if (!indices.has(name)) indices.set(name, new Map());

    return indices.get(name)!;
  };

  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];

    for await (const chunk of req) chunks.push(chunk as Buffer);
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
    const match = req.url?.match(/^\/1\/indexes\/([^/?]+)\/([^/?]+)/);
    const reply = (payload: unknown) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({ taskID: 1, updatedAt: new Date().toISOString(), ...(payload as object) }),
      );
    };

    if (!match) {
      res.writeHead(404).end();

      return;
    }

    const records = index(decodeURIComponent(match[1]));

    switch (match[2]) {
      case "batch": {
        for (const { action, body: record } of body.requests) {
          if (action === "deleteObject") records.delete(record.objectID);
          else records.set(record.objectID, record);
        }

        return reply({
          objectIDs: body.requests.map((r: { body: AlgoliaRecord }) => r.body.objectID),
        });
      }
      case "deleteByQuery": {
        const productId = /productId:"([^"]+)"/.exec(String(body.filters))?.[1];

        for (const [id, record] of records) if (record.productId === productId) records.delete(id);

        return reply({});
      }
      case "settings":
        return reply({});
      default:
        res.writeHead(404).end();
    }
  });

  /*
   * Node closes idle keep-alive sockets after 5 s by default; Algolia's client reuses its sockets
   * longer and a reused closed one fails with "socket hang up". Keep them open like Algolia does.
   */
  server.keepAliveTimeout = 60_000;
  server.listen(port);

  return {
    records: (indexName: string) => [...index(indexName).values()],
    close: () => server.close(),
  };
};
