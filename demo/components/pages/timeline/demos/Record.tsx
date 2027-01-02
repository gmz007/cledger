import { Timeline } from 'cledger';

export function Record() {
  return (
    <Timeline
      items={[
        {
          title: 'Paid $4,980',
          detail: 'Card ending 4242',
          by: 'Ridgeway Ports',
          date: '31 Aug 2026',
          time: '14:20',
        },
        {
          title: (
            <>
              Question answered in <a href="#ticket">TKT-20879</a>
            </>
          ),
          by: 'A. Whitfield',
          date: '31 Aug 2026',
          time: '14:15',
        },
        {
          title: 'Reminder sent',
          problem: 'not delivered',
          by: 'Billing',
          date: '31 Aug 2026',
          time: '09:00',
        },
        {
          title: 'Invoice issued',
          by: 'A. Whitfield',
          date: '28 Aug 2026',
          time: '16:35',
        },
      ]}
    />
  );
}
