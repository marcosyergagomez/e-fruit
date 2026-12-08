/**
 * − / qty / + stepper for UNIT and WEIGHT. Callers: AddToCartButton, CatalogProductCard.
 * User: "Aplica correcciones TODO esto" — QtyStepper respecting min/step/max.
 */
'use client';

import { useLocale } from '@/components/locale-provider';
import type { Dictionary, Locale } from '@/lib/i18n';

type Props = {
  value: number;
  min: number;
  step: number;
  max?: number | null;
  disabled?: boolean;
  onChange: (next: number) => void;
  'aria-label'?: string;
};

function decimalsForStep(step: number): number {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

function roundToStep(value: number, step: number): number {
  const decimals = decimalsForStep(step);
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function formatQty(value: number, step: number): string {
  return new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: Math.max(decimalsForStep(step), 0),
  }).format(value);
}

export function QtyStepper({
  value,
  min,
  step,
  max,
  disabled,
  onChange,
  'aria-label': ariaLabelProp,
}: Props) {
  const { t } = useLocale();
  const ariaLabel = ariaLabelProp ?? t.quantity;
  const maxVal = max ?? Number.POSITIVE_INFINITY;
  const canDec = !disabled && value > min;
  const canInc = !disabled && value < maxVal;

  function dec() {
    if (!canDec) return;
    onChange(Math.max(min, roundToStep(value - step, step)));
  }

  function inc() {
    if (!canInc) return;
    onChange(Math.min(maxVal, roundToStep(value + step, step)));
  }

  return (
    <div
      className="inline-flex items-stretch overflow-hidden border border-[color:var(--muted)]/30"
      role="group"
      aria-label={ariaLabel}
    >
      <button
        type="button"
        onClick={dec}
        disabled={!canDec}
        aria-label={t.decreaseQty}
        className="px-3 py-2 text-sm disabled:opacity-40"
      >
        −
      </button>
      <span
        className="min-w-[3rem] border-x border-[color:var(--muted)]/30 px-2 py-2 text-center text-sm tabular-nums"
        aria-live="polite"
      >
        {formatQty(value, step)}
      </span>
      <button
        type="button"
        onClick={inc}
        disabled={!canInc}
        aria-label={t.increaseQty}
        className="px-3 py-2 text-sm disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

/** Human qty helper: "Desde X · de X en X" (no technical "paso"); copy comes from the dictionary. */
export function formatQtyHelper(
  minQty: number,
  stepQty: number,
  unitLabel: string,
  build: Dictionary['qtyHelper'],
  locale: Locale = 'es',
): string {
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'es-ES', {
      maximumFractionDigits: Math.max(decimalsForStep(stepQty), 0),
    }).format(n);
  return build(fmt(minQty), fmt(stepQty), unitLabel);
}
