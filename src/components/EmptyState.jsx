export default function EmptyState({ icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
      {icon ? (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-ink">
          {icon}
        </div>
      ) : null}
      <h2 className="text-xl font-black text-ink">{title}</h2>
      {text ? <p className="mt-2 max-w-sm text-sm text-muted">{text}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
