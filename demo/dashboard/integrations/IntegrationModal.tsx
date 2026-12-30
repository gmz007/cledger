import { useState } from 'react';
import {
  Button,
  Field,
  Input,
  Modal,
  Select,
  useErrorFocus,
  useToast,
} from 'cledger';
import { setUpIntegration } from '../api/integrations';
import { useChange } from '../../shared/useChange';
import {
  integrationActions,
  syncOptions,
  type Integration,
} from './integrations';

/** Connects a service, or changes how a connected one works. */
export function IntegrationModal(props: {
  integration: Integration;
  onClose: () => void;
  onDisconnect: () => void;
}) {
  const { integration, onClose, onDisconnect } = props;
  const { name, purpose, status } = integration;
  const [address, setAddress] = useState(integration.address);
  const [syncEvery, setSyncEvery] = useState(integration.syncEvery);
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();
  const isConnected = status === 'Connected';

  const toast = useToast();
  const setUp = useChange(setUpIntegration, () =>
    toast.show({
      status: 'success',
      title: isConnected ? `${name} updated` : `${name} connected`,
    }),
  );

  const addressError =
    !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(address.trim()) &&
    'Enter an address without https://, such as meridian.example.com.';

  return (
    <Modal
      open
      onClose={onClose}
      title={`${integrationActions[status]} ${name}`}
      description={purpose}
      footer={
        <>
          {status !== 'Not connected' && (
            <Button variant="destructive" onClick={onDisconnect}>
              Disconnect
            </Button>
          )}
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="set-up-integration"
            variant="primary"
            loading={setUp.isSaving}
          >
            {isConnected ? 'Save changes' : 'Connect'}
          </Button>
        </>
      }
    >
      <form
        ref={formRef}
        id="set-up-integration"
        onSubmit={(event) => {
          event.preventDefault();
          if (addressError) {
            setShowErrors(true);
            focusFirstError();
            return;
          }
          setUp.run(
            { id: integration.id, address: address.trim(), syncEvery },
            { onSuccess: onClose },
          );
        }}
      >
        <Field
          label="Address"
          required
          help={`Where this workspace signs in to ${name}.`}
          error={showErrors && addressError}
        >
          <Input
            mono
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </Field>
        <Field label="Sync">
          <Select
            options={syncOptions}
            value={syncEvery}
            onChange={setSyncEvery}
          />
        </Field>
      </form>
    </Modal>
  );
}
