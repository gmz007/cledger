import { Banner } from 'cledger';

export function Statuses() {
  return (
    <>
      <Banner
        status="error"
        title="9 invoices are more than 30 days overdue"
        description="Totalling $47K across 9 accounts. Notices were last sent 24 Aug."
      />
      <Banner
        status="warning"
        title="The signing certificate expires in 21 days"
        description="Rotate it before 22 Sep 2026 to avoid sign-in failure."
      />
      <Banner status="info" title="Usage for August is still being counted" />
      <Banner status="success" title="All webhooks are delivering" />
    </>
  );
}
