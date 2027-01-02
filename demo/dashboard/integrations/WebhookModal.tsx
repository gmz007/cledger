import { useState } from 'react';
import { Button, Field, Input, Modal, useErrorFocus, useToast } from 'cledger';
import { saveWebhook } from '../api/integrations';
import { fieldError, useChange } from '../../shared/useChange';
import { eventNames } from '../audit/events';
import { looksLikeAddress } from '../settings/singleSignOn';
import { CheckboxList } from '../../shared/CheckboxList';
import { webhookEvents, type Webhook } from './webhooks';

const eventOptions = webhookEvents.map((event) => ({
  value: event,
  label: eventNames[event],
}));

/** Adds a webhook, or changes the one that is passed. */
export function WebhookModal(props: {
  webhook?: Webhook;
  onClose: () => void;
}) {
  const { webhook, onClose } = props;
  const [url, setUrl] = useState(webhook?.url ?? 'https://');
  const [events, setEvents] = useState(webhook?.events ?? []);
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();

  const toast = useToast();
  const save = useChange(saveWebhook, () =>
    toast.show({
      status: 'success',
      title: webhook ? 'Webhook updated' : 'Webhook added',
    }),
  );

  const urlError =
    !looksLikeAddress(url) && 'Enter a full address that starts with https://.';
  const eventsError = events.length === 0 && 'Choose at least one event.';

  return (
    <Modal
      open
      onClose={onClose}
      title={webhook ? 'Edit webhook' : 'Add webhook'}
      description="Sends events to another system as they happen"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="save-webhook"
            variant="primary"
            loading={save.isSaving}
          >
            {webhook ? 'Save changes' : 'Add webhook'}
          </Button>
        </>
      }
    >
      <form
        ref={formRef}
        id="save-webhook"
        onSubmit={(event) => {
          event.preventDefault();
          if (urlError || eventsError) {
            setShowErrors(true);
            focusFirstError();
            return;
          }
          save.run(
            { id: webhook?.id, url: url.trim(), events },
            { onSuccess: onClose, onError: focusFirstError },
          );
        }}
      >
        <Field
          label="Address"
          required
          error={(showErrors && urlError) || fieldError(save.error)}
        >
          <Input
            mono
            inputMode="url"
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              // Whether the new address is taken shows when it is saved.
              if (save.error) save.reset();
            }}
          />
        </Field>
        <CheckboxList
          label="Events"
          options={eventOptions}
          values={events}
          onChange={setEvents}
          error={showErrors && eventsError}
        />
      </form>
    </Modal>
  );
}
