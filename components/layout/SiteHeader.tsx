import Link from 'next/link'
import { ChevronDown, ChevronRight, Search } from 'lucide-react'
import Logo from './Logo'
import MobileMenu from './MobileMenu'
import { buildHeaderMenu, splitMenu, type MenuItem } from '@/lib/nav'
import type { NavCategory, SiteSettings } from '@/sanity/types'

interface Props {
  settings: SiteSettings
  categories: NavCategory[]
}

const barBase = 'inline-flex items-center gap-1 min-h-[44px] px-3 text-[15px] font-medium whitespace-nowrap transition-colors'
const barLink = `${barBase} rounded-lg text-text-primary/80 hover:text-brand-primary hover:bg-surface-hover`

function ItemLink({ item, className }: { item: MenuItem; className: string }) {
  const external = /^https?:\/\//i.test(item.href) || item.href.startsWith('mailto:')
  return external || item.newTab ? (
    <a href={item.href} {...(item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={className}>
      {item.label}
    </a>
  ) : (
    <Link prefetch={false} href={item.href} className={className}>
      {item.label}
    </Link>
  )
}

/**
 * A drop-down opens on hover or keyboard focus — no JavaScript needed.
 * `alignEnd` anchors it to the item's right edge (used for items on the right half of the bar).
 */
function DropdownPanel({ children, alignEnd = false }: { children: React.ReactNode; alignEnd?: boolean }) {
  return (
    <div
      className={`invisible opacity-0 translate-y-1 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 absolute ${alignEnd ? 'end-0' : 'start-0'} top-full pt-1.5 min-w-[13rem] z-50`}
    >
      <ul className="rounded-xl border border-surface-border bg-surface-card shadow-lg-light p-1.5">{children}</ul>
    </div>
  )
}

const panelLink = 'flex items-center min-h-[40px] px-3 rounded-lg text-sm font-medium text-text-primary hover:bg-surface-hover hover:text-brand-primary'

/**
 * One entry in a drop-down. When it has topics of its own (level 3), they open in a side panel
 * on hover or keyboard focus, to the right — or to the left when `flip` is set, so a panel near
 * the right edge of the screen stays visible. Still no JavaScript.
 */
function PanelEntry({ item, flip }: { item: MenuItem; flip: boolean }) {
  if (!item.children?.length) return <ItemLink item={item} className={panelLink} />
  return (
    <div className="relative group/sub">
      <Link prefetch={false} href={item.href} className={`${panelLink} justify-between gap-3`}>
        {item.label}
        <ChevronRight size={14} aria-hidden="true" className={`shrink-0 opacity-60 ${flip ? 'rotate-180' : ''}`} />
      </Link>
      <div
        className={`invisible opacity-0 transition-opacity duration-150 group-hover/sub:visible group-hover/sub:opacity-100 group-focus-within/sub:visible group-focus-within/sub:opacity-100 absolute top-0 -mt-1.5 ${flip ? 'end-full pe-1.5' : 'start-full ps-1.5'} min-w-[13rem] z-50`}
      >
        <ul className="rounded-xl border border-surface-border bg-surface-card shadow-lg-light p-1.5">
          {item.children.map((c) => (
            <li key={c.href}>
              <ItemLink item={c} className={panelLink} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function BarItem({ item, onRight, linkClass = barLink }: { item: MenuItem; onRight: boolean; linkClass?: string }) {
  if (!item.children?.length) return <ItemLink item={item} className={linkClass} />
  return (
    <div className="relative group">
      <Link prefetch={false} href={item.href} className={linkClass}>
        {item.label}
        <ChevronDown size={14} aria-hidden="true" className="opacity-60 transition-transform group-hover:rotate-180" />
      </Link>
      <DropdownPanel alignEnd={onRight}>
        {item.children.map((c) => (
          <li key={c.href}>
            <PanelEntry item={c} flip={onRight} />
          </li>
        ))}
      </DropdownPanel>
    </div>
  )
}

function MoreItem({ items, linkClass = barLink }: { items: MenuItem[]; linkClass?: string }) {
  return (
    <div className="relative group">
      <button type="button" aria-haspopup="true" className={linkClass}>
        More
        <ChevronDown size={14} aria-hidden="true" className="opacity-60 transition-transform group-hover:rotate-180" />
      </button>
      <DropdownPanel alignEnd>
        {items.map((item) => (
          <li key={`${item.href}-${item.label}`}>
            <ItemLink item={item} className={panelLink} />
          </li>
        ))}
      </DropdownPanel>
    </div>
  )
}

export type HeaderStyle = 'current' | 'h1' | 'h2' | 'h3' | 'h5' | 'h6' | 'h8' | 'h9' | 'h10'

interface Look {
  /** Classes on <header> */
  header: string
  /** Classes on the main row */
  row: string
  /** Where the menu sits in the row */
  nav: string
  link: string
  icon: string
  cta: string
  burger: string
  /** Dark bar: an image logo sits on a white chip so it stays readable */
  dark?: boolean
}

const quietIcon = 'text-text-primary/80 hover:text-brand-primary hover:bg-surface-hover'
const onDarkLink = `${barBase} rounded-lg text-on-primary/90 hover:text-on-primary hover:bg-on-primary/10`
const onDarkIcon = 'text-on-primary/90 hover:text-on-primary hover:bg-on-primary/10'
const whiteBar = 'sticky top-0 z-50 bg-surface-base/95 backdrop-blur border-b border-surface-border'

// Static strings so Tailwind can see every class.
const LOOKS: Record<Exclude<HeaderStyle, 'h3' | 'h8'>, Look> = {
  current: { header: whiteBar, row: 'h-16', nav: 'flex-1 justify-center', link: barLink, icon: quietIcon, cta: 'btn btn-accent', burger: 'text-text-primary active:bg-surface-hover' },
  h1: { header: whiteBar, row: 'h-16', nav: 'flex-1 justify-end', link: barLink, icon: quietIcon, cta: 'btn btn-accent', burger: 'text-text-primary active:bg-surface-hover' },
  h2: { header: 'sticky top-0 z-50 bg-brand-deep', row: 'h-16', nav: 'flex-1 justify-end', link: onDarkLink, icon: onDarkIcon, cta: 'btn btn-accent', burger: 'text-on-primary active:bg-on-primary/10', dark: true },
  h5: {
    header: 'sticky top-0 z-50 bg-brand-soft border-b border-brand-primary/15',
    row: 'h-16',
    nav: 'flex-1 justify-end gap-1',
    link: `${barBase} rounded-full text-text-primary/85 hover:bg-surface-card hover:text-brand-primary`,
    icon: 'text-text-primary/80 hover:bg-surface-card hover:text-brand-primary',
    cta: 'btn btn-accent !rounded-full',
    burger: 'text-text-primary active:bg-surface-card',
  },
  h6: {
    header: whiteBar,
    row: 'h-16',
    nav: 'flex-1 justify-end gap-2 self-stretch items-stretch',
    link: `${barBase} h-full border-b-[3px] border-transparent text-text-primary/80 hover:text-brand-primary hover:border-brand-primary`,
    icon: quietIcon,
    cta: 'btn btn-accent',
    burger: 'text-text-primary active:bg-surface-hover',
  },
  h9: {
    header: 'sticky top-0 z-50 px-3 pt-3',
    row: 'h-14 bg-surface-card/95 backdrop-blur border border-surface-border rounded-2xl',
    nav: 'flex-1 justify-end',
    link: barLink,
    icon: quietIcon,
    cta: 'btn btn-primary !rounded-full',
    burger: 'text-text-primary active:bg-surface-hover',
  },
  h10: {
    header: 'sticky top-0 z-50 bg-surface-base/95 backdrop-blur border-b border-surface-border border-t-4 border-t-accent',
    row: 'h-16',
    nav: 'flex-1 justify-end',
    link: `${barBase} !text-sm rounded-lg text-text-muted hover:text-brand-primary hover:bg-surface-hover`,
    icon: quietIcon,
    cta: 'btn btn-accent',
    burger: 'text-text-primary active:bg-surface-hover',
  },
}

function headerStyle(settings: SiteSettings): HeaderStyle {
  const s = settings.nav.headerStyle
  return s && (s === 'h3' || s === 'h8' || s in LOOKS) ? s : 'current'
}

function BrandLogo({ settings, dark }: { settings: SiteSettings; dark?: boolean }) {
  if (!dark) return <Logo settings={settings} />
  // Text logos turn white; image logos get a small white chip so a dark logo never disappears.
  return settings.logo ? (
    <span className="inline-flex rounded-lg bg-white px-2">
      <Logo settings={settings} />
    </span>
  ) : (
    <span className="[&_span]:!text-on-primary">
      <Logo settings={settings} />
    </span>
  )
}

export default function SiteHeader({ settings, categories }: Props) {
  const items = buildHeaderMenu(settings, categories)
  const { visible, more } = splitMenu(items, settings.nav.maxVisible)
  const { ctaLabel, ctaHref } = settings.nav
  const showSearch = settings.modules.blog
  const style = headerStyle(settings)

  const menu = (linkClass: string, className: string) => (
    <nav className={`hidden lg:flex items-center gap-0.5 ${className}`} aria-label="Main">
      {visible.map((item, i) => (
        <BarItem key={`${item.href}-${item.label}`} item={item} onRight={i >= Math.ceil(visible.length / 2)} linkClass={linkClass} />
      ))}
      {more.length > 0 && <MoreItem items={more} linkClass={linkClass} />}
    </nav>
  )
  const searchIcon = (cls: string) =>
    showSearch && (
      <Link prefetch={false} href="/search" aria-label="Search" className={`inline-flex items-center justify-center w-11 h-11 rounded-lg transition-colors ${cls}`}>
        <Search size={19} />
      </Link>
    )
  const cta = (cls: string) =>
    ctaLabel &&
    ctaHref && (
      <Link prefetch={false} href={ctaHref} className={`${cls} ms-2 !min-h-[40px] !py-2`}>
        {ctaLabel}
      </Link>
    )
  const mobile = (burger: string) => <MobileMenu items={items} ctaLabel={ctaLabel} ctaHref={ctaHref} showSearch={showSearch} buttonClassName={burger} />
  const wrap = 'max-w-page mx-auto px-4 sm:px-6 lg:px-8'

  // H3: logo centred on top, menu on its own row underneath.
  if (style === 'h3') {
    return (
      <header className="sticky top-0 z-50 bg-surface-base/95 backdrop-blur border-b-2 border-brand-primary">
        <div className={`${wrap} h-16 lg:h-[72px] flex items-center justify-between lg:justify-center gap-4 relative`}>
          <Logo settings={settings} />
          <div className="hidden lg:flex items-center gap-0.5 absolute end-4 sm:end-6 lg:end-8">
            {searchIcon(quietIcon)}
            {cta('btn btn-accent')}
          </div>
          {mobile('text-text-primary active:bg-surface-hover')}
        </div>
        <div className={`${wrap} hidden lg:block border-t border-surface-border`}>{menu(barLink, 'justify-center h-12')}</div>
      </header>
    )
  }

  // H8: logo and a search box on top, menu in a dark brand bar underneath.
  if (style === 'h8') {
    return (
      <header className="sticky top-0 z-50 bg-surface-base">
        <div className={`${wrap} h-16 flex items-center justify-between gap-6`}>
          <Logo settings={settings} />
          <div className="hidden lg:flex items-center gap-2">
            {showSearch && (
              <Link
                prefetch={false}
                href="/search"
                className="inline-flex items-center gap-2 w-64 min-h-[40px] px-3 rounded-lg border border-surface-border bg-surface-card text-sm text-text-muted hover:border-brand-primary/50 transition-colors"
              >
                <Search size={16} aria-hidden="true" />
                Search guides…
              </Link>
            )}
            {cta('btn btn-accent')}
          </div>
          {mobile('text-text-primary active:bg-surface-hover')}
        </div>
        <div className="hidden lg:block bg-brand-deep">
          <div className={wrap}>{menu(onDarkLink, 'h-12')}</div>
        </div>
      </header>
    )
  }

  const look = LOOKS[style]
  return (
    <header className={look.header}>
      <div className={`${style === 'h9' ? 'max-w-page mx-auto' : wrap}`}>
        <div className={`${look.row} ${style === 'h9' ? 'px-4' : ''} flex items-center justify-between gap-6`}>
          <BrandLogo settings={settings} dark={look.dark} />
          {menu(look.link, look.nav)}
          <div className="hidden lg:flex items-center gap-0.5">
            {searchIcon(look.icon)}
            {cta(look.cta)}
          </div>
          {mobile(look.burger)}
        </div>
      </div>
    </header>
  )
}
