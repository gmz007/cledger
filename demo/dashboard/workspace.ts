import { useState } from 'react';
import { initialAccounts } from './accounts/accounts';
import {
  initialEvents,
  type AuditEvent,
  type EventCode,
  type EventResult,
} from './audit/events';
import { initialInvoices } from './billing/invoices';
import { initialApiKeys, initialSettings } from './settings/settings';
import { currentTime } from './shared/dates';
import { initialTickets } from './support/tickets';
import { initialMembers, shortName, type Member } from './users/members';

/**
 * All records of the example. They are kept in memory, so changes last until
 * the page is reloaded or the example is left.
 */
export function useWorkspace() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [tickets, setTickets] = useState(initialTickets);
  const [members, setMembers] = useState(initialMembers);
  const [events, setEvents] = useState(initialEvents);
  const [apiKeys, setApiKeys] = useState(initialApiKeys);
  const [settings, setSettings] = useState(initialSettings);
  // Kept here so that it survives a visit to another screen.
  const [settingsDraft, setSettingsDraft] = useState(initialSettings);
  const [userEmail, setUserEmail] = useState(initialMembers[0]!.email);
  const [signedIn, setSignedIn] = useState(true);

  const user = members.find(({ email }) => email === userEmail)!;

  /** Adds what the person did to the audit log. */
  function logEvent(
    event: EventCode,
    target: string,
    details: { accountId?: string; result?: EventResult; actor?: Member } = {},
  ) {
    const { accountId, result = 'Success', actor = user } = details;
    const entry: AuditEvent = {
      time: currentTime(),
      actor: shortName(actor),
      event,
      target,
      accountId,
      result,
      // An address from a range that is kept for examples.
      address: '203.0.113.24',
    };
    setEvents((all) => [entry, ...all]);
  }

  function signIn(member: Member) {
    setUserEmail(member.email);
    setSignedIn(true);
    logEvent('auth.sign_in', 'Dashboard', { actor: member });
  }

  function signOut() {
    setSignedIn(false);
    logEvent('auth.sign_out', 'Dashboard');
  }

  /** Brings back the first records. */
  function reset() {
    setAccounts(initialAccounts);
    setInvoices(initialInvoices);
    setTickets(initialTickets);
    setMembers(initialMembers);
    setEvents(initialEvents);
    setApiKeys(initialApiKeys);
    setSettings(initialSettings);
    setSettingsDraft(initialSettings);
    setUserEmail(initialMembers[0]!.email);
  }

  return {
    accounts,
    setAccounts,
    invoices,
    setInvoices,
    tickets,
    setTickets,
    members,
    setMembers,
    events,
    logEvent,
    apiKeys,
    setApiKeys,
    settings,
    setSettings,
    settingsDraft,
    setSettingsDraft,
    user,
    signedIn,
    signIn,
    signOut,
    reset,
  };
}

export type Workspace = ReturnType<typeof useWorkspace>;
