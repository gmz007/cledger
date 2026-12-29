export interface Item {
  sku: string;
  name: string;
}

export const items: Item[] = [
  { sku: 'BX-3310', name: 'Archive box with lid' },
  { sku: 'BW-0500', name: 'Bubble wrap, 500 mm' },
  { sku: 'BW-0750', name: 'Bubble wrap, 750 mm' },
  { sku: 'GL-1010', name: 'Cotton work gloves' },
  { sku: 'BX-1040', name: 'Corrugated box, 400 mm' },
  { sku: 'BX-1060', name: 'Corrugated box, 600 mm' },
  { sku: 'BX-1080', name: 'Corrugated box, 800 mm' },
  { sku: 'GL-1020', name: 'Cut-resistant gloves' },
  { sku: 'LB-4060', name: 'Direct thermal labels, 100 × 150 mm' },
  { sku: 'EN-2030', name: 'Document envelope, clear' },
  { sku: 'CN-5015', name: 'Edge protector, 50 mm' },
  { sku: 'TP-2230', name: 'Fragile tape, red' },
  { sku: 'PF-0100', name: 'Packing paper, 10 kg' },
  { sku: 'TP-2201', name: 'Packing tape, clear' },
  { sku: 'TP-2210', name: 'Packing tape, brown' },
  { sku: 'PL-1208', name: 'Pallet, 1200 × 800 mm' },
  { sku: 'PL-1210', name: 'Pallet, 1200 × 1000 mm' },
  { sku: 'SC-0040', name: 'Safety cutter' },
  { sku: 'SP-1600', name: 'Strapping band, 16 mm' },
  { sku: 'SW-2810', name: 'Stretch wrap, 500 mm' },
];

export const itemOptions = items.map(({ sku, name }) => ({
  value: sku,
  label: name,
  detail: sku,
}));
