import { useState } from 'react';
import { Button, Field, Input, Modal, Select } from 'cledger';
import { currentUser, peopleOptions } from '../people';
import { planOptions, type Account, type Plan } from './accounts';

/** Yearly revenue of one seat, in thousands of dollars. */
const revenuePerSeat = 0.1;

export function AddAccountModal(props: {
  onClose: () => void;
  onAdd: (account: Account) => void;
}) {
  const { onClose, onAdd } = props;
  const [name, setName] = useState('');
  const [seats, setSeats] = useState('50');
  const [owner, setOwner] = useState(currentUser);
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
            id: `ACC-${4500 + Math.floor(Math.random() * 5000)}`,
            name: name.trim(),
            owner,
            plan,
            seats: Number(seats),
            revenue: Math.ceil(Number(seats) * revenuePerSeat),
            renews: '2027-08-31',
            status: 'Onboarding',
          });
        }}
      >
        <Field label="Name" required error={showErrors && nameError}>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="Owner">
          <Select options={peopleOptions} value={owner} onChange={setOwner} />
        </Field>
        <div className="field-pair">
          <Field label="Plan">
            <Select options={planOptions} value={plan} onChange={setPlan} />
          </Field>
          <Field label="Seats" required error={showErrors && seatsError}>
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
