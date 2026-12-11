import { useState } from 'react'
import { createOrder } from '../api/api'
import { CheckIcon } from '../components/Icons'
import Modal from '../components/Modal'
import ProductImage from '../components/ProductImage'
import { useToast } from '../context/useToast'
import { formatPrice, makeOrderNumber } from '../lib/format'

const EMPTY_FORM = { name: '', phone: '', email: '', comment: '' }

export default function QuickOrderModal({ open, product, onClose }) {
  const { showToast } = useToast()
  const [form, setForm] = useState(EMPTY_FORM)
  const [size, setSize] = useState(product?.sizes?.[0] || '')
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

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!product) return

    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Как к вам обращаться?'
    if (form.phone.replace(/\D/g, '').length < 9) {
      nextErrors.phone = 'Укажите корректный номер телефона'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    const orderNumber = makeOrderNumber()
    try {
      await createOrder({
        orderNumber,
        type: 'quick',
        source: 'quick-order',
        items: [
          {
            productId: product.id,
            title: product.title,
            price: product.price,
            qty: 1,
            size: size || 'Единый',
            colorName: product.colorName,
          },
        ],
        count: 1,
        total: product.price,
        customer: {
          firstName: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          comment: form.comment.trim(),
        },
        region: '—',
        city: '—',
        address: '',
        payment: 'cash',
        paymentLabel: 'При получении',
        delivery: 'courier',
        deliveryLabel: 'Уточняется при звонке',
        comment: form.comment.trim(),
        status: 'Новый',
        createdAt: new Date().toISOString(),
      })
      setDone(orderNumber)
      showToast('Заявка на быстрый заказ отправлена')
    } catch {
      setErrors({
        form: 'Не удалось отправить заявку. Попробуйте ещё раз.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (!product) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Купить в 1 клик"
      subtitle="Оставьте номер — перезвоним и уточним детали"
      size="lg"
    >
      {done ? (
        <div className="py-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckIcon className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-xl font-black text-ink">Заявка принята!</h3>
          <p className="mt-2 text-sm text-muted">
            Номер заявки <strong className="text-ink">{done}</strong>. Мы
            позвоним вам в ближайшее время.
          </p>
          <button type="button" onClick={onClose} className="btn-primary mt-6">
            Отлично
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-cream p-3">
            <ProductImage
              product={product}
              showCategory={false}
              className="h-16 w-14 shrink-0 rounded-xl"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {product.title}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {product.category}
                {size ? ` · размер ${size}` : ''}
              </p>
            </div>
            <p className="shrink-0 text-sm font-black text-ink">
              {formatPrice(product.price)}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="quick-name" className="field-label">
                Ваше имя *
              </label>
              <input
                id="quick-name"
                type="text"
                value={form.name}
                onChange={update('name')}
                placeholder="Музаффар"
                className="field"
                autoComplete="name"
              />
              {errors.name ? (
                <span className="field-error">{errors.name}</span>
              ) : null}
            </div>
            <div>
              <label htmlFor="quick-phone" className="field-label">
                Телефон *
              </label>
              <input
                id="quick-phone"
                type="tel"
                value={form.phone}
                onChange={update('phone')}
                placeholder="+998 90 123 45 67"
                className="field"
                autoComplete="tel"
              />
              {errors.phone ? (
                <span className="field-error">{errors.phone}</span>
              ) : null}
            </div>
          </div>

          {product.sizes?.length ? (
            <div>
              <label htmlFor="quick-size" className="field-label">
                Размер
              </label>
              <select
                id="quick-size"
                value={size}
                onChange={(event) => setSize(event.target.value)}
                className="field"
              >
                {product.sizes.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label htmlFor="quick-email" className="field-label">
              Email
            </label>
            <input
              id="quick-email"
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="you@example.com"
              className="field"
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="quick-comment" className="field-label">
              Комментарий
            </label>
            <textarea
              id="quick-comment"
              value={form.comment}
              onChange={update('comment')}
              rows="2"
              placeholder="Например, нужен другой размер или цвет"
              className="field resize-none"
            />
          </div>

          {errors.form ? (
            <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
              {errors.form}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full"
          >
            {submitting ? 'Отправляем…' : 'Отправить заявку'}
          </button>
          <p className="text-center text-[11px] text-muted">
            Нажимая кнопку, вы соглашаетесь на обработку персональных данных.
          </p>
        </form>
      )}
    </Modal>
  )
}
