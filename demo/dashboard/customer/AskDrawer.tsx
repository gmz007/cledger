import { useState } from 'react';
import {
  Button,
  Drawer,
  Field,
  Textarea,
  useErrorFocus,
  useToast,
} from 'cledger';
import { useChange } from '../../shared/useChange';
import { askAboutInvoice } from '../api/customerPage';

export function AskDrawer(props: {
  id: string;
  email: string;
  onClose: () => void;
}) {
  const { id, email, onClose } = props;
  const [text, setText] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();
  const toast = useToast();
  const ask = useChange(askAboutInvoice, () =>
    toast.show({ status: 'success', title: 'Question sent' }),
  );

  return (
    <Drawer
      open
      onClose={onClose}
      description={id}
      title="Ask about this invoice"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="ask"
            variant="primary"
            loading={ask.isSaving}
          >
            Send question
          </Button>
        </>
      }
    >
      <form
        ref={formRef}
        id="ask"
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim() === '') {
            setShowErrors(true);
            focusFirstError();
            return;
          }
          ask.run({ id, text: text.trim() }, { onSuccess: onClose });
        }}
      >
        <Field
          label="Your question"
          required
          help={`The answer appears beside the invoice${email && `, and goes to ${email}`}.`}
          error={showErrors && text.trim() === '' && 'Write your question.'}
        >
          <Textarea
            rows={6}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </Field>
      </form>
    </Drawer>
  );
}
