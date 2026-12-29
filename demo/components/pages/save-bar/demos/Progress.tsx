import { useState } from 'react';
import { Button, Field, Input, SaveBar } from 'cledger';

const items = ['Corrugated box', 'Packing tape', 'Work gloves'];
const initial = ['1236', '8b', ''];

const isWrong = (count: string) => !/^\d*$/.test(count);

export function Progress() {
  const [counts, setCounts] = useState(initial);
  const counted = counts.filter((count) => count !== '').length;
  const wrong = counts.filter(isWrong).length;

  return (
    <>
      {items.map((item, index) => (
        <Field
          key={item}
          label={item}
          error={isWrong(counts[index]!) && 'Enter a whole number.'}
        >
          <Input
            inputMode="numeric"
            value={counts[index]}
            onChange={(event) =>
              setCounts(
                counts.map((count, other) =>
                  other === index ? event.target.value : count,
                ),
              )
            }
          />
        </Field>
      ))}
      {counted > 0 && (
        <SaveBar
          title={`${counted} of ${items.length} counted`}
          description={wrong > 0 && `${wrong} to correct`}
          actions={
            <>
              <Button onClick={() => setCounts(['', '', ''])}>Discard</Button>
              <Button
                variant="primary"
                disabled={wrong > 0}
                onClick={() => setCounts(['', '', ''])}
              >
                Save counts
              </Button>
            </>
          }
        />
      )}
    </>
  );
}
