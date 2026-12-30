import { useRef, useState } from 'react';
import { Banner, Button, Field, Input, Modal } from 'cledger';
import type { CreatedApiKey } from './apiKeys';

/** Shows a new key in full, for the only time. */
export function KeySecretModal(props: {
  created: CreatedApiKey;
  onClose: () => void;
}) {
  const { created, onClose } = props;
  const [copied, setCopied] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(created.secret);
      setCopied(true);
    } catch {
      // The browser doesn't allow it. Leaves only the shortcut to press.
      input.current?.focus();
      input.current?.select();
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      closeOnOutsideClick={false}
      title={`Key for ${created.key.name}`}
      description={created.key.scopes.join(', ')}
      footer={
        <>
          <Button onClick={onClose}>Done</Button>
          <Button variant="primary" onClick={copy}>
            Copy key
          </Button>
        </>
      }
    >
      <div className="stack">
        <Banner
          status="warning"
          title="This key is shown only now"
          description="Copy it to a safe place before closing. If it gets lost, rotate the key to get a new one."
        />
        <Field label="Key">
          <Input
            ref={input}
            mono
            readOnly
            value={created.secret}
            success={copied ? 'Copied' : undefined}
          />
        </Field>
      </div>
    </Modal>
  );
}
