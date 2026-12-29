import { useState } from 'react';
import { Banner, Button, Field, Input } from 'cledger';
import { openScreen } from '../screens';
import type { Member } from '../users/members';
import type { Workspace } from '../workspace';

/** Signs in as any member of the example. Nothing else is checked. */
export function SignIn({ workspace }: { workspace: Workspace }) {
  const { members, user, settings, signIn } = workspace;
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState('');

  function submit() {
    const member = members.find(
      (candidate) => candidate.email === email.trim().toLowerCase(),
    );
    if (member?.status !== 'Active') {
      setError(reasonAgainst(member));
      return;
    }
    signIn(member);
    openScreen('overview');
  }

  return (
    <main className="session" tabIndex={-1}>
      <form
        className="sign-in"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div>
          <h1>Sign in to Meridian</h1>
          <p>Accounts, billing, usage and support in one place.</p>
        </div>
        <Field label="Work email" required error={error}>
          <Input
            type="email"
            autoComplete="off"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError('');
            }}
          />
        </Field>
        <Button type="submit" variant="primary">
          {settings.singleSignOn ? 'Continue with Okta' : 'Email me a link'}
        </Button>
        <Banner
          status="info"
          title="This is an example"
          description="Any address from Users & roles works, and the role decides which screens open. Try s.nakamura@meridian.example, who can’t open Billing."
        />
      </form>
    </main>
  );
}

function reasonAgainst(member?: Member) {
  if (!member) return 'Nobody at Meridian uses this address.';
  return member.status === 'Suspended'
    ? 'This member is suspended. Ask an administrator.'
    : 'This member hasn’t accepted the invitation yet.';
}
