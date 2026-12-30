import { Banner, Button } from 'cledger';

/** Shown above a list when the address asks for a record that isn't there. */
export function UnknownRecord(props: {
  /** Such as "Invoice INV-99999". */
  name: string;
  onClose: () => void;
}) {
  const { name, onClose } = props;
  return (
    <Banner
      status="warning"
      title={`${name} doesn’t exist`}
      description="It may have been deleted, or the link has a mistake in it."
      actions={
        <Button variant="text" onClick={onClose}>
          Dismiss
        </Button>
      }
    />
  );
}
