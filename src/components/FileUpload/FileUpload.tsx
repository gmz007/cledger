import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type DragEvent,
  type ReactNode,
} from 'react';
import { Field } from '@base-ui/react/field';
import { classNames } from '../classNames.js';
import { ErrorText } from '../ErrorText/ErrorText.js';
import { useFormReset } from '../useFormReset.js';
import { FileRow } from './FileRow.js';
import { sortFiles } from './sortFiles.js';
import styles from './FileUpload.module.scss';

export interface UploadState {
  /** The percentage that is sent. Leave it out once the upload has ended. */
  progress?: number;
  /** Why the upload failed. */
  error?: ReactNode;
}

export interface FileUploadProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'children'
> {
  /** The chosen files. Leave it out to let the control keep them itself. */
  value?: File[];
  onChange?: (files: File[]) => void;
  /** The largest file to accept, in bytes. */
  maxSize?: number;
  /** How the upload of a file is going. The app does the uploading. */
  uploadState?: (file: File) => UploadState | undefined;
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  function FileUpload(
    {
      value,
      onChange,
      accept,
      maxSize,
      multiple = false,
      disabled,
      uploadState,
      className,
      style,
      ...props
    },
    ref,
  ) {
    const input = useRef<HTMLInputElement>(null);
    const textId = useId();
    const [ownFiles, setOwnFiles] = useState<File[]>([]);
    const files = value ?? ownFiles;
    const [isDragging, setIsDragging] = useState(false);
    const [problems, setProblems] = useState<string[]>([]);
    useImperativeHandle(ref, () => input.current!);

    // The browser's input only knows the files picked last. Give it all of them,
    // for the surrounding form and for screen readers.
    useEffect(() => {
      // jsdom has no DataTransfer.
      if (typeof DataTransfer === 'undefined') return;
      const transfer = new DataTransfer();
      for (const file of files) transfer.items.add(file);
      input.current!.files = transfer.files;
    });

    useFormReset(
      input,
      useCallback(() => {
        // The browser empties the input after this event. Rendering after that
        // fills it again if the app keeps the files.
        setTimeout(() => {
          setOwnFiles([]);
          setProblems([]);
        });
      }, []),
    );

    function changeFiles(next: File[]) {
      setOwnFiles(next);
      onChange?.(next);
    }

    function addFiles(added: File[]) {
      const { accepted, problems } = sortFiles(added, {
        accept,
        maxSize,
        multiple,
        current: files,
      });
      setProblems(problems);
      if (accepted.length > 0) {
        changeFiles(multiple ? [...files, ...accepted] : accepted);
      }
    }

    function removeFile(removed: File) {
      setProblems([]);
      changeFiles(files.filter((file) => file !== removed));
      // The button that was pressed goes away, and would take the focus with it.
      input.current!.focus();
    }

    function dragOver(event: DragEvent) {
      if (!event.dataTransfer.types.includes('Files')) return;
      // Without this, the browser would leave the page to open the file.
      event.preventDefault();
      // A surrounding fieldset can disable the input as well.
      const isDisabled = input.current!.matches(':disabled');
      event.dataTransfer.dropEffect = isDisabled ? 'none' : 'copy';
      setIsDragging(!isDisabled);
    }

    function drop(event: DragEvent) {
      if (!event.dataTransfer.types.includes('Files')) return;
      event.preventDefault();
      setIsDragging(false);
      if (input.current!.matches(':disabled')) return;
      addFiles([...event.dataTransfer.files]);
    }

    return (
      <div className={classNames(styles.root, className)} style={style}>
        <div
          className={classNames(styles.area, isDragging && styles.dragging)}
          onDragOver={dragOver}
          onDragLeave={() => setIsDragging(false)}
          onDrop={drop}
        >
          {/* Lies over the text, unseen, so that the whole area opens it. */}
          <Field.Control
            ref={input}
            type="file"
            className={styles.input}
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            // Hides the browser's own tooltip, which repeats the file names.
            title=""
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              addFiles([...(event.target.files ?? [])])
            }
            {...props}
            // Adds the text in the area to the name, for people who say what
            // they see to open it. The input's own ID stands for its label.
            render={(control) => (
              <input
                {...control}
                aria-labelledby={`${control['aria-labelledby'] ?? control.id} ${textId}`}
              />
            )}
          />
          <span id={textId} aria-hidden="true">
            <span className={styles.choose}>
              {multiple
                ? 'Choose files'
                : files.length > 0
                  ? 'Choose another file'
                  : 'Choose a file'}
            </span>
            {multiple ? ' or drop them here' : ' or drop it here'}
          </span>
        </div>
        <ErrorText>
          {problems.map((problem, index) => (
            <span key={index} className={styles.problem}>
              {problem}
            </span>
          ))}
        </ErrorText>
        {files.length > 0 && (
          <ul className={styles.files}>
            {files.map((file, index) => (
              <FileRow
                key={index}
                file={file}
                {...uploadState?.(file)}
                disabled={disabled}
                onRemove={() => removeFile(file)}
              />
            ))}
          </ul>
        )}
      </div>
    );
  },
);
