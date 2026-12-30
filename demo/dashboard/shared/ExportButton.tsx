import { Button, useToast } from 'cledger';
import { today } from './dates';
import { countOf } from './format';

export interface ExportColumn<Row> {
  title: string;
  valueOf: (row: Row) => string | number | null | undefined;
}

/** Downloads the rows of a list as a CSV file, for a spreadsheet. */
export function ExportButton<Row>(props: {
  /** Starts the name of the file, such as "accounts". */
  name: string;
  /** What a row is, such as "account". */
  noun: string;
  rows: Row[];
  columns: ExportColumn<Row>[];
}) {
  const { name, noun, rows, columns } = props;
  const toast = useToast();

  return (
    <Button
      disabled={rows.length === 0}
      onClick={() => {
        const fileName = `${name}-${today}.csv`;
        download(fileName, toCsv(rows, columns));
        toast.show({
          status: 'success',
          title: `${countOf(rows.length, noun)} exported`,
          description: fileName,
        });
      }}
    >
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
  const text = String(value);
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
