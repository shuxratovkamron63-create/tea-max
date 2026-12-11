import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createOrder } from '../api/api'
import {
  BoxIcon,
  CheckIcon,
  ShieldIcon,
  TruckIcon,
} from '../components/Icons'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'
import { useCart } from '../context/useCart'
import { useToast } from '../context/useToast'
import { formatPrice, makeOrderNumber } from '../lib/format'

const REGIONS = [
  'Ташкент',
  'Ташкентская область',
  'Андижанская область',
  'Бухарская область',
  'Джизакская область',
  'Кашкадарьинская область',
  'Навоийская область',
  'Наманганская область',
  'Самаркандская область',
  'Сырдарьинская область',
  'Сурхандарьинская область',
  'Ферганская область',
  'Хорезмская область',
  'Республика Каракалпакстан',
]

const DELIVERY_OPTIONS = [
  {
    value: 'courier',
    label: 'Курьером',
    hint: 'Доставим до двери. По Ташкенту — от 30 000 сум',
    icon: TruckIcon,
  },
  {
    value: 'pickup',
    label: 'Самовывоз',
    hint: 'Ташкент, ул. Амира Темура, 42 — бесплатно',
    icon: BoxIcon,
  },
  {
    value: 'postal',
    label: 'Почтой',
    hint: 'По Узбекистану, стоимость уточнит менеджер',
    icon: BoxIcon,
  },
]

const PAYMENT_OPTIONS = [
  {
    value: 'online',
    label: 'Онлайн оплата',
    hint: 'Картой Uzcard / Humo',
    icon: ShieldIcon,
  },
  {
    value: 'cash',
    label: 'При получении',
    hint: 'Наличными или картой курьеру',
    icon: BoxIcon,
  },
]

const EMPTY_FORM = {
  region: '',
  city: '',
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  address: '',
  comment: '',
  payment: 'online',
  delivery: 'courier',
}

export default function CheckoutModal({ open, onClose }) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { selectedItems, selectedCount, selectedTotal, clearSelected } =
    useCart()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(null)

  const update = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      if (!prev[field] && !prev.form) return prev
      const next = { ...prev }
      delete next[field]
      delete next.form
      return next
    })
  }

  const deliveryFee =
    form.delivery === 'courier' && selectedTotal < 300000 ? 30000 : 0
  const grandTotal = selectedTotal + deliveryFee

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (!form.firstName.trim()) nextErrors.firstName = 'Укажите имя'
    if (form.phone.replace(/\D/g, '').length < 9) {
      nextErrors.phone = 'Укажите корректный номер телефона'
    }
    if (!form.region) nextErrors.region = 'Выберите регион'
    if (!form.city.trim()) nextErrors.city = 'Укажите город или район'
    if (form.delivery === 'courier' && !form.address.trim()) {
      nextErrors.address = 'Укажите адрес доставки'
    }
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) {
      nextErrors.email = 'Проверьте email'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const orderNumber = makeOrderNumber()
    const status = form.payment === 'online' ? 'Оплачен' : 'Новый'
    const paymentLabel =
      form.payment === 'online'
        ? 'Онлайн оплата картой'
        : 'При получении'
    const deliveryLabel =
      form.delivery === 'courier'
        ? 'Курьером'
        : form.delivery === 'pickup'
          ? 'Самовывоз'
          : 'Почтой'

    setSubmitting(true)
    try {
      await createOrder({
        orderNumber,
        type: 'cart',
        items: selectedItems.map((item) => ({
          productId: item.productId,
          title: item.title,
          price: item.price,
          qty: item.qty,
          size: item.size,
          colorName: item.colorName,
        })),
        count: selectedCount,
        subtotal: selectedTotal,
        deliveryFee,
        total: grandTotal,
        customer: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          comment: form.comment.trim(),
        },
        region: form.region,
        city: form.city.trim(),
        address: form.delivery === 'courier' ? form.address.trim() : '',
        comment: form.comment.trim(),
        payment: form.payment,
        paymentLabel,
        delivery: form.delivery,
        deliveryLabel,
        status,
        createdAt: new Date().toISOString(),
      })
      clearSelected()
      setDone({ orderNumber, total: grandTotal, status })
      showToast('Заказ успешно оформлен')
    } catch {
      setErrors({
        form: 'Не удалось оформить заказ. Проверьте соединение и попробуйте ещё раз.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={done ? 'Заказ оформлен' : 'Оформление заказа'}
      subtitle={
        done
          ? 'Спасибо, что выбрали Lala Store'
          : 'Заполните данные — и мы сразу приступим к сборке'
      }
      size="xl"
    >
      {done ? (
        <div className="py-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckIcon className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-2xl font-black text-ink">Спасибо за заказ!</h3>
          <p className="mt-2 text-sm text-muted">
            Номер заказа{' '}
            <strong className="text-ink">{done.orderNumber}</strong>
          </p>
          <div className="mx-auto mt-5 max-w-sm space-y-3 rounded-2xl bg-cream p-5 text-left">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Сумма заказа</span>
              <span className="font-bold text-ink">
                {formatPrice(done.total)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Статус</span>
              <StatusBadge status={done.status} />
            </div>
          </div>
          <p className="mx-auto mt-4 max-w-sm text-xs text-muted">
            Мы свяжемся с вами для подтверждения заказа. Детали доставки
            согласует менеджер.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                onClose()
                navigate('/')
              }}
              className="btn-primary"
            >
              Продолжить покупки
            </button>
            <button type="button" onClick={onClose} className="btn-outline">
              Закрыть
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <section>
            <h3 className="mb-3 text-sm font-black text-ink">Получатель</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-first-name" className="field-label">
                  Имя *
                </label>
                <input
                  id="checkout-first-name"
                  type="text"
                  value={form.firstName}
                  onChange={update('firstName')}
                  className="field"
                  placeholder="Музаффар"
                  autoComplete="given-name"
                />
                {errors.firstName ? (
                  <span className="field-error">{errors.firstName}</span>
                ) : null}
              </div>
              <div>
                <label htmlFor="checkout-last-name" className="field-label">
                  Фамилия
                </label>
                <input
                  id="checkout-last-name"
                  type="text"
                  value={form.lastName}
                  onChange={update('lastName')}
                  className="field"
                  placeholder="Кобилов"
                  autoComplete="family-name"
                />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="field-label">
                  Телефон *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={form.phone}
                  onChange={update('phone')}
                  className="field"
                  placeholder="+998 90 123 45 67"
                  autoComplete="tel"
                />
                {errors.phone ? (
                  <span className="field-error">{errors.phone}</span>
                ) : null}
              </div>
              <div>
                <label htmlFor="checkout-email" className="field-label">
                  Email
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  className="field"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                {errors.email ? (
                  <span className="field-error">{errors.email}</span>
                ) : null}
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-black text-ink">Доставка</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-region" className="field-label">
                  Регион *
                </label>
                <select
                  id="checkout-region"
                  value={form.region}
                  onChange={update('region')}
                  className={`field ${form.region ? '' : 'text-muted'}`}
                >
                  <option value="" disabled>
                    Выберите регион
                  </option>
                  {REGIONS.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
                {errors.region ? (
                  <span className="field-error">{errors.region}</span>
                ) : null}
              </div>
              <div>
                <label htmlFor="checkout-city" className="field-label">
                  Город / район *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={form.city}
                  onChange={update('city')}
                  className="field"
                  placeholder="Юнусабадский район"
                  autoComplete="address-level2"
                />
                {errors.city ? (
                  <span className="field-error">{errors.city}</span>
                ) : null}
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {DELIVERY_OPTIONS.map((option) => {
                const OptionIcon = option.icon
                const active = form.delivery === option.value
                return (
                  <label
                    key={option.value}
                    className={`cursor-pointer rounded-2xl border p-3 transition ${active ? 'border-ink bg-brand-soft' : 'border-line bg-white hover:border-ink/30'}`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value={option.value}
                      checked={active}
                      onChange={update('delivery')}
                      className="sr-only"
                    />
                    <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <OptionIcon className="h-4 w-4" />
                      {option.label}
                    </span>
                    <span className="mt-1 block text-[11px] leading-snug text-muted">
                      {option.hint}
                    </span>
                  </label>
                )
              })}
            </div>

            {form.delivery === 'courier' ? (
              <div className="mt-4">
                <label htmlFor="checkout-address" className="field-label">
                  Адрес доставки *
                </label>
                <textarea
                  id="checkout-address"
                  value={form.address}
                  onChange={update('address')}
                  rows="2"
                  className="field resize-none"
                  placeholder="Улица, дом, квартира, ориентир"
                  autoComplete="street-address"
                />
                {errors.address ? (
                  <span className="field-error">{errors.address}</span>
                ) : null}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-cream p-4 text-sm text-muted">
                {form.delivery === 'pickup'
                  ? 'Самовывоз: Ташкент, ул. Амира Темура, 42. Мы сообщим, когда заказ будет готов.'
                  : 'Доставка почтой: стоимость и сроки уточнит менеджер после подтверждения заказа.'}
              </div>
            )}
          </section>

          <section>
            <h3 className="mb-3 text-sm font-black text-ink">Оплата</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map((option) => {
                const OptionIcon = option.icon
                const active = form.payment === option.value
                return (
                  <label
                    key={option.value}
                    className={`cursor-pointer rounded-2xl border p-3 transition ${active ? 'border-ink bg-brand-soft' : 'border-line bg-white hover:border-ink/30'}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.value}
                      checked={active}
                      onChange={update('payment')}
                      className="sr-only"
                    />
                    <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <OptionIcon className="h-4 w-4" />
                      {option.label}
                    </span>
                    <span className="mt-1 block text-[11px] leading-snug text-muted">
                      {option.hint}
                    </span>
                  </label>
                )
              })}
            </div>
          </section>

          <section>
            <label htmlFor="checkout-comment" className="field-label">
              Комментарий к заказу
            </label>
            <textarea
              id="checkout-comment"
              value={form.comment}
              onChange={update('comment')}
              rows="2"
              className="field resize-none"
              placeholder="Например, позвонить за час до доставки"
            />
          </section>

          <div className="rounded-2xl bg-cream p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">
                Товары ({selectedCount})
              </span>
              <span className="font-semibold text-ink">
                {formatPrice(selectedTotal)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted">Доставка</span>
              <span className="font-semibold text-ink">
                {form.delivery === 'courier'
                  ? deliveryFee > 0
                    ? formatPrice(deliveryFee)
                    : 'Бесплатно'
                  : form.delivery === 'pickup'
                    ? 'Бесплатно'
                    : 'Уточняется'}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-base">
              <span className="font-black text-ink">Итого</span>
              <span className="font-black text-ink">
                {formatPrice(grandTotal)}
              </span>
            </div>
          </div>

          {errors.form ? (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
              {errors.form}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn-outline">
              Отмена
            </button>
            <button
              type="submit"
              disabled={submitting || selectedItems.length === 0}
              className="btn-primary sm:min-w-52"
            >
              {submitting ? 'Оформляем…' : `Подтвердить заказ · ${formatPrice(grandTotal)}`}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
