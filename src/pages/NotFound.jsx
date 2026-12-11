import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '../components/Icons'

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <p className="text-7xl font-black text-brand">404</p>
      <h1 className="mt-4 text-2xl font-black text-ink">Страница не найдена</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        Возможно, ссылка устарела или товар больше не доступен.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <ArrowLeftIcon className="h-4 w-4" />
        На главную
      </Link>
    </div>
  )
}
