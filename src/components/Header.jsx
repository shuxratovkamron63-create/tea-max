import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/useCart'
import { CartIcon, ClipboardIcon, SparkleIcon } from './Icons'

const navLinkClass = ({ isActive }) =>
  `rounded-full px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-ink text-white' : 'text-ink-soft hover:bg-black/5'
  }`

export default function Header() {
  const { totalCount } = useCart()

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-brand text-ink">
        <div className="container-page flex h-9 items-center justify-center gap-2 text-center text-[11px] font-semibold sm:text-xs">
          <SparkleIcon className="hidden h-3.5 w-3.5 sm:block" />
          Бесплатная доставка по Ташкенту при заказе от 300 000 сум
        </div>
      </div>

      <div className="border-b border-black/5 bg-cream/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-lg font-black text-ink shadow-sm">
              L
            </span>
            <span className="leading-none">
              <span className="block text-lg font-black tracking-tight text-ink">
                Lala Store
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                детская одежда
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Главная
            </NavLink>
            <Link
              to="/#catalog"
              className="rounded-full px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-black/5"
            >
              Каталог
            </Link>
            <Link
              to="/#delivery"
              className="rounded-full px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-black/5"
            >
              Доставка
            </Link>
            <Link
              to="/#contacts"
              className="rounded-full px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-black/5"
            >
              Контакты
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/admin/orders" className="btn-ghost hidden lg:inline-flex">
              <ClipboardIcon className="h-4 w-4" />
              Админ
            </Link>
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 rounded-full bg-ink px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-soft sm:px-4"
            >
              <CartIcon className="h-5 w-5" />
              <span className="hidden sm:inline">Корзина</span>
              {totalCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-black text-ink">
                  {totalCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        <nav className="container-page flex gap-1 overflow-x-auto pb-2 md:hidden">
          <NavLink to="/" end className={navLinkClass}>
            Главная
          </NavLink>
          <Link to="/#catalog" className="chip">
            Каталог
          </Link>
          <Link to="/#delivery" className="chip">
            Доставка
          </Link>
          <Link to="/admin/orders" className="chip">
            Админ
          </Link>
        </nav>
      </div>
    </header>
  )
}
