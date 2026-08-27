import { useRef, useState } from "react";
import { parseCsv, type CsvFile } from "../../lib/csv";
import { Alert, Button, Field, Icon, Modal, ProgressBar, Select, notify } from "../../ui";
import { BULK_RESOURCES, useBulkImport } from "./api";

interface Props {
  open: boolean;
  defaultResource?: string;
  onClose: () => void;
  onImported: () => void;
}

const RESOURCE_OPTIONS = BULK_RESOURCES.map(({ value, label }) => ({ value, label }));

export function ImportCsvModal({
  open,
  defaultResource = "orders",
  onClose,
  onImported,
}: Props) {
  const [resource, setResource] = useState(defaultResource);
  const [file, setFile] = useState<File | null>(null);
  const [csv, setCsv] = useState<CsvFile | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { upload, uploading, progress, error, rowErrors, reset } = useBulkImport();

  const expected = BULK_RESOURCES.find((r) => r.value === resource);

  const clear = () => {
    setFile(null);
    setCsv(null);
    setParseError(null);
    reset();
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFile = async (picked: File | null) => {
    clear();
    if (!picked) return;
    setFile(picked);

    try {
      const parsed = parseCsv(await picked.text());
      if (!parsed.rows.length) {
        setParseError("That file has a header but no data rows.");
        return;
      }
      setCsv(parsed);
    } catch {
      setParseError("Could not read that file. Is it a CSV?");
    }
  };

  const handleUpload = async () => {
    if (!csv) return;
    try {
      const created = await upload(resource, csv.rows);
      notify.success(`Imported ${created.toLocaleString()} rows into ${resource}`);
      onImported();
      clear();
      onClose();
    } catch {
      // useBulkImport already captured it; the panel below renders the detail.
      void 0;
    }
  };

  const percent = progress.total ? (100 * Math.min(progress.sent, progress.total)) / progress.total : 0;

  return (
    <Modal
      open={open}
      title="Import CSV"
      onClose={() => {
        clear();
        onClose();
      }}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button icon="upload" onClick={handleUpload} loading={uploading} disabled={!csv}>
            {csv ? `Import ${csv.rows.length.toLocaleString()} rows` : "Import"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Resource" htmlFor="import-resource">
          <Select
            id="import-resource"
            value={resource}
            options={RESOURCE_OPTIONS}
            disabled={uploading}
            onChange={(e) => {
              setResource(e.target.value);
              clear();
            }}
          />
        </Field>

        <Field label="CSV file" htmlFor="import-file">
          <input
            id="import-file"
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            disabled={uploading}
            onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
            className="block w-full text-body-md text-on-surface-variant
                       file:mr-3 file:h-10 file:px-4 file:rounded file:border-0
                       file:bg-primary file:text-on-primary file:font-label-sm
                       file:text-label-sm hover:file:bg-primary/90 file:cursor-pointer"
          />
        </Field>

        {expected && (
          <p className="font-label-sm text-label-sm text-on-surface-variant">
            Expects the columns from <code className="font-data-mono">{expected.file}</code>.
          </p>
        )}

        {parseError && <Alert message={parseError} />}

        {csv && !uploading && (
          <div className="rounded border border-outline-variant bg-surface p-3 flex flex-col gap-2">
            <p className="flex items-center gap-2 font-label-sm text-label-sm">
              <Icon name="table_view" className="text-[18px]" />
              {file?.name} — {csv.rows.length.toLocaleString()} rows,{" "}
              {csv.headers.length} columns
            </p>
            <p className="font-data-mono text-data-mono text-on-surface-variant break-words">
              {csv.headers.join(", ")}
            </p>
          </div>
        )}

        {uploading && (
          <div className="flex flex-col gap-2">
            <div className="flex justify-between font-label-sm text-label-sm">
              <span>Uploading...</span>
              <span className="font-data-mono">
                {Math.min(progress.sent, progress.total).toLocaleString()} /{" "}
                {progress.total.toLocaleString()}
              </span>
            </div>
            <ProgressBar percent={percent} label="Import progress" />
          </div>
        )}

        {error && <Alert message={error.message} />}

        {rowErrors.length > 0 && (
          <div className="rounded border border-error bg-error-container p-3">
            <p className="font-label-sm text-label-sm text-on-error-container mb-2">
              {rowErrors.length} row{rowErrors.length === 1 ? "" : "s"} rejected — the whole
              batch was rolled back, so nothing was imported.
            </p>
            <ul className="flex flex-col gap-1 max-h-40 overflow-y-auto">
              {rowErrors.slice(0, 20).map((row) => (
                <li
                  key={row.line}
                  className="font-data-mono text-data-mono text-on-error-container"
                >
                  Line {row.line}: {row.message}
                </li>
              ))}
            </ul>
            {rowErrors.length > 20 && (
              <p className="font-label-sm text-label-sm text-on-error-container mt-2">
                ...and {rowErrors.length - 20} more.
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
