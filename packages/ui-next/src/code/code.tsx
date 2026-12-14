import { type ReactNode } from "react";

import styles from "./code.module.css";

export interface CodeProps {
  /** An identifier as written in code: a field name, an event, a gateway ID. */
  children: ReactNode;
}

/** Inline monospace chip for an identifier inside text or in a row's `end` slot. */
export const Code = ({ children }: CodeProps): JSX.Element => (
  <code className={styles.code}>{children}</code>
);

Code.displayName = "Code";

export interface CodeBlockProps {
  /** Preformatted text, such as a JSON payload. Whitespace is kept; long lines wrap. */
  children: ReactNode;
}

/** Preformatted block for a payload or snippet. */
export const CodeBlock = ({ children }: CodeBlockProps): JSX.Element => (
  <pre className={styles.codeBlock}>{children}</pre>
);

CodeBlock.displayName = "CodeBlock";
