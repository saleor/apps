import { Select } from "@saleor/macaw-ui";

import { sourceOptions } from "../catalog-sources";
import { type AvailableSourceId, type ImportSourceSelectValue } from "../ui-types";

const options = sourceOptions.map((source) => ({
  value: `source:${source.id}`,
  label: source.name,
}));

export const ImportSourceSelect = ({
  selectedSourceId,
  onChange,
}: {
  selectedSourceId: AvailableSourceId;
  onChange: (value: ImportSourceSelectValue) => void;
}) => (
  <Select
    label="Import from"
    value={`source:${selectedSourceId}`}
    options={options}
    onChange={(value) => onChange(value as ImportSourceSelectValue)}
  />
);
