import { useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BoxIcon,
  ShieldIcon,
  TrashIcon,
  TruckIcon,
} from '../components/Icons'
import ProductImage from '../components/ProductImage'
import QuantityControl from '../components/QuantityControl'
import { useCart } from '../context/useCart'
import { formatPrice } from '../lib/format'
import CheckoutModal from '../modals/CheckoutModal.jsx'

export default function OrderReview() {
  const { selectedItems, selectedCount, selectedTotal, setQty, removeItem } =
    useCart()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const deliveryFee = selectedTotal >= 300000 ? 0 : 30000
  const total = selectedTotal + deliveryFee

  return (
    <div className="container-page py-8 sm:py-12">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link to="/" className="transition hover:text-ink">
          Главная
        </Link>
        <span>/</span>
        <Link to="/cart" className="transition hover:text-ink">
          Корзина
        </Link>
        <span>/</span>
        <span className="font-semibold text-ink">Товары в заказе</span>
      </nav>

      <div className="mt-4">
        <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">
          Товары в заказе
        </h1>
        <p className="mt-1 text-sm text-muted">
          Проверьте состав заказа перед оформлением
        </p>
      </div>

      {selectedItems.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<BoxIcon className="h-7 w-7" />}
            title="Нет выбранных товаров"
            text="Вернитесь в корзину и отметьте товары, которые хотите заказать."
            action={
              <Link to="/cart" className="btn-primary">
                <ArrowLeftIcon className="h-4 w-4" />
                Вернуться в корзину
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-4">
            <div className="card divide-y divide-black/5 overflow-hidden">
              {selectedItems.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3 p-3 sm:gap-4 sm:p-4"
                >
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

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="card flex gap-3 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-ink">
                  <TruckIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">Доставка</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    По Ташкенту — на следующий день. По регионам — 2–4 дня.
                  </p>
                </div>
              </div>
              <div className="card flex gap-3 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-ink">
                  <ShieldIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">Оплата</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Онлайн картой или при получении — на ваш выбор.
                  </p>
                </div>
              </div>
            </div>

            <Link to="/cart" className="link-muted inline-flex items-center gap-1.5">
              <ArrowLeftIcon className="h-4 w-4" />
              Изменить состав заказа
            </Link>
          </div>

          <aside className="card p-5 lg:sticky lg:top-32">
            <h2 className="text-lg font-black text-ink">Ваш заказ</h2>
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
                  {deliveryFee === 0 ? 'Бесплатно' : formatPrice(deliveryFee)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <span className="font-black text-ink">К оплате</span>
              <span className="text-xl font-black text-ink">
                {formatPrice(total)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="btn-primary mt-5 w-full"
            >
              Оформить заказ
              <ArrowRightIcon className="h-4 w-4" />
            </button>
            <p className="mt-3 text-center text-[11px] text-muted">
              Нажимая кнопку, вы переходите к заполнению данных получателя
            </p>

            <div className="mt-5 rounded-2xl bg-cream p-3 text-xs leading-relaxed text-muted">
              После оформления заказ появится в админ-панели: «Оплачен» при
              онлайн-оплате или «Новый» при оплате при получении.
            </div>
          </aside>
        </div>
      )}

      <CheckoutModal
        key={checkoutOpen ? 'checkout-open' : 'checkout-closed'}
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  )
}
