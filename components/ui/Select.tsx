"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from "react";
import type {
  ChangeEvent,
  KeyboardEvent,
  ReactNode,
  SelectHTMLAttributes
} from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type OptionProps = {
  children?: ReactNode;
  disabled?: boolean;
  label?: string;
  value?: string | number;
};

type SelectOption = {
  disabled: boolean;
  label: ReactNode;
  labelText: string;
  value: string;
};

function toSelectValue(value: unknown) {
  if (Array.isArray(value)) {
    return value[0] === undefined ? "" : String(value[0]);
  }

  return value === undefined || value === null ? "" : String(value);
}

function getLabelText(label: ReactNode, fallback: string) {
  if (typeof label === "string" || typeof label === "number") {
    return String(label);
  }

  return fallback;
}

export function Select({
  className,
  children,
  defaultValue,
  disabled,
  id,
  name,
  onChange,
  value
}: SelectHTMLAttributes<HTMLSelectElement>) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const listboxId = `${controlId}-listbox`;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const options = useMemo(
    () =>
      Children.toArray(children).flatMap((child): SelectOption[] => {
        if (!isValidElement<OptionProps>(child)) {
          return [];
        }

        const optionValue = toSelectValue(
          child.props.value ?? child.props.children
        );
        const label = child.props.children ?? child.props.label ?? optionValue;

        return [
          {
            disabled: Boolean(child.props.disabled),
            label,
            labelText: child.props.label ?? getLabelText(label, optionValue),
            value: optionValue
          }
        ];
      }),
    [children]
  );
  const [uncontrolledValue, setUncontrolledValue] = useState(
    toSelectValue(defaultValue ?? options[0]?.value ?? "")
  );
  const selectedValue =
    value === undefined ? uncontrolledValue : toSelectValue(value);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === selectedValue)
  );
  const selectedOption = options[selectedIndex] ?? options[0];
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  useEffect(() => {
    if (!open) {
      return;
    }

    function closeOnOutsideClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);

  function selectOption(option: SelectOption) {
    if (option.disabled) {
      return;
    }

    setUncontrolledValue(option.value);
    setOpen(false);
    onChange?.({
      currentTarget: { value: option.value },
      target: { value: option.value }
    } as ChangeEvent<HTMLSelectElement>);
  }

  function moveActive(direction: 1 | -1) {
    if (options.length === 0) {
      return;
    }

    let nextIndex = activeIndex;

    for (let step = 0; step < options.length; step += 1) {
      nextIndex = (nextIndex + direction + options.length) % options.length;

      if (!options[nextIndex].disabled) {
        setActiveIndex(nextIndex);
        break;
      }
    }
  }

  function toggleOpen() {
    if (open) {
      setOpen(false);
      return;
    }

    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!open) {
        setActiveIndex(selectedIndex);
        setOpen(true);
        return;
      }

      setOpen(true);
      moveActive(event.key === "ArrowDown" ? 1 : -1);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (open && options[activeIndex]) {
        selectOption(options[activeIndex]);
        return;
      }

      setOpen(true);
      return;
    }

    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className={cn("relative", className)} ref={rootRef}>
      {name ? (
        <input disabled={disabled} name={name} type="hidden" value={selectedValue} />
      ) : null}
      <button
        aria-activedescendant={
          open && options[activeIndex] ? `${listboxId}-${activeIndex}` : undefined
        }
        aria-controls={listboxId}
        aria-expanded={open}
        aria-label={selectedOption?.labelText}
        className={cn(
          "group flex h-11 w-full items-center justify-between gap-3 rounded-[16px] border border-white/10 bg-white/[0.045] px-3.5 text-left text-sm text-white outline-none transition hover:border-white/20 hover:bg-white/[0.065] focus-visible:border-brand-accent/70 focus-visible:ring-2 focus-visible:ring-brand-accent/20",
          open && "border-brand-accent/70 bg-white/[0.065] ring-2 ring-brand-accent/20",
          disabled && "cursor-not-allowed opacity-60"
        )}
        disabled={disabled}
        id={controlId}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        role="combobox"
        type="button"
      >
        <span className="min-w-0 truncate">
          {selectedOption?.label ?? "Select"}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-white/[0.65] transition",
            open && "rotate-180 text-white"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 max-h-64 overflow-y-auto rounded-[18px] border border-white/10 bg-[#111217]/95 p-1.5 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          id={listboxId}
          role="listbox"
        >
          {options.map((option, index) => {
            const selected = option.value === selectedValue;
            const active = index === activeIndex;

            return (
              <button
                aria-disabled={option.disabled || undefined}
                aria-selected={selected}
                className={cn(
                  "flex min-h-10 w-full items-center justify-between gap-3 rounded-[14px] px-3 text-left text-sm transition",
                  selected
                    ? "bg-brand-accent/[0.18] text-white"
                    : "text-white/[0.76] hover:bg-white/[0.07] hover:text-white",
                  active && "bg-white/[0.08] text-white",
                  option.disabled && "cursor-not-allowed opacity-[0.45]"
                )}
                disabled={option.disabled}
                id={`${listboxId}-${index}`}
                key={`${option.value}-${index}`}
                onClick={() => selectOption(option)}
                onMouseEnter={() => setActiveIndex(index)}
                role="option"
                type="button"
              >
                <span className="min-w-0 truncate">{option.label}</span>
                {selected ? (
                  <Check className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
