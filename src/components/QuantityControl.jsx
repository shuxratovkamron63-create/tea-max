import { MinusIcon, PlusIcon } from './Icons'

export default function QuantityControl({
  value,
  onChange,
  size = 'md',
  min = 1,
  max = 99,
}) {
  const isSmall = size === 'sm'
  const buttonClass = `${isSmall ? 'h-7 w-7' : 'h-9 w-9'} flex items-center justify-center rounded-full text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-30`

  return (
    <div
      className={`inline-flex items-center rounded-full border border-line bg-white ${isSmall ? 'p-0.5' : 'p-1'}`}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Уменьшить количество"
        className={buttonClass}
      >
        <MinusIcon className={isSmall ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </button>
      <span
        className={`min-w-8 text-center font-semibold ${isSmall ? 'text-xs' : 'text-sm'}`}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Увеличить количество"
        className={buttonClass}
      >
        <PlusIcon className={isSmall ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </button>
    </div>
  )
}
