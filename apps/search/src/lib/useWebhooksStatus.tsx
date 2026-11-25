import { useAuthenticatedFetch } from "@saleor/app-sdk/app-bridge";
import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";

import { type WebhooksStatusResponse } from "../app/api/webhooks-status/handler";

export const useWebhooksStatus = () => {
  const fetch: typeof window.fetch = useAuthenticatedFetch();

  const fetchFn = useCallback(() => {
    return fetch("/api/webhooks-status").then((resp) => resp.json());
    /**
     * fetch from SDK is not wrapped with memo todo
     */
  }, []);

  return useQuery<WebhooksStatusResponse>({
    queryKey: ["webhooks-status"],
    queryFn: fetchFn,
  });
};
