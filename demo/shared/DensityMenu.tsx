import { useState } from 'react';
import { Button, DropdownMenu } from 'cledger';

const names = { default: 'Default', compact: 'Compact' };
type Density = keyof typeof names;

// Each demo is a page of its own, so the choice is kept in the browser.
const storageKey = 'cledger-demo-density';

function savedDensity(): Density {
  try {
    return localStorage.getItem(storageKey) === 'compact'
      ? 'compact'
      : 'default';
  } catch {
    // Blocked by the browser.
    return 'default';
  }
}

function saveDensity(density: Density) {
  try {
    localStorage.setItem(storageKey, density);
  } catch {
    // Blocked by the browser, so the choice only lasts until the next page.
  }
}

function apply(density: Density) {
  document.documentElement.dataset.clDensity = density;
}

apply(savedDensity());

/** Changes the density of every demo. */
export function DensityMenu() {
  const [density, setDensity] = useState(savedDensity);

  function choose(next: Density) {
    apply(next);
    saveDensity(next);
    setDensity(next);
  }

  return (
    <div className="density-menu">
      <DropdownMenu
        trigger={
          <Button variant="text">Density: {names[density]}&ensp;▾</Button>
        }
        items={(Object.keys(names) as Density[]).map((each) => ({
          label: each === density ? `${names[each]}\u2002✓` : names[each],
          onClick: () => choose(each),
        }))}
      />
    </div>
  );
}
