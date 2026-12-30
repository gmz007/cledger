import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button, DropdownMenu, useToast } from 'cledger';
import { viewsQuery } from '../api/queries';
import { deleteView } from '../api/views';
import { useChange } from '../api/useChange';
import { SaveViewModal } from './SaveViewModal';
import { haveSameFilters, type Filters, type ListId } from './views';

/** A menu of saved filters, at the end of the filters of a list. */
export function SavedViews<Current extends Filters>(props: {
  list: ListId;
  filters: Current;
  onApply: (filters: Current) => void;
}) {
  const { list, filters, onApply } = props;
  const [saving, setSaving] = useState(false);
  const { data: views = [], isPending } = useQuery(viewsQuery(list));
  const toast = useToast();
  const remove = useChange(deleteView, (_, { name }) =>
    toast.show({ title: `View ${name} deleted` }),
  );
  const current = views.find((view) => haveSameFilters(filters, view.filters));

  return (
    <>
      <DropdownMenu
        align="end"
        trigger={
          <Button
            variant="text"
            className="saved-views"
            disabled={isPending}
            loading={remove.isPending}
          >
            {current?.name ?? 'Saved views'}&ensp;▾
          </Button>
        }
        items={[
          ...views.map((view) => ({
            label: view.name,
            // Spreads both, as the type of a view doesn't name its filters.
            onClick: () => onApply({ ...filters, ...view.filters }),
          })),
          ...(views.length > 0 ? [{ type: 'divider' } as const] : []),
          current
            ? {
                label: `Delete view ${current.name}`,
                destructive: true,
                onClick: () => remove.mutate(current),
              }
            : { label: 'Save this view', onClick: () => setSaving(true) },
        ]}
      />
      {saving && (
        <SaveViewModal
          list={list}
          filters={filters}
          onClose={() => setSaving(false)}
        />
      )}
    </>
  );
}
