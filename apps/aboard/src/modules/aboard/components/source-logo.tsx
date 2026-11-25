import { iconSize, iconStrokeWidthBySize } from "@saleor/apps-ui-next";
import { FileSpreadsheet, Rss } from "lucide-react";
import Image from "next/image";

import { type SourceOption } from "../ui-types";
import styles from "./source-logo.module.css";

const icon = { size: iconSize.medium, strokeWidth: iconStrokeWidthBySize.medium };

export const SourceLogo = ({ source }: { source: SourceOption }) => (
  <span className={styles.tile} aria-hidden="true">
    {source.logo === "woocommerce" ? (
      <Image alt="" height={28} src="/woocommerce-logo.png" unoptimized width={28} />
    ) : source.logo === "feed" ? (
      <Rss {...icon} />
    ) : (
      <FileSpreadsheet {...icon} />
    )}
  </span>
);
