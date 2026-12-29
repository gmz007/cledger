import { Button } from '../Button/Button.js';
import { ErrorText } from '../ErrorText/ErrorText.js';
import { showFullText } from '../showFullText.js';
import type { UploadState } from './FileUpload.js';
import { formatSize } from './formatSize.js';
import styles from './FileUpload.module.scss';

interface FileRowProps extends UploadState {
  file: File;
  disabled: boolean | undefined;
  onRemove: () => void;
}

export function FileRow({
  file,
  progress,
  error,
  disabled,
  onRemove,
}: FileRowProps) {
  const percent =
    progress === undefined
      ? undefined
      : Math.round(Math.min(Math.max(progress, 0), 100));

  return (
    <li className={styles.file}>
      <div className={styles.summary}>
        <span className={styles.name} onMouseEnter={showFullText}>
          {file.name}
        </span>
        <span className={styles.size}>
          {percent === undefined ? formatSize(file.size) : `${percent}%`}
        </span>
        <Button
          variant="text"
          aria-label={`Remove ${file.name}`}
          disabled={disabled}
          onClick={onRemove}
        >
          Remove
        </Button>
      </div>
      <ErrorText>
        {error && <span className={styles.fileError}>{error}</span>}
      </ErrorText>
      {percent !== undefined && (
        <div
          className={styles.progress}
          role="progressbar"
          aria-label={`Uploading ${file.name}`}
          aria-valuenow={percent}
          style={{ width: `${percent}%` }}
        />
      )}
    </li>
  );
}
