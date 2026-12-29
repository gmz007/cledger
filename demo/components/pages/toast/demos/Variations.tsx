import { Button, useToast } from 'cledger';

export function Variations() {
  const toast = useToast();

  function assignTicket() {
    toast.show({
      status: 'success',
      title: 'Ticket assigned to J. Okafor',
      actions: [{ label: 'Undo', onClick: () => {} }],
    });
  }

  function addSeats() {
    const id = toast.show({ title: 'Adding 40 seats', meta: '28 of 40' });
    setTimeout(
      () => toast.show({ id, status: 'success', title: '40 seats added' }),
      2000,
    );
  }

  function announceMaintenance() {
    toast.show({
      status: 'warning',
      dark: true,
      title: 'Scheduled maintenance',
      description: 'Billing is read-only from 01:00 to 03:00 UTC.',
      meta: '02 Sep 2026',
    });
  }

  return (
    <>
      <Button onClick={assignTicket}>One line</Button>
      <Button onClick={addSeats}>Updated in place</Button>
      <Button onClick={announceMaintenance}>From the system</Button>
    </>
  );
}
