import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ForwardedRef,
} from 'react';
import { Field } from '@base-ui/react/field';
import { classNames } from '../classNames.js';
import styles from './Textarea.module.scss';

export type TextareaProps = ComponentPropsWithoutRef<'textarea'>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ rows = 3, className, ...props }, ref) {
    return (
      <Field.Control
        render={<textarea rows={rows} />}
        className={classNames(styles.textarea, className)}
        // Base UI types every control as an input, but passes these on as they are.
        ref={ref as ForwardedRef<HTMLElement>}
        {...(props as ComponentPropsWithoutRef<'input'>)}
      />
    );
  },
);
