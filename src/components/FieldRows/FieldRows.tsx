import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Field } from '@base-ui/react/field';
import { Button } from '../Button/Button.js';
import { classNames } from '../classNames.js';
import { ErrorText } from '../ErrorText/ErrorText.js';
import styles from './FieldRows.module.scss';

export interface FieldRowsColumn<Row> {
  /** Shown once above the rows, or beside every field on a narrow screen. */
  title: string;
  /** One form control, or a value that is only shown. */
  render: (row: Row) => ReactNode;
  /** What is wrong with the field. Also marks the control as invalid. */
  error?: (row: Row) => ReactNode;
  /** Any CSS width. Columns without one share the space that is left. */
  width?: number | string;
  /** Uses the monospaced font for a value that is only shown. */
  mono?: boolean;
}

export interface FieldRowsProps<Row> {
  /** Says what the rows are, for screen readers. */
  label: string;
  rows: readonly Row[];
  /** A value that stays the same while the row is edited, such as an ID. */
  rowKey: (row: Row) => string | number;
  columns: readonly FieldRowsColumn<Row>[];
  /** What one row is called, as in "Add item" and "Remove item 2". */
  itemName?: string;
  /** Add an empty row at the end. */
  onAdd: () => void;
  onRemove: (row: Row) => void;
}

const firstControl =
  'input:not([aria-hidden="true"]), textarea, button, [tabindex="0"]';

/** A short list that people build inside a form, one row of fields at a time. */
export function FieldRows<Row>({
  label,
  rows,
  rowKey,
  columns,
  itemName = 'item',
  onAdd,
  onRemove,
}: FieldRowsProps<Row>) {
  const list = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  // What was pressed, until the app has changed the rows.
  const pressed = useRef<'add' | { removed: number }>(undefined);

  useEffect(() => {
    const change = pressed.current;
    pressed.current = undefined;
    if (!change) return;

    const rowElements = list.current!.children;
    if (change === 'add') {
      rowElements[rows.length - 1]
        ?.querySelector<HTMLElement>(firstControl)
        ?.focus();
    } else {
      // The button that was pressed went away, and took the focus with it.
      const near = rowElements[Math.min(change.removed, rows.length - 1)];
      const button = near?.querySelector<HTMLElement>(`.${styles.remove}`);
      (button ?? addButton.current!).focus();
    }
  }, [rows.length]);

  const widths = columns.map(({ width = 'minmax(0, 1fr)' }) =>
    typeof width === 'number' ? `${width}px` : width,
  );
  const layout = {
    '--columns': widths.join(' '),
    '--columns-below-first': Math.max(columns.length - 1, 1),
  } as CSSProperties;

  return (
    <div
      role="group"
      aria-label={label}
      className={styles.fieldRows}
      style={layout}
    >
      {rows.length > 0 && (
        // Every field has the same text as its label.
        <div className={styles.titles} aria-hidden="true">
          {columns.map(({ title }) => (
            <span key={title}>{title}</span>
          ))}
        </div>
      )}
      <div ref={list}>
        {rows.map((row, index) => {
          const name = `${itemName} ${index + 1}`;
          return (
            <div
              key={rowKey(row)}
              role="group"
              aria-label={name}
              className={styles.row}
            >
              {columns.map((column) => {
                const error = column.error?.(row);
                return (
                  <Field.Root
                    key={column.title}
                    invalid={Boolean(error)}
                    className={styles.field}
                  >
                    <div className={styles.cell}>
                      <Field.Label className={styles.label}>
                        {column.title}
                      </Field.Label>
                      <div
                        className={classNames(
                          styles.value,
                          column.mono && styles.mono,
                        )}
                      >
                        {column.render(row)}
                      </div>
                    </div>
                    <div className={styles.error}>
                      <ErrorText>
                        {error && (
                          <Field.Error match render={<span />}>
                            {error}
                          </Field.Error>
                        )}
                      </ErrorText>
                    </div>
                  </Field.Root>
                );
              })}
              <button
                type="button"
                className={styles.remove}
                aria-label={`Remove ${name}`}
                onClick={() => {
                  pressed.current = { removed: index };
                  onRemove(row);
                }}
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
      <Button
        ref={addButton}
        variant="text"
        className={styles.add}
        onClick={() => {
          pressed.current = 'add';
          onAdd();
        }}
      >
        Add {itemName}
      </Button>
    </div>
  );
}
