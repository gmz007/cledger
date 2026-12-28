import { useEffect, useRef, useState } from 'react';
import { Banner, Button, PageHeader, SubNav, useToast } from 'cledger';
import { ApiKeysPanel } from './ApiKeysPanel';
import { DangerZonePanel } from './DangerZonePanel';
import {
  findErrors,
  sections,
  type ApiKey,
  type SectionId,
  type Settings,
} from './settings';
import { SettingsFields } from './SettingsFields';

const hrefOf = (section: SectionId) => `#/dashboard/settings/${section}`;

function openSection(section: SectionId) {
  window.location.hash = hrefOf(section);
}

const menuItems = sections.map(({ id, label }) => ({
  label,
  href: hrefOf(id),
}));

export function SettingsScreen(props: {
  section: SectionId;
  saved: Settings;
  draft: Settings;
  onChange: (draft: Settings) => void;
  onSave: (settings: Settings) => void;
  apiKeys: ApiKey[];
  onRevokeApiKey: (key: ApiKey) => void;
  onDeleteWorkspace: () => void;
}) {
  const { section, saved, draft, onChange, onSave } = props;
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
  const hasChanges = Object.keys(saved).some(
    (key) => saved[key as keyof Settings] !== draft[key as keyof Settings],
  );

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
      onSave(draft);
      clearErrors();
      toast.show({ status: 'success', title: 'Settings saved' });
      return;
    }
    setSaveFailed(true);
    if (!sectionsWithErrors.some(({ id }) => id === section)) {
      openSection(sectionsWithErrors[0]!.id);
    }
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Applies to every account in the workspace"
      />
      <SubNav label="Settings" items={menuItems} currentHref={hrefOf(section)}>
        <div className="stack">
          {saveFailed && !isValid && (
            <Banner status="error" title="The settings weren’t saved">
              Correct the marked fields in{' '}
              {sectionsWithErrors.map(({ label }) => label).join(' and ')}, then
              save again.
            </Banner>
          )}
          {section === 'api-keys' && (
            <ApiKeysPanel
              apiKeys={props.apiKeys}
              onRevoke={props.onRevokeApiKey}
            />
          )}
          {section === 'danger-zone' && (
            <DangerZonePanel
              workspaceName={saved.workspaceName}
              onDeleteWorkspace={props.onDeleteWorkspace}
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
          {hasChanges && (
            <div className="save-bar" role="group" aria-label="Unsaved changes">
              <p>Unsaved changes</p>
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
            </div>
          )}
        </div>
      </SubNav>
    </>
  );
}
