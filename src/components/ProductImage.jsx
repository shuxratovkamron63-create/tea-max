import { useId } from 'react'

const TEE_PATH =
  'M70 48 88 40q12 18 24 0l18 8 16 16-13 15-10-8v85q-22 8-44 0v-85l-10 8-13-15 16-16Z'
const DRESS_PATH =
  'M78 46l14-6q8 16 16 0l14 6 8 24-12 5 28 85q-46 12-92 0l28-85-12-5 8-24Z'

export default function ProductImage({
  product,
  className = '',
  showCategory = true,
}) {
  const rawId = useId()
  const patternId = `dots-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const color = product?.color || '#f6d45f'
  const category = product?.category || ''
  const isDress = category === 'Платья' || category === 'Комбинезоны'

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: color }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 15%, rgba(255,255,255,.85), rgba(255,255,255,0) 52%), linear-gradient(150deg, rgba(255,255,255,.25), rgba(0,0,0,.06))',
        }}
      />
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={patternId}
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1.6" fill="rgba(255,255,255,.7)" />
          </pattern>
        </defs>
        <rect width="200" height="200" fill={`url(#${patternId})`} opacity="0.5" />
        <path
          d={isDress ? DRESS_PATH : TEE_PATH}
          fill="rgba(255,255,255,.66)"
          stroke="rgba(33,31,26,.12)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M88 40q12 18 24 0"
          fill="none"
          stroke="rgba(33,31,26,.18)"
          strokeWidth="2.5"
        />
      </svg>
      {showCategory && category ? (
        <span className="absolute bottom-3 left-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-ink backdrop-blur">
          {category}
        </span>
      ) : null}
    </div>
  )
}
