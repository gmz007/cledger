import { useEffect, useState } from 'react';
import { Button, Panel, Skeleton, Table } from 'cledger';

export interface ChartColumn {
  /** Names the column, such as "Aug 2026". */
  label: string;
  /** A shorter name below the axis. Leave it out where there is no room. */
  axisLabel?: string;
  value: number;
  /** Sets the column apart, such as the month that isn't over yet. */
  highlighted?: boolean;
}

/**
 * A column chart that can also be read as a table. It belongs to this example,
 * as cledger has no charts.
 */
export function ColumnChartPanel(props: {
  title: string;
  /** Says what the numbers are, such as "US dollars". */
  note: string;
  /** What one column stands for, as the title of the table's first column. */
  columnTitle: string;
  columns: ChartColumn[];
  format: (value: number) => string;
  isLoading: boolean;
}) {
  const { title, note, columnTitle, columns, format, isLoading } = props;
  const [showsTable, setShowsTable] = useState(false);

  return (
    <Panel
      title={title}
      flush={showsTable}
      extra={
        <>
          {note}
          <Button variant="text" onClick={() => setShowsTable(!showsTable)}>
            {showsTable ? 'Show chart' : 'Show table'}
          </Button>
        </>
      }
    >
      {showsTable ? (
        <Table
          label={title}
          density="compact"
          maxHeight={220}
          columns={[
            { key: 'label', title: columnTitle },
            {
              key: 'value',
              title: 'Value',
              mono: true,
              render: ({ value }) => format(value),
            },
          ]}
          data={columns}
          loading={isLoading}
          rowKey={({ label }) => label}
        />
      ) : isLoading ? (
        // As tall as the chart with its margins.
        <Skeleton height={212} />
      ) : (
        <ColumnChart title={title} columns={columns} format={format} />
      )}
    </Panel>
  );
}

function ColumnChart(props: {
  title: string;
  columns: ChartColumn[];
  format: (value: number) => string;
}) {
  const { title, columns, format } = props;
  const lines = axisLines(Math.max(...columns.map(({ value }) => value)));
  const top = lines.at(-1)!;
  const first = columns[0]!;
  const last = columns.at(-1)!;
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  // Escape hides the value, in case it covers something.
  useEffect(() => {
    const hideValue = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setHoveredLabel(null);
    };
    window.addEventListener('keydown', hideValue);
    return () => window.removeEventListener('keydown', hideValue);
  }, []);

  return (
    <div
      className="chart"
      role="img"
      aria-label={`${title}, from ${format(first.value)} for ${first.label} to ${format(last.value)} for ${last.label}`}
    >
      {lines.map((line) => (
        <div
          key={line}
          className="chart-line"
          style={{ bottom: `${(line / top) * 100}%` }}
        >
          <span>{format(line)}</span>
        </div>
      ))}
      <div className="chart-columns">
        {columns.map(({ label, axisLabel, value, highlighted }, index) => (
          <div
            key={label}
            className="chart-column"
            onMouseEnter={() => setHoveredLabel(label)}
            onMouseLeave={() => setHoveredLabel(null)}
          >
            <div
              className={highlighted ? 'chart-bar highlighted' : 'chart-bar'}
              style={{ height: `${(value / top) * 100}%` }}
            >
              {label === hoveredLabel && (
                <span
                  className={
                    index < columns.length / 2
                      ? 'chart-value'
                      : 'chart-value to-left'
                  }
                >
                  <strong>{format(value)}</strong> {label}
                </span>
              )}
            </div>
            <span className="chart-label">{axisLabel}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Up to six round numbers, from 0 to at least the highest value. */
function axisLines(highest: number) {
  const max = highest || 1;
  const power = 10 ** Math.floor(Math.log10(max / 5));
  const step = [1, 2, 5, 10]
    .map((factor) => factor * power)
    .find((candidate) => candidate * 5 >= max)!;
  const count = Math.ceil(max / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}
