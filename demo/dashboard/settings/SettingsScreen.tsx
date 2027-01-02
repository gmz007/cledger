import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  Banner,
  Button,
  PageHeader,
  Panel,
  SaveBar,
  SubNav,
  useToast,
} from 'cledger';
import { useLoad } from '../../shared/useLoad';
import { getSettings, saveSettings } from '../api/settings';
import { fieldErrors, useChange } from '../../shared/useChange';
import {
  IntegrationsPanels,
  IntegrationsSection,
} from '../integrations/IntegrationsSection';
import { hrefOf, openScreen } from '../screens';
import { LoadFailed } from '../shared/LoadFailed';
import { LoadingField } from '../../shared/loading';
import { LoadingAuthentication } from './AuthenticationFields';
import { DangerZonePanel } from './DangerZonePanel';
import {
  findErrors,
  sectionsWith,
  sections,
  type SectionId,
  type Settings,
  type SettingsErrors,
} from './settings';
import { SettingsFields } from './SettingsFields';

const menuItems = sections.map(({ id, label }) => ({
  label,
  href: hrefOf('settings', id),
}));

interface DraftProps {
  section: SectionId;
  /** What isn't saved yet, or null without changes. */
  draft: Settings | null;
  onDraftChange: Dispatch<SetStateAction<Settings | null>>;
}

export function SettingsScreen(props: DraftProps) {
  const { section } = props;
  const { data: settings, error, retry } = useLoad(getSettings);

  if (error)
    return <LoadFailed title="Settings" error={error} onRetry={retry} />;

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
        {settings ? (
          <SettingsSection {...props} saved={settings} />
        ) : section === 'authentication' ? (
          <LoadingAuthentication />
        ) : section === 'integrations' ? (
          <IntegrationsPanels />
        ) : (
          <Panel title={sections.find(({ id }) => id === section)?.label}>
            <div className="settings-fields" aria-busy="true">
              <LoadingField />
              <LoadingField />
              <LoadingField />
            </div>
          </Panel>
        )}
      </SubNav>
    </>
  );
}

function SettingsSection(props: DraftProps & { saved: Settings }) {
  const { section, saved, onDraftChange } = props;
  const draft = props.draft ?? saved;
  // A field shows its error once it has been left, or after a failed save.
  const [visited, setVisited] = useState<(keyof Settings)[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();

  const save = useChange(saveSettings, () => {
    toast.show({ status: 'success', title: 'Settings saved' });
  });

  const errors = { ...findErrors(draft), ...fieldErrors(save.error) };
  const sectionsWithErrors = sectionsWith(errors);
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
  }, [saveFailed, save.error, section]);

  function clearErrors() {
    setVisited([]);
    setSaveFailed(false);
  }

  function submit() {
    if (isValid) {
      save.run(draft, {
        onSuccess: () => {
          // Keeps what was changed in the meantime.
          onDraftChange((now) => (now === draft ? null : now));
          clearErrors();
        },
        onError: (error) => showErrors(fieldErrors(error)),
      });
      return;
    }
    showErrors(errors);
  }

  /** Opens a section with an error, unless there is one in this section. */
  function showErrors(errors: SettingsErrors) {
    const wrong = sectionsWith(errors);
    if (wrong.length === 0) return;
    setSaveFailed(true);
    if (!wrong.some(({ id }) => id === section)) {
      openScreen('settings', wrong[0]!.id);
    }
  }

  function change(part: Partial<Settings>) {
    // What was refused may be right now.
    if (save.error) save.reset();
    onDraftChange({ ...draft, ...part });
  }

  return (
    <>
      {saveFailed && !isValid && (
        <Banner
          status="error"
          title="The settings weren’t saved"
          description={`Correct the marked fields in ${sectionsWithErrors.map(({ label }) => label).join(' and ')}, then save again.`}
        />
      )}
      {section === 'integrations' && <IntegrationsSection />}
      {section === 'danger-zone' && (
        <DangerZonePanel
          workspaceName={saved.workspaceName}
          onDeleted={() => onDraftChange(null)}
        />
      )}
      {/* Always here, so that the save bar works in every section. */}
      <form
        ref={form}
        id="settings"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <SettingsFields
          section={section}
          draft={draft}
          onChange={change}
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
                disabled={save.isSaving}
                onClick={() => {
                  save.reset();
                  onDraftChange(null);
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
                loading={save.isSaving}
              >
                Save changes
              </Button>
            </>
          }
        />
      )}
    </>
  );
}
