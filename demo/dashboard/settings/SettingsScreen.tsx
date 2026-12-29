import { useEffect, useRef, useState } from 'react';
import { Banner, Button, PageHeader, SaveBar, SubNav, useToast } from 'cledger';
import { hrefOf, openScreen } from '../screens';
import type { Workspace } from '../workspace';
import { ApiKeysPanel } from './ApiKeysPanel';
import { DangerZonePanel } from './DangerZonePanel';
import {
  findErrors,
  sections,
  type SectionId,
  type Settings,
} from './settings';
import { SettingsFields } from './SettingsFields';

const menuItems = sections.map(({ id, label }) => ({
  label,
  href: hrefOf('settings', id),
}));

export function SettingsScreen(props: {
  section: SectionId;
  workspace: Workspace;
}) {
  const { section, workspace } = props;
  const { apiKeys, setApiKeys, logEvent } = workspace;
  const { settings: saved, settingsDraft: draft } = workspace;
  const onChange = workspace.setSettingsDraft;
  // A field shows its error once it has been left, or after a failed save.
  const [visited, setVisited] = useState<(keyof Settings)[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();

  const errors = findErrors(draft);
  const sectionsWithErrors = sections.filter(({ fields }) =>
    fields.some((name) => errors[name]),
  );
  const isValid = sectionsWithErrors.length === 0;
  const changeCount = Object.keys(saved).filter(
    (key) => saved[key as keyof Settings] !== draft[key as keyof Settings],
  ).length;

  // Goes to the first field to correct, also after opening its section.
  useEffect(() => {
    if (saveFailed) {
      form.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
    }
  }, [saveFailed, section]);

  function clearErrors() {
    setVisited([]);
    setSaveFailed(false);
  }

  function save() {
    if (isValid) {
      workspace.setSettings(draft);
      logEvent('settings.update', draft.workspaceName);
      clearErrors();
      toast.show({ status: 'success', title: 'Settings saved' });
      return;
    }
    setSaveFailed(true);
    if (!sectionsWithErrors.some(({ id }) => id === section)) {
      openScreen('settings', sectionsWithErrors[0]!.id);
    }
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Applies to every account in the workspace"
      />
      <SubNav
        label="Settings"
        items={menuItems}
        currentHref={hrefOf('settings', section)}
      >
        {saveFailed && !isValid && (
          <Banner
            status="error"
            title="The settings weren’t saved"
            description={`Correct the marked fields in ${sectionsWithErrors.map(({ label }) => label).join(' and ')}, then save again.`}
          />
        )}
        {section === 'api-keys' && (
          <ApiKeysPanel
            apiKeys={apiKeys}
            onRevoke={(revoked) => {
              setApiKeys(apiKeys.filter((key) => key !== revoked));
              logEvent('apikey.revoke', revoked.name);
            }}
          />
        )}
        {section === 'danger-zone' && (
          <DangerZonePanel
            workspaceName={saved.workspaceName}
            onDeleteWorkspace={() => {
              workspace.reset();
              openScreen('overview');
              toast.show({
                title: 'Workspace deleted',
                description: 'The example starts again with its first records.',
              });
            }}
          />
        )}
        {/* Always here, so that the save bar works in every section. */}
        <form
          ref={form}
          id="settings"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <SettingsFields
            section={section}
            draft={draft}
            onChange={(part) => onChange({ ...draft, ...part })}
            onVisit={(name) => setVisited([...visited, name])}
            errorOf={(name) =>
              saveFailed || visited.includes(name) ? errors[name] : undefined
            }
          />
        </form>
        {changeCount > 0 && (
          <SaveBar
            description={
              changeCount === 1 ? '1 setting' : `${changeCount} settings`
            }
            actions={
              <>
                <Button
                  onClick={() => {
                    onChange(saved);
                    clearErrors();
                  }}
                >
                  Discard
                </Button>
                <Button
                  type="submit"
                  form="settings"
                  variant="primary"
                  disabled={saveFailed && !isValid}
                >
                  Save changes
                </Button>
              </>
            }
          />
        )}
      </SubNav>
    </>
  );
}
