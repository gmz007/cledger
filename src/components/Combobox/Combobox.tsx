import {
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  type KeyboardEvent,
  type ReactElement,
  type RefAttributes,
} from 'react';
import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { classNames } from '../classNames.js';
import { showFullText } from '../showFullText.js';
import { useFormReset } from '../useFormReset.js';
import styles from './Combobox.module.scss';

export interface ComboboxOption<Value extends string = string> {
  value: Value;
  label: string;
  /** A second text to find the option by, such as an SKU or an email. */
  detail?: string;
  disabled?: boolean;
}

export interface ComboboxProps<Value extends string = string> extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'children' | 'defaultValue' | 'onChange' | 'type' | 'value'
> {
  options: readonly ComboboxOption<Value>[];
  /** The chosen value. Pass null for no choice. */
  value?: Value | null;
  /** The starting value, when the combobox keeps its own state. */
  defaultValue?: Value;
  /** Runs with null when the text is deleted. */
  onChange?: (value: Value | null) => void;
}

function ComboboxWithRef<Value extends string>(
  {
    options,
    value,
    defaultValue,
    onChange,
    onBlur,
    onKeyDown,
    placeholder = 'Search',
    disabled,
    name,
    form,
    required,
    className,
    style,
    ...props
  }: ComboboxProps<Value>,
  ref: ForwardedRef<HTMLInputElement>,
) {
  const initialValue = defaultValue ?? null;
  const [ownValue, setOwnValue] = useState(initialValue);
  const pressOpens = useRef(false);
  /** Whether the text is a search, not the label of the choice. */
  const isSearching = useRef(false);
  const formInput = useRef<HTMLInputElement>(null);

  useFormReset(
    formInput,
    useCallback(() => setOwnValue(initialValue), [initialValue]),
  );

  const items = useMemo(
    () =>
      BaseCombobox.createItems(options, {
        getValue: (option) => option.value,
        getLabel: (option) => option.label,
      }),
    [options],
  );
  const { contains } = BaseCombobox.useFilter();

  return (
    <BaseCombobox.Root
      items={items}
      filter={({ label, detail = '' }, query) =>
        query
          .split(/\s+/)
          .every((word) => contains(label, word) || contains(detail, word))
      }
      autoHighlight
      value={value === undefined ? ownValue : value}
      onValueChange={(next, details) => {
        if (details.reason === 'escape-key') {
          keepOnEscape(details);
          return;
        }
        setOwnValue(next);
        onChange?.(next);
      }}
      onInputValueChange={(text, details) => {
        if (details.reason === 'escape-key') keepOnEscape(details);
        isSearching.current = details.reason === 'input-change' && text !== '';
      }}
      disabled={disabled}
      name={name}
      form={form}
      required={required}
      inputRef={formInput}
    >
      <BaseCombobox.InputGroup
        className={classNames(styles.box, className)}
        style={style}
        onMouseDown={({ currentTarget: box }) => {
          pressOpens.current = !box.hasAttribute('data-popup-open');
        }}
        onClick={({ currentTarget: box }) => {
          // Lets typing replace the last choice. Any earlier, and the browser
          // would still place the cursor.
          if (pressOpens.current) box.querySelector('input')!.select();
        }}
      >
        <BaseCombobox.Input
          ref={ref}
          className={styles.input}
          placeholder={placeholder}
          onMouseEnter={showFullText}
          onBlur={(event) => {
            // Firefox shows its message about a missing choice until the form
            // input loses focus. This input holds the focus for it, so pass
            // this on.
            formInput.current?.dispatchEvent(new Event('blur'));
            onBlur?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            submitOnlyWhenClosed(event);
            if (event.key === 'Tab' && isSearching.current) {
              chooseHighlighted(event.currentTarget);
            }
          }}
          {...props}
        />
        <BaseCombobox.Trigger
          className={styles.arrow}
          aria-label="Show options"
        >
          ▾
        </BaseCombobox.Trigger>
      </BaseCombobox.InputGroup>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner className={styles.positioner} sideOffset={4}>
          <BaseCombobox.Popup className={styles.popup}>
            <BaseCombobox.Empty className={styles.message}>
              {options.length === 0 ? 'No options' : 'No matches'}
            </BaseCombobox.Empty>
            <BaseCombobox.List>
              {(option: ComboboxOption<Value>) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={styles.option}
                >
                  <span className={styles.label}>{option.label}</span>
                  <BaseCombobox.ItemIndicator className={styles.check}>
                    ✓
                  </BaseCombobox.ItemIndicator>
                  {option.detail && (
                    // The space keeps the two texts apart in screen readers.
                    <>
                      {' '}
                      <span className={styles.detail}>{option.detail}</span>
                    </>
                  )}
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}

/**
 * Base UI clears the choice when Escape is pressed while the list is closed.
 * This keeps it, and lets a surrounding modal close instead.
 */
function keepOnEscape(details: BaseCombobox.Root.ChangeEventDetails) {
  details.cancel();
  details.allowPropagation();
}

/** Tab after a search takes the highlighted option along, as Enter does. */
function chooseHighlighted(input: HTMLInputElement) {
  const optionId = input.getAttribute('aria-activedescendant');
  if (optionId) document.getElementById(optionId)?.click();
}

/** Stops Enter from submitting a form with text that matches no option. */
function submitOnlyWhenClosed(event: KeyboardEvent<HTMLInputElement>) {
  if (
    event.key === 'Enter' &&
    event.currentTarget.getAttribute('aria-expanded') === 'true'
  ) {
    event.preventDefault();
  }
}

// forwardRef drops the type parameter, so this puts it back.
export const Combobox = forwardRef(ComboboxWithRef) as <
  Value extends string = string,
>(
  props: ComboboxProps<Value> & RefAttributes<HTMLInputElement>,
) => ReactElement;
