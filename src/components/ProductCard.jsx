import { useCart } from '../context/useCart'
import { useQuickOrder } from '../context/useQuickOrder'
import { useToast } from '../context/useToast'
import { formatPrice } from '../lib/format'
import { BoltIcon, CartIcon } from './Icons'
import ProductImage from './ProductImage'

export default function ProductCard({ product }) {
  const { addItem, markViewed } = useCart()
  const { openQuickOrder } = useQuickOrder()
  const { showToast } = useToast()

  const handleAdd = () => {
    addItem(product)
    showToast(`«${product.title}» добавлен в корзину`)
  }

  const handleQuick = () => {
    markViewed(product.id)
    openQuickOrder(product)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-black/5 bg-white shadow-[0_18px_45px_-35px_rgba(33,31,26,0.5)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-35px_rgba(33,31,26,0.45)]">
      <button
        type="button"
        onClick={handleQuick}
        aria-label={`Быстрый заказ: ${product.title}`}
        className="relative block w-full text-left"
      >
        <ProductImage
          product={product}
          className="aspect-[4/5] w-full transition duration-500 group-hover:scale-[1.03]"
        />
        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm backdrop-blur">
            {product.badge}
          </span>
        ) : null}
        <span className="absolute inset-x-3 bottom-3 hidden rounded-xl bg-white/90 py-2 text-center text-xs font-semibold text-ink opacity-0 backdrop-blur transition group-hover:opacity-100 sm:block">
          Быстрый заказ
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5 sm:p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
          {product.category}
        </p>
        <h3 className="text-sm font-semibold leading-snug text-ink">
          {product.title}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <p className="text-sm font-black text-ink sm:text-base">
              {formatPrice(product.price)}
            </p>
            {product.oldPrice ? (
              <p className="text-xs text-muted line-through">
                {formatPrice(product.oldPrice)}
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleQuick}
              title="Купить в 1 клик"
              aria-label={`Купить в 1 клик: ${product.title}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition hover:border-ink hover:bg-ink hover:text-white"
            >
              <BoltIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleAdd}
              title="В корзину"
              aria-label={`В корзину: ${product.title}`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-ink transition hover:bg-brand-dark active:scale-95"
            >
              <CartIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
