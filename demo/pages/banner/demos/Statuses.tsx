import { Banner } from 'cledger';

export function Statuses() {
  return (
    <>
      <Banner status="error" title="9 invoices are more than 30 days overdue">
        Totalling $47K across 9 accounts. Notices were last sent 24 Aug.
      </Banner>
      <Banner
        status="warning"
        title="The signing certificate expires in 21 days"
      >
        Rotate it before 22 Sep 2026 to avoid sign-in failure.
      </Banner>
      <Banner status="info" title="Usage for August is still being counted" />
      <Banner status="success" title="All webhooks are delivering" />
    </>
  );
}
