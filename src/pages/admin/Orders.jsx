import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getOrders,
  isOfflineMode,
  updateOrderStatus,
} from '../../api/api'
import {
  ArrowRightIcon,
  BoxIcon,
  CheckIcon,
  ClipboardIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  RefreshIcon,
  SearchIcon,
  TrashIcon,
  TruckIcon,
} from '../../components/Icons'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../context/useToast'
import { formatDate, formatPrice } from '../../lib/format'
import { ORDER_STATUSES } from '../../lib/statuses'

const NEXT_STATUS = {
  Новый: 'Оплачен',
  Оплачен: 'Отправлен',
  Отправлен: 'Доставлен',
}

const NEXT_LABEL = {
  Новый: 'Отметить оплату',
  Оплачен: 'Отправить заказ',
  Отправлен: 'Отметить доставку',
}

const TONES = {
  brand: 'bg-brand-soft text-ink',
  sky: 'bg-sky-100 text-sky-700',
  indigo: 'bg-indigo-100 text-indigo-700',
  emerald: 'bg-emerald-100 text-emerald-700',
}

function customerName(order) {
  const customer = order.customer || {}
  return (
    [customer.firstName, customer.lastName].filter(Boolean).join(' ') ||
    'Без имени'
  )
}

function itemNames(order) {
  return (order.items || [])
    .map((item) => `${item.title} × ${item.qty}`)
    .join(', ')
}

function StatCard({ icon: Icon, label, value, tone = 'brand' }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${TONES[tone] || TONES.brand}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {label}
        </p>
        <p className="mt-0.5 truncate text-lg font-black text-ink">{value}</p>
      </div>
    </div>
  )
}

function InfoBlock({ title, children }) {
  return (
    <div className="rounded-2xl bg-cream p-4">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
        {title}
      </p>
      <div className="mt-1.5 space-y-1 text-sm text-ink">{children}</div>
    </div>
  )
}

export default function AdminOrders() {
  const { showToast } = useToast()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [offline, setOffline] = useState(false)
  const [filter, setFilter] = useState('Все')
  const [query, setQuery] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const loadOrders = useCallback(async () => {
    setRefreshing(true)
    try {
      const data = await getOrders()
      setOrders(data)
      setOffline(isOfflineMode())
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getOrders()
      .then((data) => {
        if (!active) return
        setOrders(data)
        setOffline(isOfflineMode())
        setLoading(false)
      })
      .catch(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const counts = useMemo(() => {
    const result = { Все: orders.length }
    ORDER_STATUSES.forEach((status) => {
      result[status] = orders.filter((order) => order.status === status).length
    })
    return result
  }, [orders])

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()
    return orders.filter((order) => {
      if (filter !== 'Все' && order.status !== filter) return false
      if (!search) return true
      const customer = order.customer || {}
      return [
        order.orderNumber,
        customer.firstName,
        customer.lastName,
        customer.phone,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search))
    })
  }, [orders, filter, query])

  const activeCount = orders.filter((order) =>
    ['Новый', 'Оплачен', 'Отправлен'].includes(order.status),
  ).length
  const revenue = orders
    .filter((order) => order.status !== 'Отменён')
    .reduce((sum, order) => sum + (Number(order.total) || 0), 0)

  const changeStatus = useCallback(
    async (order, status) => {
      if (!order || !status || status === order.status) return
      const previousStatus = order.status
      setUpdatingId(order.id)
      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id ? { ...item, status } : item,
        ),
      )
      setSelectedOrder((prev) =>
        prev && prev.id === order.id ? { ...prev, status } : prev,
      )

      try {
        await updateOrderStatus(order.id, status)
        setOffline(isOfflineMode())
        showToast(`Заказ ${order.orderNumber}: ${status}`)
      } catch {
        setOrders((prev) =>
          prev.map((item) =>
            item.id === order.id ? { ...item, status: previousStatus } : item,
          ),
        )
        setSelectedOrder((prev) =>
          prev && prev.id === order.id
            ? { ...prev, status: previousStatus }
            : prev,
        )
        showToast('Не удалось обновить статус')
      } finally {
        setUpdatingId(null)
      }
    },
    [showToast],
  )

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
            Админ-панель
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-ink sm:text-4xl">
            Заказы
          </h1>
          <p className="mt-1 text-sm text-muted">
            Меняйте статусы: «Оплачен» → «Отправлен» → «Доставлен» или
            «Отменён»
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadOrders}
            disabled={refreshing}
            className="btn-outline"
          >
            <RefreshIcon
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            />
            Обновить
          </button>
          <Link to="/" className="btn-dark">
            В магазин
          </Link>
        </div>
      </div>

      {offline ? (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          json-server не запущен — данные берутся из локального хранилища.
          Запустите <code className="font-semibold">npm run api</code>, чтобы
          работать с <code className="font-semibold">db.json</code>.
        </div>
      ) : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={ClipboardIcon}
          label="Всего заказов"
          value={orders.length}
        />
        <StatCard
          icon={BoxIcon}
          label="Новые"
          value={counts['Новый'] || 0}
          tone="sky"
        />
        <StatCard
          icon={TruckIcon}
          label="В работе"
          value={activeCount}
          tone="indigo"
        />
        <StatCard
          icon={CheckIcon}
          label="Выручка"
          value={formatPrice(revenue)}
          tone="emerald"
        />
      </div>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {['Все', ...ORDER_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`chip ${filter === status ? 'chip-active' : ''}`}
            >
              {status}
              <span
                className={`rounded-full px-1.5 text-[10px] font-bold ${filter === status ? 'bg-white/20' : 'bg-black/5'}`}
              >
                {counts[status] || 0}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <SearchIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Номер, имя или телефон"
            className="field pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="card mt-6 flex items-center justify-center gap-3 py-16 text-sm text-muted">
          <RefreshIcon className="h-5 w-5 animate-spin" />
          Загружаем заказы…
        </div>
      ) : filtered.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center justify-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-ink">
            <ClipboardIcon className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-lg font-black text-ink">
            {orders.length === 0 ? 'Заказов пока нет' : 'Заказы не найдены'}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted">
            {orders.length === 0
              ? 'Оформите первый заказ через корзину — он появится здесь.'
              : 'Измените фильтр или поисковый запрос.'}
          </p>
          {orders.length === 0 ? (
            <Link to="/#catalog" className="btn-primary mt-5">
              В каталог
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      ) : (
        <>
          <div className="card mt-6 hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-cream text-[11px] uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Заказ</th>
                    <th className="px-4 py-3 font-semibold">Покупатель</th>
                    <th className="px-4 py-3 font-semibold">Товары</th>
                    <th className="px-4 py-3 font-semibold">Сумма</th>
                    <th className="px-4 py-3 font-semibold">Оплата</th>
                    <th className="px-4 py-3 font-semibold">Статус</th>
                    <th className="px-4 py-3 font-semibold">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {filtered.map((order) => (
                    <tr key={order.id} className="align-top hover:bg-cream/60">
                      <td className="px-4 py-4">
                        <p className="font-bold text-ink">
                          {order.orderNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {formatDate(order.createdAt)}
                        </p>
                        {order.type === 'quick' ? (
                          <span className="mt-1.5 inline-block rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-ink">
                            Быстрый заказ
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-ink">
                          {customerName(order)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {order.customer?.phone}
                        </p>
                      </td>
                      <td className="max-w-52 px-4 py-4">
                        <p className="font-semibold text-ink">
                          {order.count} шт.
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                          {itemNames(order)}
                        </p>
                      </td>
                      <td className="px-4 py-4 font-bold text-ink">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-xs font-semibold text-ink">
                          {order.paymentLabel || 'При получении'}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {order.deliveryLabel}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={order.status}
                            onChange={(event) =>
                              changeStatus(order, event.target.value)
                            }
                            disabled={updatingId === order.id}
                            aria-label={`Статус заказа ${order.orderNumber}`}
                            className="rounded-xl border border-line bg-white px-2 py-1.5 text-xs font-semibold outline-none transition focus:border-brand-dark disabled:opacity-50"
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ink"
                          >
                            Детали
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 space-y-3 lg:hidden">
            {filtered.map((order) => (
              <div key={order.id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-ink">{order.orderNumber}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="mt-3 space-y-1 text-sm">
                  <p className="font-semibold text-ink">
                    {customerName(order)}
                  </p>
                  <p className="text-xs text-muted">
                    {order.customer?.phone} · {order.city}
                  </p>
                  <p className="line-clamp-1 text-xs text-muted">
                    {itemNames(order)}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                  <p className="font-black text-ink">
                    {formatPrice(order.total)}
                  </p>
                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(event) =>
                        changeStatus(order, event.target.value)
                      }
                      disabled={updatingId === order.id}
                      aria-label={`Статус заказа ${order.orderNumber}`}
                      className="rounded-xl border border-line bg-white px-2 py-1.5 text-xs font-semibold outline-none focus:border-brand-dark disabled:opacity-50"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ink"
                    >
                      Детали
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `Заказ ${selectedOrder.orderNumber}`
            : 'Детали заказа'
        }
        subtitle={
          selectedOrder
            ? `${formatDate(selectedOrder.createdAt)} · ${selectedOrder.type === 'quick' ? 'Быстрый заказ' : 'Оформлен через корзину'}`
            : ''
        }
        size="lg"
      >
        {selectedOrder ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                  Статус
                </p>
                <div className="mt-1">
                  <StatusBadge status={selectedOrder.status} />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {NEXT_STATUS[selectedOrder.status] ? (
                  <button
                    type="button"
                    onClick={() =>
                      changeStatus(
                        selectedOrder,
                        NEXT_STATUS[selectedOrder.status],
                      )
                    }
                    disabled={updatingId === selectedOrder.id}
                    className="btn-primary px-4 py-2 text-xs"
                  >
                    {NEXT_LABEL[selectedOrder.status]}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                ) : null}
                {selectedOrder.status !== 'Отменён' &&
                selectedOrder.status !== 'Доставлен' ? (
                  <button
                    type="button"
                    onClick={() => changeStatus(selectedOrder, 'Отменён')}
                    disabled={updatingId === selectedOrder.id}
                    className="btn-outline px-4 py-2 text-xs text-rose-600"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    Отменить
                  </button>
                ) : null}
              </div>
            </div>

            <section>
              <h3 className="text-sm font-black text-ink">Состав заказа</h3>
              <div className="mt-2 divide-y divide-black/5 rounded-2xl border border-line px-4">
                {(selectedOrder.items || []).map((item, index) => (
                  <div
                    key={`${item.productId}-${index}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        Размер {item.size} · {item.qty} шт.
                        {item.colorName ? ` · ${item.colorName}` : ''}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold text-ink">
                      {formatPrice(item.price * item.qty)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="font-black text-ink">Итого</span>
                <span className="text-lg font-black text-ink">
                  {formatPrice(selectedOrder.total)}
                </span>
              </div>
            </section>

            <section className="grid gap-3 sm:grid-cols-2">
              <InfoBlock title="Покупатель">
                <p className="font-semibold">{customerName(selectedOrder)}</p>
                {selectedOrder.customer?.phone ? (
                  <a
                    href={`tel:${selectedOrder.customer.phone}`}
                    className="flex items-center gap-1.5 text-xs text-muted hover:text-ink"
                  >
                    <PhoneIcon className="h-3.5 w-3.5" />
                    {selectedOrder.customer.phone}
                  </a>
                ) : null}
                {selectedOrder.customer?.email ? (
                  <a
                    href={`mailto:${selectedOrder.customer.email}`}
                    className="flex items-center gap-1.5 text-xs text-muted hover:text-ink"
                  >
                    <MailIcon className="h-3.5 w-3.5" />
                    {selectedOrder.customer.email}
                  </a>
                ) : null}
              </InfoBlock>

              <InfoBlock title="Доставка">
                <p className="text-sm font-semibold">
                  {selectedOrder.deliveryLabel || 'Курьером'}
                </p>
                <p className="flex items-start gap-1.5 text-xs text-muted">
                  <MapPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {[selectedOrder.region, selectedOrder.city, selectedOrder.address]
                    .filter(Boolean)
                    .join(', ') || 'Адрес уточняется'}
                </p>
              </InfoBlock>

              <InfoBlock title="Оплата">
                <p className="text-sm font-semibold">
                  {selectedOrder.paymentLabel || 'При получении'}
                </p>
                <p className="text-xs text-muted">
                  {selectedOrder.deliveryFee
                    ? `Доставка: ${formatPrice(selectedOrder.deliveryFee)}`
                    : 'Доставка включена'}
                </p>
              </InfoBlock>

              <InfoBlock title="Комментарий">
                <p className="text-sm">
                  {selectedOrder.comment || 'Без комментария'}
                </p>
              </InfoBlock>
            </section>

            <div>
              <label
                htmlFor="admin-status"
                className="field-label"
              >
                Изменить статус
              </label>
              <select
                id="admin-status"
                value={selectedOrder.status}
                onChange={(event) =>
                  changeStatus(selectedOrder, event.target.value)
                }
                disabled={updatingId === selectedOrder.id}
                className="field disabled:opacity-50"
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
