import { ProgressBar } from 'cledger';

export function Quota() {
  return (
    <>
      <ProgressBar label="Storage" value={72.4} />
      <ProgressBar label="API calls" value={61.4} max={65} />
      <ProgressBar label="Seats" value={396} max={388} />
    </>
  );
}
