import { useQueries } from '@tanstack/react-query';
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
  Skeleton,
  SubNav,
  useToast,
} from 'cledger';
import { apiKeysQuery, saveSettings, settingsQuery } from '../api/api';
import { useChange } from '../api/useChange';
import { hrefOf, openScreen } from '../screens';
import { LoadFailed, stateOf } from '../shared/loading';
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
  const queries = useQueries({ queries: [settingsQuery, apiKeysQuery] });
  const { failed } = stateOf(queries);
  const [{ data: settings }, { data: apiKeys }] = queries;

  if (failed.length > 0) return <LoadFailed title="Settings" failed={failed} />;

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
        {settings && apiKeys ? (
          <SettingsSection {...props} saved={settings} apiKeys={apiKeys} />
        ) : (
          <Panel title={sections.find(({ id }) => id === section)?.label}>
            <div className="settings-fields" aria-busy="true">
              <Skeleton height={48} />
              <Skeleton height={48} />
              <Skeleton height={48} />
            </div>
          </Panel>
        )}
      </SubNav>
    </>
  );
}

function SettingsSection(
  props: DraftProps & { saved: Settings; apiKeys: ApiKey[] },
) {
  const { section, saved, apiKeys, onDraftChange } = props;
  const draft = props.draft ?? saved;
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

  const save = useChange(saveSettings, () => {
    toast.show({ status: 'success', title: 'Settings saved' });
  });

  function submit() {
    if (isValid) {
      save.mutate(draft, {
        onSuccess: () => {
          // Keeps what was changed in the meantime.
          onDraftChange((now) => (now === draft ? null : now));
          clearErrors();
        },
      });
      return;
    }
    setSaveFailed(true);
    if (!sectionsWithErrors.some(({ id }) => id === section)) {
      openScreen('settings', sectionsWithErrors[0]!.id);
    }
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
      {section === 'api-keys' && <ApiKeysPanel apiKeys={apiKeys} />}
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
          onChange={(part) => onDraftChange({ ...draft, ...part })}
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
                disabled={save.isPending}
                onClick={() => {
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
                loading={save.isPending}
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
