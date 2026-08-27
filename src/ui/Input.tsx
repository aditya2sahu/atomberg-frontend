import type { InputHTMLAttributes } from "react";
import { controlClass } from "./styles";
import { Icon } from "./Icon";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  /** Material Symbols glyph rendered inside the field. */
  icon?: string;
}

export function Input({ error, icon, className = "", ...rest }: InputProps) {
  const input = (
    <input
      aria-invalid={!!error}
      className={`${controlClass(error)} ${icon ? "pl-8" : ""} ${className}`}
      {...rest}
    />
  );

  if (!icon) return input;

  return (
    <div className="relative">
      <Icon
        name={icon}
        className="absolute left-2 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]"
      />
      {input}
    </div>
  );
}
