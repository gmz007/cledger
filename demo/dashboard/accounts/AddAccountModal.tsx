import { useState } from 'react';
import { Button, Field, Input, Modal, Select } from 'cledger';
import { addDays, today } from '../shared/dates';
import { formatMoney } from '../shared/format';
import { toOptions } from '../shared/toOptions';
import {
  planOptions,
  yearlyRevenue,
  type Account,
  type Plan,
} from './accounts';

export function AddAccountModal(props: {
  accounts: Account[];
  owners: string[];
  defaultOwner: string;
  onClose: () => void;
  onAdd: (account: Account) => void;
}) {
  const { accounts, owners, defaultOwner, onClose, onAdd } = props;
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');
  const [seats, setSeats] = useState('50');
  const [owner, setOwner] = useState(defaultOwner);
  const [plan, setPlan] = useState<Plan>('Standard');
  const [showErrors, setShowErrors] = useState(false);

  const nameError = name.trim() === '' && 'Enter the name of the account.';
  const seatsError =
    !/^[1-9]\d{0,5}$/.test(seats) && 'Enter a whole number from 1 to 999999.';

  return (
    <Modal
      open
      onClose={onClose}
      title="Add account"
      description="It starts in onboarding"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="add-account" variant="primary">
            Add account
          </Button>
        </>
      }
    >
      <form
        id="add-account"
        onSubmit={(event) => {
          event.preventDefault();
          if (nameError || seatsError) {
            setShowErrors(true);
            return;
          }
          onAdd({
            id: nextId(accounts),
            name: name.trim(),
            about: '',
            location: location.trim(),
            contact: contact.trim(),
            owner,
            plan,
            seats: Number(seats),
            since: today,
            renews: addDays(today, 365),
            status: 'Onboarding',
            paymentMethod: 'Bank transfer',
            apiCalls: 0,
            storage: 0,
          });
        }}
      >
        <Field label="Name" required error={showErrors && nameError}>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <div className="field-pair">
          <Field label="Contact" help="A name and job.">
            <Input
              value={contact}
              onChange={(event) => setContact(event.target.value)}
            />
          </Field>
          <Field label="Location">
            <Input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </Field>
        </div>
        <Field label="Owner">
          <Select
            options={toOptions(owners)}
            value={owner}
            onChange={setOwner}
          />
        </Field>
        <div className="field-pair">
          <Field label="Plan">
            <Select options={planOptions} value={plan} onChange={setPlan} />
          </Field>
          <Field
            label="Seats"
            required
            help={
              !seatsError &&
              `${formatMoney(yearlyRevenue({ plan, seats: Number(seats) }))} a year`
            }
            error={showErrors && seatsError}
          >
            <Input
              mono
              inputMode="numeric"
              value={seats}
              onChange={(event) => setSeats(event.target.value)}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

/** One more than the highest ID in use. */
function nextId(accounts: Account[]) {
  const numbers = accounts.map(({ id }) => Number(id.replace('ACC-', '')));
  return `ACC-${Math.max(...numbers, 1000) + 1}`;
}
