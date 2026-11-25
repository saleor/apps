import { Box, Button, Input, Text } from "@saleor/macaw-ui";
import type { RefObject } from "react";

import { formatFileSize, PRODUCT_FEED_MAX_BYTES } from "../catalog-sources";
import styles from "./feed-source-input.module.css";

export const FeedSourceInput = ({
  url,
  file,
  inputRef,
  onUrlChange,
  onFileChange,
}: {
  url: string;
  file: File | null;
  inputRef: RefObject<HTMLInputElement>;
  onUrlChange: (url: string) => void;
  onFileChange: (file: File | null) => void;
}) => (
  <Box display="flex" flexDirection="column" gap={2}>
    <div className={styles.inputRow}>
      <Box flexGrow="1" __minWidth="0">
        <Input
          label={file ? "Selected XML file" : "Google Merchant RSS feed URL"}
          placeholder="https://example.com/products.xml"
          value={file ? file.name : url}
          readOnly={Boolean(file)}
          onChange={(event) => onUrlChange(event.target.value)}
        />
      </Box>
      {file ? (
        <Button type="button" variant="tertiary" onClick={() => onUrlChange("")}>
          Use URL
        </Button>
      ) : null}
      <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
        {file ? "Replace file" : "Choose XML file"}
      </Button>
    </div>
    <Text size={2} color="default2">
      {file
        ? `${formatFileSize(file.size)} · RSS XML`
        : "Enter a URL or choose an RSS XML file, up to 10 MB."}
    </Text>
    <input
      ref={inputRef}
      className={styles.nativeFileInput}
      type="file"
      tabIndex={-1}
      aria-label="Upload RSS XML file"
      accept=".xml,.rss,application/rss+xml,application/xml,text/xml"
      onChange={(event) => {
        const selectedFile = event.target.files?.[0] ?? null;

        if (selectedFile && selectedFile.size > PRODUCT_FEED_MAX_BYTES) {
          event.target.value = "";
        }
        if (selectedFile) onFileChange(selectedFile);
      }}
    />
  </Box>
);
