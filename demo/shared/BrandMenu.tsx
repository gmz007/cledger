import { Button, DropdownMenu } from 'cledger';
import { brands, chooseBrand, useBrand } from './brands';

/** Trial only: changes the brand of every demo. */
export function BrandMenu() {
  const { choice, brand } = useBrand();
  return (
    <div className="brand-menu">
      {choice.id === 'own' && (
        <>
          <label>
            Colour
            <input
              type="color"
              aria-label="Brand colour"
              value={choice.color}
              onChange={(event) => chooseBrand({ color: event.target.value })}
            />
          </label>
          <label>
            Sidebar
            <input
              type="color"
              aria-label="Sidebar colour"
              value={choice.sidebar}
              onChange={(event) => chooseBrand({ sidebar: event.target.value })}
            />
          </label>
          <label>
            <input
              type="checkbox"
              aria-label="Montserrat"
              checked={choice.montserrat}
              onChange={(event) =>
                chooseBrand({ montserrat: event.target.checked })
              }
            />
            Montserrat
          </label>
        </>
      )}
      <DropdownMenu
        trigger={<Button variant="text">Brand: {brand.name}&ensp;▾</Button>}
        items={Object.entries(brands).map(([id, each]) => ({
          label: id === choice.id ? `${each.name}\u2002✓` : each.name,
          onClick: () => chooseBrand({ id }),
        }))}
      />
    </div>
  );
}
