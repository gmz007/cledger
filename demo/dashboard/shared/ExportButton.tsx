import { useState } from 'react';
import { Button, useToast } from 'cledger';
import { today } from './today';
import { countOf } from '../../shared/format';

export interface ExportColumn<Row> {
  title: string;
  valueOf: (row: Row) => string | number | null | undefined;
}

/** Downloads the rows of all pages as a CSV file, for a spreadsheet. */
export function ExportButton<Row>(props: {
  /** Starts the name of the file, such as "accounts". */
  name: string;
  /** What a row is, such as "account". */
  noun: string;
  /** A list as useList returns it. */
  list: { total?: number; loadAll: () => Promise<Row[]> };
  columns: ExportColumn<Row>[];
}) {
  const { name, noun, list, columns } = props;
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  async function exportRows() {
    setIsLoading(true);
    try {
      const rows = await list.loadAll();
      const fileName = `${name}-${today}.csv`;
      download(fileName, toCsv(rows, columns));
      toast.show({
        status: 'success',
        title: `${countOf(rows.length, noun)} exported`,
        description: fileName,
      });
    } catch (error) {
      toast.show({
        status: 'error',
        title: 'Nothing was exported',
        description: (error as Error).message,
      });
    }
    setIsLoading(false);
  }

  return (
    <Button disabled={!list.total} loading={isLoading} onClick={exportRows}>
      Export CSV
    </Button>
  );
}

export const toCsv = <Row,>(rows: Row[], columns: ExportColumn<Row>[]) =>
  [
    columns.map(({ title }) => title),
    ...rows.map((row) => columns.map(({ valueOf }) => valueOf(row) ?? '')),
  ]
    .map((cells) => cells.map(toCell).join(','))
    .join('\r\n');

/** Quotes what has a comma, a quote or a line break in it. */
function toCell(value: string | number) {
  // A spreadsheet would run a text that starts like a formula.
  const isFormula = typeof value === 'string' && /^[=+\-@\t\r]/.test(value);
  const text = isFormula ? `'${value}` : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function download(fileName: string, text: string) {
  const link = document.createElement('a');
  // The mark at the start tells Excel that the text is UTF-8.
  link.href = URL.createObjectURL(
    new Blob(['\ufeff', text], { type: 'text/csv' }),
  );
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}
