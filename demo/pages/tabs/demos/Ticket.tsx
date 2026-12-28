import { Field, Tabs, Textarea } from 'cledger';

export function Ticket() {
  return (
    <Tabs
      label="Ticket"
      items={[
        {
          value: 'detail',
          label: 'Detail',
          content: 'Sign-in fails for about 40 users on the finance team.',
        },
        {
          value: 'reply',
          label: 'Reply',
          content: (
            <Field label="Message">
              <Textarea placeholder="Stays here when you change tabs" />
            </Field>
          ),
        },
        {
          value: 'files',
          label: 'Files',
          disabled: true,
          content: null,
        },
      ]}
    />
  );
}
