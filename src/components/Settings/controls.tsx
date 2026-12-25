/** Ayar satırları için ortak denetimler; hem Ayarlar penceresi hem diyagram paneli kullanır. */

export function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="section-label mb-2">{title}</h3>
      <div className="divide-y divide-border rounded-lg border border-border">{children}</div>
    </section>
  )
}

export function Row({
  label,
  description,
  hint,
  muted,
  stacked,
  children,
}: {
  label: string
  description?: string
  /** Açıklamayı satırda değil, satırın üzerine gelince ipucu olarak gösterir (yer kazanmak için) */
  hint?: string
  muted?: boolean
  /** Uzun açıklamalı ya da geniş denetimli satırlarda denetim etiketin altına, tam genişlikte geçer */
  stacked?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      title={hint}
      className={`flex flex-col gap-2 px-4 py-3 transition-opacity sm:items-center sm:gap-6 ${
        stacked ? '' : 'sm:flex-row sm:justify-between'
      } ${muted ? 'opacity-60' : ''}`}
    >
      <div className="min-w-0">
        <div className="text-sm font-medium text-text">{label}</div>
        {description ? <div className="mt-0.5 text-xs text-text-subtle">{description}</div> : null}
      </div>
      <div className={`min-w-0 ${stacked ? 'w-full' : 'w-full shrink-0 sm:w-auto'}`}>{children}</div>
    </div>
  )
}

export function Select<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
  ariaLabel: string
}) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="h-8 w-full rounded-lg border border-border bg-bg-surface px-2.5 text-xs font-medium text-text outline-none transition focus:border-primary sm:w-40"
    >
      {options.map(([optionValue, label]) => (
        <option key={optionValue} value={optionValue}>
          {label}
        </option>
      ))}
    </select>
  )
}

export function TextInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  ariaLabel: string
  className?: string
}) {
  return (
    <input
      type="text"
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete="off"
      spellCheck={false}
      className={`h-8 w-full rounded-lg border border-border bg-bg-surface px-2.5 text-xs text-text outline-none transition placeholder:text-text-subtle focus:border-primary ${
        className ?? 'sm:w-64'
      }`}
    />
  )
}

export function SegmentedGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex max-w-full flex-wrap rounded-lg border border-border bg-bg-subtle p-0.5">
      {children}
    </div>
  )
}

export function Segmented({
  active,
  onClick,
  children,
  disabled,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? 'bg-primary text-on-primary shadow-sm' : 'text-text-muted hover:text-primary'
      }`}
    >
      {children}
    </button>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  ariaLabel,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  ariaLabel: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2"
    >
      <span
        className={`relative h-6 w-11 rounded-full transition ${
          checked ? 'bg-primary' : 'bg-border-strong'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? 'left-[1.375rem]' : 'left-0.5'
          }`}
        />
      </span>
      {label ? <span className="text-xs font-medium text-text-muted">{label}</span> : null}
    </button>
  )
}
