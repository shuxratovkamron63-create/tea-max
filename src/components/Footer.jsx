import { Link } from 'react-router-dom'
import { MailIcon, MapPinIcon, PhoneIcon } from './Icons'

export default function Footer() {
  return (
    <footer id="contacts" className="mt-20 bg-ink text-white/70">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-lg font-black text-ink">
              L
            </span>
            <span className="leading-none">
              <span className="block text-lg font-black text-white">
                Lala Store
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                детская одежда
              </span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Одежда для детей от 1 до 12 лет из мягких натуральных тканей. Шьём с
            любовью в Узбекистане.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Покупателям
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/#catalog" className="transition hover:text-brand">
                Каталог
              </Link>
            </li>
            <li>
              <Link to="/cart" className="transition hover:text-brand">
                Корзина
              </Link>
            </li>
            <li>
              <Link to="/order" className="transition hover:text-brand">
                Товары в заказе
              </Link>
            </li>
            <li>
              <Link to="/#delivery" className="transition hover:text-brand">
                Доставка и оплата
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Компания
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <a href="#about" className="transition hover:text-brand">
                О нас
              </a>
            </li>
            <li>
              <Link to="/#delivery" className="transition hover:text-brand">
                Обмен и возврат
              </Link>
            </li>
            <li>
              <Link to="/#contacts" className="transition hover:text-brand">
                Контакты
              </Link>
            </li>
            <li>
              <Link
                to="/admin/orders"
                className="transition hover:text-brand"
              >
                Панель администратора
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Контакты
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href="tel:+998901234567"
                className="flex items-center gap-2.5 transition hover:text-brand"
              >
                <PhoneIcon className="h-4 w-4 shrink-0" />
                +998 90 123 45 67
              </a>
            </li>
            <li>
              <a
                href="mailto:hello@lalastore.uz"
                className="flex items-center gap-2.5 transition hover:text-brand"
              >
                <MailIcon className="h-4 w-4 shrink-0" />
                hello@lalastore.uz
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Ташкент, ул. Амира Темура, 42</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Lala Store. Все права защищены.</p>
          <p className="text-white/40">
            Учебный проект команды nF-3063 · React + Tailwind
          </p>
        </div>
      </div>
    </footer>
  )
}
