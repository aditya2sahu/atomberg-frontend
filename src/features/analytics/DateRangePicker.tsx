import { daysBefore, toISODate, FACTORY_NOW } from "../../clock";
import { Field, Input } from "../../ui";
import type { DateRange } from "./types";

const TODAY = toISODate(FACTORY_NOW);


const PRESETS = [
  { label: "Today", range: { from: TODAY, to: TODAY } },
  { label: "7D", range: { from: daysBefore(7), to: TODAY } },
  { label: "30D", range: { from: daysBefore(30), to: TODAY } },
];

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export function DateRangePicker({ value, onChange }: Props) {
  const activePreset = PRESETS.find(
    (preset) => preset.range.from === value.from && preset.range.to === value.to,
  );

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div
        className="flex items-center gap-1 bg-surface-container-lowest border border-outline-variant
                   rounded-lg p-1"
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onChange(preset.range)}
            aria-pressed={activePreset?.label === preset.label}
            /* Touch-sized: this is used on a tablet, often standing up in a meeting. */
            className={`h-10 px-4 rounded-lg font-label-sm text-label-sm transition-colors ${
              activePreset?.label === preset.label
                ? "bg-primary-container text-on-primary-container font-bold"
                : "text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <Field label="From" htmlFor="range-from">
        <Input
          id="range-from"
          type="date"
          max={value.to}
          value={value.from}
          onChange={(e) => onChange({ ...value, from: e.target.value })}
        />
      </Field>

      <Field label="To" htmlFor="range-to">
        <Input
          id="range-to"
          type="date"
          min={value.from}
          max={TODAY}
          value={value.to}
          onChange={(e) => onChange({ ...value, to: e.target.value })}
        />
      </Field>
    </div>
  );
}
