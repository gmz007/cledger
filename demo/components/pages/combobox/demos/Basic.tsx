import { useState } from 'react';
import { Combobox, Field } from 'cledger';
import { itemOptions } from './items';

export function Basic() {
  const [sku, setSku] = useState<string | null>('BX-1060');

  return (
    <Field label="Item" help={`Selected value: ${sku ?? 'none'}`}>
      <Combobox
        options={itemOptions}
        value={sku}
        placeholder="Find by name or SKU"
        onChange={setSku}
      />
    </Field>
  );
}
