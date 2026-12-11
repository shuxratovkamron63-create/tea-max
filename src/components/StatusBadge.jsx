const STYLES = {
  Новый: 'bg-sky-50 text-sky-700 ring-sky-200',
  Оплачен: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Отправлен: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Доставлен: 'bg-green-100 text-green-800 ring-green-300',
  Отменён: 'bg-rose-50 text-rose-700 ring-rose-200',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STYLES[status] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}
