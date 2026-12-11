import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import {
  ArrowRightIcon,
  CartIcon,
  ShieldIcon,
  TrashIcon,
} from '../components/Icons'
import ProductCard from '../components/ProductCard'
import ProductImage from '../components/ProductImage'
import QuantityControl from '../components/QuantityControl'
import { useCart } from '../context/useCart'
import { formatPrice, plural } from '../lib/format'

export default function Cart() {
  const {
    items,
    selectedCount,
    selectedTotal,
    allSelected,
    someSelected,
    toggleAll,
    toggleSelected,
    setQty,
    removeItem,
    removeSelected,
    recentlyViewed,
  } = useCart()
  const navigate = useNavigate()
  const selectAllRef = useRef(null)

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected && !allSelected
    }
  }, [someSelected, allSelected])

  return (
    <div className="container-page py-8 sm:py-12">
      <nav className="flex items-center gap-1.5 text-xs text-muted">
        <Link to="/" className="transition hover:text-ink">
          Главная
        </Link>
        <span>/</span>
        <span className="font-semibold text-ink">Корзина</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">
            Корзина
          </h1>
          <p className="mt-1 text-sm text-muted">
            {items.length > 0
              ? `${items.length} ${plural(items.length, ['товар', 'товара', 'товаров'])} в корзине`
              : 'Пока здесь пусто'}
          </p>
        </div>
        <Link to="/#catalog" className="link-muted">
          Продолжить покупки
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<CartIcon className="h-7 w-7" />}
            title="Корзина пуста"
            text="Добавьте понравившиеся вещи из каталога — они появятся здесь, и можно будет оформить заказ."
            action={
              <Link to="/#catalog" className="btn-primary">
                Перейти в каталог
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-4">
            <div className="card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-ink">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={allSelected}
                  onChange={(event) => toggleAll(event.target.checked)}
                  className="h-5 w-5 cursor-pointer rounded accent-[#f6d45f]"
                />
                Выбрать все
              </label>
              {someSelected ? (
                <button
                  type="button"
                  onClick={removeSelected}
                  className="text-xs font-semibold text-rose-600 transition hover:underline"
                >
                  Удалить выбранные ({selectedCount})
                </button>
              ) : null}
            </div>

            <div className="card divide-y divide-black/5 overflow-hidden">
              {items.map((item) => (
                <div
                  key={item.key}
                  className={`flex gap-3 p-3 transition sm:gap-4 sm:p-4 ${
                    item.selected ? '' : 'opacity-60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.selected}
                    onChange={() => toggleSelected(item.key)}
                    aria-label={`Выбрать ${item.title}`}
                    className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#f6d45f]"
                  />
                  <ProductImage
                    product={{ ...item, id: item.productId }}
                    showCategory={false}
                    className="h-24 w-20 shrink-0 rounded-2xl sm:h-28 sm:w-24"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-ink sm:text-base">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-muted">
                          {item.category} · Размер {item.size}
                          {item.colorName ? ` · ${item.colorName}` : ''}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {formatPrice(item.price)} / шт.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Удалить ${item.title}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                      <QuantityControl
                        value={item.qty}
                        onChange={(value) => setQty(item.key, value)}
                        size="sm"
                      />
                      <p className="text-sm font-black text-ink sm:text-base">
                        {formatPrice(item.price * item.qty)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="card p-5 lg:sticky lg:top-32">
            <h2 className="text-lg font-black text-ink">Итого</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Товары ({selectedCount} шт.)</dt>
                <dd className="font-semibold text-ink">
                  {formatPrice(selectedTotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Доставка</dt>
                <dd className="font-semibold text-ink">
                  {selectedTotal >= 300000
                    ? 'Бесплатно'
                    : selectedTotal > 0
                      ? 'от 30 000 сум'
                      : '—'}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <span className="font-black text-ink">К оплате</span>
              <span className="text-xl font-black text-ink">
                {formatPrice(selectedTotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/order')}
              disabled={selectedCount === 0}
              className="btn-primary mt-5 w-full"
            >
              К оплате
              <ArrowRightIcon className="h-4 w-4" />
            </button>
            <p className="mt-3 text-center text-[11px] text-muted">
              Итоговая стоимость доставки рассчитывается при оформлении
            </p>

            <div className="mt-5 flex items-start gap-2 rounded-2xl bg-cream p-3 text-xs leading-relaxed text-muted">
              <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
              Безопасная оплата и обмен в течение 14 дней после получения.
            </div>
          </aside>
        </div>
      )}

      {recentlyViewed.length > 0 ? (
        <section className="mt-14">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
                Для вас
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-ink sm:text-3xl">
                Ранее вы смотрели
              </h2>
            </div>
            <Link to="/#catalog" className="link-muted">
              В каталог
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {recentlyViewed.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
