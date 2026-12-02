import React from 'react';

interface OutlinedInputProps {
  label: string;
  value: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  maxLength?: number;
  prefix?: string;
  suffix?: React.ReactNode;
  hint?: string;
  hintVariant?: 'muted' | 'orange' | 'teal' | 'error';
  onFocus?: () => void;
  onBlur?: () => void;
  className?: string;
  inputClassName?: string;
}

/**
 * Clean wondr mobile-inspired outlined input with crisp rounded corners and floating label
 */
export const OutlinedInput: React.FC<OutlinedInputProps> = ({
  label,
  value,
  onChange,
  placeholder,
  disabled = false,
  readOnly = false,
  type = 'text',
  inputMode,
  maxLength,
  prefix,
  suffix,
  hint,
  hintVariant = 'muted',
  onFocus,
  onBlur,
  className = '',
  inputClassName = '',
}) => {
  const isLocked = disabled || readOnly;
  const isError = hintVariant === 'error';

  const borderColor = isError
    ? 'border-rose-500 bg-white focus-within:border-rose-600 focus-within:ring-2 focus-within:ring-rose-100'
    : isLocked
      ? 'border-[#E2E8EE] bg-[#F7F8FA]'
      : 'border-[#D4DCE2] bg-white hover:border-[#3FD8D4] focus-within:border-[#3FD8D4] focus-within:ring-3 focus-within:ring-[#3FD8D4]/25';

  const labelColor = isError
    ? 'text-rose-600'
    : isLocked
      ? 'text-[#757575]'
      : 'text-[#005E6A]';

  const hintColorMap = {
    muted: 'text-[#757575]',
    orange: 'text-[#FF8500] font-medium',
    teal: 'text-[#005E6A] font-medium',
    error: 'text-rose-600 font-semibold',
  };

  return (
    <div className={className}>
      <div className={`relative flex min-h-[54px] items-center rounded-xl border-[1.5px] transition ${borderColor}`}>
        <label
          className={`pointer-events-none absolute -top-2.5 left-3.5 px-1.5 text-xs font-semibold leading-none ${labelColor} ${
            isLocked ? 'bg-gradient-to-b from-white via-[#F7F8FA] to-[#F7F8FA]' : 'bg-white'
          }`}
        >
          {label}
        </label>

        {prefix && (
          <span className="pl-4 pr-1 font-mono text-sm font-bold text-[#005E6A] select-none">
            {prefix}
          </span>
        )}

        <input
          type={type}
          inputMode={inputMode}
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          placeholder={placeholder}
          onFocus={onFocus}
          onBlur={onBlur}
          onChange={(e) => onChange?.(e.target.value)}
          className={`w-full bg-transparent py-3.5 text-[16px] sm:text-[15px] font-medium outline-none placeholder:text-[#9BA6B0] ${
            prefix ? 'pl-1' : 'pl-4'
          } ${suffix ? 'pr-11' : 'pr-4'} ${
            isLocked ? 'cursor-not-allowed text-[#757575]' : 'text-[#1C1C1E]'
          } ${inputClassName}`}
        />

        {suffix && <div className="absolute right-3.5 flex items-center">{suffix}</div>}
      </div>

      {hint && <p className={`mt-1.5 px-1 text-xs leading-snug ${hintColorMap[hintVariant]}`}>{hint}</p>}
    </div>
  );
};

interface OutlinedSelectProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
  hint?: string;
  hintVariant?: 'muted' | 'orange' | 'teal';
  className?: string;
}

export const OutlinedSelect: React.FC<OutlinedSelectProps> = ({
  label,
  value,
  onChange,
  options,
  disabled = false,
  hint,
  hintVariant = 'muted',
  className = '',
}) => {
  const borderColor = disabled
    ? 'border-[#E2E8EE] bg-[#F7F8FA]'
    : 'border-[#D4DCE2] bg-white hover:border-[#3FD8D4] focus-within:border-[#3FD8D4] focus-within:ring-3 focus-within:ring-[#3FD8D4]/25';

  const labelColor = disabled ? 'text-[#757575]' : 'text-[#005E6A]';

  const hintColorMap = {
    muted: 'text-[#757575]',
    orange: 'text-[#FF8500] font-medium',
    teal: 'text-[#005E6A] font-medium',
  };

  return (
    <div className={className}>
      <div className={`relative flex min-h-[54px] items-center rounded-xl border-[1.5px] transition ${borderColor}`}>
        <label
          className={`pointer-events-none absolute -top-2.5 left-3.5 px-1.5 text-xs font-semibold leading-none ${labelColor} ${
            disabled ? 'bg-gradient-to-b from-white via-[#F7F8FA] to-[#F7F8FA]' : 'bg-white'
          }`}
        >
          {label}
        </label>
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full bg-transparent py-3.5 pl-4 pr-4 text-[16px] sm:text-[15px] font-medium outline-none ${
            disabled ? 'cursor-not-allowed text-[#757575]' : 'cursor-pointer text-[#1C1C1E]'
          }`}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      {hint && <p className={`mt-1.5 px-1 text-xs leading-snug ${hintColorMap[hintVariant]}`}>{hint}</p>}
    </div>
  );
};
