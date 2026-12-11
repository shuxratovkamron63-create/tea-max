import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import ProductImage from '../components/ProductImage'
import {
  BoltIcon,
  ReturnIcon,
  ShieldIcon,
  StarIcon,
  TruckIcon,
} from '../components/Icons'
import { useQuickOrder } from '../context/useQuickOrder'
import { categories, products } from '../data/products'
import { formatPrice, plural } from '../lib/format'

const FEATURES = [
  {
    icon: TruckIcon,
    title: 'Быстрая доставка',
    text: 'По Ташкенту — на следующий день, по регионам — 2–4 дня.',
  },
  {
    icon: ShieldIcon,
    title: 'Безопасные ткани',
    text: 'Натуральный хлопок и гипоаллергенные красители.',
  },
  {
    icon: ReturnIcon,
    title: 'Обмен 14 дней',
    text: 'Не подошёл размер? Обменяем без лишних вопросов.',
  },
]

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('Все')
  const { openQuickOrder } = useQuickOrder()

  const visibleProducts =
    activeCategory === 'Все'
      ? products
      : products.filter((product) => product.category === activeCategory)

  const heroProduct = products[1]
  const miniProduct = products[6]

  return (
    <div>
      <section className="container-page relative overflow-hidden pt-8 pb-10 sm:pt-12 lg:pb-16">
        <div className="pointer-events-none absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-40 -z-10 h-64 w-64 rounded-full bg-[#f7b6c8]/30 blur-3xl" />

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-black/5 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-dark" />
              Новая коллекция · 2026
            </span>

            <h1 className="mt-5 text-4xl font-black leading-[1.04] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Одежда, в которой детям{' '}
              <span className="rounded-2xl bg-brand px-1.5 py-0.5">удобно</span>{' '}
              мечтать
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Мягкие натуральные ткани, продуманные детали и цвета, которые
              поднимают настроение. Создаём одежду для детей от 1 до 12 лет.
            </p>

            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <Link to="/#catalog" className="btn-primary">
                Смотреть каталог
              </Link>
              <button
                type="button"
                onClick={() => openQuickOrder(heroProduct)}
                className="btn-outline"
              >
                <BoltIcon className="h-4 w-4" />
                Купить в 1 клик
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['А', 'М', 'Д'].map((letter) => (
                    <span
                      key={letter}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-cream bg-ink text-[11px] font-bold text-white"
                    >
                      {letter}
                    </span>
                  ))}
                </div>
                <div className="text-xs leading-tight">
                  <p className="font-bold text-ink">12 000+ родителей</p>
                  <p className="text-muted">уже выбрали Lala Store</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <StarIcon className="h-4 w-4 fill-brand text-brand-dark" />
                <span className="font-bold text-ink">4.9</span>
                <span className="text-muted">средняя оценка</span>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="overflow-hidden rounded-[2.5rem] border-[6px] border-white bg-white shadow-[0_40px_80px_-40px_rgba(33,31,26,0.5)]">
              <ProductImage
                product={heroProduct}
                className="aspect-[4/5] w-full"
              />
            </div>

            <div className="absolute -right-2 -top-4 z-20 rounded-2xl bg-ink px-4 py-3 text-white shadow-xl sm:right-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                Новинка
              </p>
              <p className="mt-0.5 text-sm font-bold">{heroProduct.title}</p>
              <p className="text-xs font-semibold text-brand">
                {formatPrice(heroProduct.price)}
              </p>
            </div>

            <div className="absolute -bottom-6 -left-1 z-20 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xl sm:left-4">
              <ProductImage
                product={miniProduct}
                showCategory={false}
                className="h-14 w-12 rounded-xl"
              />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  С этим берут
                </p>
                <p className="text-xs font-bold text-ink">{miniProduct.title}</p>
                <p className="text-[11px] text-muted">
                  {formatPrice(miniProduct.price)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="delivery" className="container-page scroll-mt-28">
        <div className="grid gap-3 sm:grid-cols-3">
          {FEATURES.map((feature) => {
            const FeatureIcon = feature.icon
            return (
              <div key={feature.title} className="card flex gap-3 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-ink">
                  <FeatureIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{feature.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {feature.text}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section
        id="catalog"
        className="container-page mt-16 scroll-mt-28 sm:mt-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
              Коллекция
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-ink sm:text-4xl">
              Каталог
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            {products.length}{' '}
            {plural(products.length, ['модель', 'модели', 'моделей'])} из мягких
            тканей. Выбирайте размер и добавляйте в корзину.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`chip ${activeCategory === category ? 'chip-active' : ''}`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container-page mt-16 sm:mt-24">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-ink px-6 py-10 text-white sm:px-12 sm:py-12">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-[#f7b6c8]/20 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/50">
                Поможем с выбором
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                Не знаете размер? Мы подскажем
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/60">
                Оставьте номер телефона — менеджер поможет подобрать одежду по
                возрасту и росту ребёнка.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openQuickOrder(products[0])}
              className="btn-primary shrink-0"
            >
              <BoltIcon className="h-4 w-4" />
              Купить в 1 клик
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
