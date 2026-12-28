import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import styles from './Checkbox.module.scss';

interface CheckboxProps extends ComponentPropsWithoutRef<'input'> {
  /** Shows that only some of the things it stands for are selected. */
  mixed?: boolean;
}

/** Used by Table to select rows. Not exported from the package yet. */
export function Checkbox({ mixed = false, ...props }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);

  // HTML has no attribute for this state.
  useEffect(() => {
    ref.current!.indeterminate = mixed;
  }, [mixed]);

  return (
    <input ref={ref} type="checkbox" className={styles.checkbox} {...props} />
  );
}
