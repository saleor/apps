import React from "react";

/**
 * Pages own their insets through `DetailPageLayout` / `AppPageHeader`, so the app shell adds none.
 */
export const AppLayout = ({ children }: { children: React.ReactNode }) => <>{children}</>;
