import * as React from "react";
import { cx, text, focusRingWithin, motion, own, titleLines, listPlain, barFill, barTrack, type PartProps } from "../recipes";
import { useStrings } from "../provider";
import { Button } from "./Button";
import { Icon } from "./Icon";

/** A file in the list of a FileUpload. */
export interface UploadedFile {
  /** Stable id, given to `onRemove`. */
  id: string;
  /** File name with its ending. */
  name: string;
  /** One quiet line: the size, or who added it. */
  description?: string;
  /** 0 to 100 while it is on its way. Leave it out when it has arrived. */
  progress?: number;
  /** Why it did not arrive. */
  error?: string;
}
export interface FileUploadProps extends PartProps {
  /** What to add: "Add documents". */
  label: string;
  /** What is accepted: "PDF or Word, up to 20 MB". */
  description?: string;
  /** File types, as in an HTML file input: ".pdf,.docx". The file window offers only these; a dropped file can be of any type, so the app checks it and answers with `error`. */
  accept?: string;
  /** Allows several files at once. */
  multiple?: boolean;
  /** Called with the files a person chose or dropped. The app sends them and keeps `files`. */
  onFilesAdd: (files: File[]) => void;
  /** The files that are there or on their way. */
  files?: UploadedFile[];
  /** Shows a remove button on each file; called with its id. */
  onRemove?: (id: string) => void;
}

/** Adds files by choosing or dropping them, and shows how far each has come. */
export function FileUpload({ label, description, accept, multiple, onFilesAdd, files = [], onRemove, ...rest }: FileUploadProps) {
  const t = useStrings();
  const [over, setOver] = React.useState(false);
  const take = (list: FileList | null) => { if (list?.length) onFilesAdd(multiple ? [...list] : [list[0]]); };
  return (
    <div className="adv:flex adv:w-full adv:min-w-0 adv:flex-col adv:gap-3 adv:text-ink" {...own(rest)}>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
        className={cx(focusRingWithin, motion, "adv:relative adv:flex adv:cursor-pointer adv:flex-col adv:items-center adv:gap-1 adv:rounded-(--adv-shape-surface) adv:border adv:border-dashed adv:border-control-border adv:px-4 adv:py-6 adv:text-center adv:hover:border-ink", over ? "adv:bg-marked" : "adv:bg-field")}>
        <input type="file" accept={accept} multiple={multiple} className="adv:absolute adv:inset-0 adv:size-full adv:cursor-pointer adv:opacity-0" onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
        <Icon name="upload" size={24} />
        <span className={text.action}>{label}</span>
        {description && <span className={text.help}>{description}</span>}
      </label>
      {files.length > 0 && (
        <ul className={listPlain}>
          {files.map((f) => (
            <li key={f.id} className="adv:flex adv:items-center adv:gap-3 adv:border-0 adv:border-b adv:border-hairline adv:py-(--adv-row-space) adv:last:border-b-0">
              <Icon name={f.error ? "error" : "description"} />
              <span className={titleLines}>
                <span className="adv:truncate adv:type-body-sm adv:font-medium">{f.name}</span>
                {f.error ? <span role="alert" className={text.error}>{f.error}</span>
                  : f.progress !== undefined ? <span role="progressbar" aria-label={f.name} aria-valuenow={f.progress} className={cx(barTrack, "adv:mt-1.5 adv:block adv:h-1")}><span className={barFill} style={{ width: `${f.progress}%` }} /></span>
                  : f.description && <span className={text.help}>{f.description}</span>}
              </span>
              {onRemove && <Button variant="ghost" size="sm" icon="close" aria-label={t.remove(f.name)} onClick={() => onRemove(f.id)} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
