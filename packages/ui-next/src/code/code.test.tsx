import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Code, CodeBlock } from "./code";

describe("Code", () => {
  it("renders inline code", () => {
    render(<Code>CHARGE_SUCCESS</Code>);

    expect(screen.getByText("CHARGE_SUCCESS").tagName).toBe("CODE");
  });
});

describe("CodeBlock", () => {
  it("keeps the text preformatted", () => {
    render(<CodeBlock>{'{\n  "id": "gateway"\n}'}</CodeBlock>);

    const block = screen.getByText(/"id": "gateway"/);

    expect(block.tagName).toBe("PRE");
    expect(block.textContent).toBe('{\n  "id": "gateway"\n}');
  });
});
