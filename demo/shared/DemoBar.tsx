import { Button, DropdownMenu } from 'cledger';
import { demos } from '../demos';
import { BrandMenu } from './BrandMenu';
import { DensityMenu } from './DensityMenu';
import './demo-bar.scss';

/** Stays above a demo, to switch to another one or to the start page. */
export function DemoBar({ currentId }: { currentId: string }) {
  const current = demos.find(({ id }) => id === currentId)!;

  return (
    <nav className="demo-bar" aria-label="Demos">
      <span>cledger</span>
      <span aria-hidden="true">/</span>
      <DropdownMenu
        trigger={<Button variant="text">{current.name}&ensp;▾</Button>}
        items={[
          ...demos.map((demo) => ({
            // An en space sets the tick apart, like the arrow of the button.
            label: demo === current ? `${demo.name}\u2002✓` : demo.name,
            onClick: () => window.location.assign(`../${demo.id}/`),
          })),
          { type: 'divider' },
          {
            label: 'All demos',
            onClick: () => window.location.assign('../'),
          },
        ]}
      />
      <BrandMenu />
      <DensityMenu />
    </nav>
  );
}
