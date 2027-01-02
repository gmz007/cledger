import { useState } from 'react';
import { Banner, Button, Field, Input, useErrorFocus, useToast } from 'cledger';
import { resetPassword, signIn } from '../api/session';
import { fieldErrors, useChange } from '../../shared/useChange';
import { openScreen } from '../screens';
import type { Session } from './session';

/** Signs in as any member of the example. */
export function SignIn({ workspace }: { workspace: Session['workspace'] }) {
  const { singleSignOn, providerName } = workspace;
  const [email, setEmail] = useState('a.whitfield@meridian.example');
  const [password, setPassword] = useState('');
  const [usesPassword, setUsesPassword] = useState(false);
  const toast = useToast();
  const { formRef, focusFirstError } = useErrorFocus();

  const enter = useChange(async () => {
    const { startScreen } = await signIn(
      usesPassword ? { email, password } : { email },
    );
    // Before the app is back, so that it doesn't show the last screen first.
    openScreen(startScreen);
  });
  const reset = useChange(resetPassword, () =>
    toast.show({
      status: 'info',
      title: 'Check your email',
      description:
        'If the address has an account, a link to a new password is there.',
    }),
  );
  const errors = { ...fieldErrors(reset.error), ...fieldErrors(enter.error) };

  function clearErrors() {
    if (enter.error) enter.reset();
    if (reset.error) reset.reset();
  }

  const withoutPassword = singleSignOn
    ? `Continue with ${providerName}`
    : 'Email me a link';

  return (
    <main className="session" tabIndex={-1}>
      <form
        ref={formRef}
        className="sign-in"
        onSubmit={(event) => {
          event.preventDefault();
          enter.run(undefined, { onError: focusFirstError });
        }}
      >
        <div>
          <h1>Sign in to Meridian</h1>
          <p>Accounts, billing, usage and support in one place.</p>
        </div>
        <Field label="Work email" required error={errors.email}>
          <Input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearErrors();
            }}
          />
        </Field>
        {usesPassword && (
          <Field label="Password" required error={errors.password}>
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearErrors();
              }}
            />
          </Field>
        )}
        <Button type="submit" variant="primary" loading={enter.isSaving}>
          {usesPassword ? 'Sign in' : withoutPassword}
        </Button>
        <div className="sign-in-options">
          <Button
            variant="text"
            onClick={() => {
              setUsesPassword(!usesPassword);
              clearErrors();
            }}
          >
            {usesPassword ? withoutPassword : 'Use a password'}
          </Button>
          {usesPassword && (
            <Button
              variant="text"
              loading={reset.isSaving}
              onClick={() => reset.run(email, { onError: focusFirstError })}
            >
              Forgot password?
            </Button>
          )}
        </div>
        <Banner
          status="info"
          title="This is an example"
          description={
            usesPassword
              ? `The password is bridge-2016 for everyone.${singleSignOn ? ' While single sign-on is enforced, only administrators can use it.' : ''}`
              : 'Any address from Users & roles works, and the role decides which screens open. Try s.nakamura@meridian.example, who can’t open Billing.'
          }
        />
      </form>
    </main>
  );
}
