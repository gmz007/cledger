import { useState } from 'react';
import { Checkbox } from 'cledger';

const scopes = ['Read accounts', 'Change plans', 'Issue refunds'];

export function SelectAll() {
  const [selected, setSelected] = useState(['Read accounts']);
  const all = selected.length === scopes.length;

  return (
    <>
      <Checkbox
        checked={all}
        indeterminate={selected.length > 0 && !all}
        onChange={() => setSelected(all ? [] : scopes)}
      >
        All scopes
      </Checkbox>
      {scopes.map((scope) => (
        <Checkbox
          key={scope}
          checked={selected.includes(scope)}
          onChange={(event) =>
            setSelected(
              event.target.checked
                ? [...selected, scope]
                : selected.filter((other) => other !== scope),
            )
          }
        >
          {scope}
        </Checkbox>
      ))}
    </>
  );
}
