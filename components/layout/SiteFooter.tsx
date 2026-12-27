import Link from 'next/link'
import Logo from './Logo'
import SocialIcon from '@/components/ui/SocialIcon'
import { buildFooterColumns, socialLinks, type MenuItem } from '@/lib/nav'
import type { NavCategory, SiteSettings } from '@/sanity/types'

interface Props {
  settings: SiteSettings
  categories: NavCategory[]
}

// Static strings so Tailwind can see every class. 1 brand block + up to 4 link columns.
const GRID: Record<number, string> = {
  0: 'lg:grid-cols-1',
  1: 'lg:grid-cols-[1.6fr_1fr]',
  2: 'lg:grid-cols-[1.6fr_1fr_1fr]',
  3: 'lg:grid-cols-[1.7fr_1fr_1fr_1fr]',
  4: 'lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]',
}

// Brand block last (F6): link columns first, logo on the right.
const GRID_END: Record<number, string> = {
  0: 'lg:grid-cols-1',
  1: 'lg:grid-cols-[1fr_1.6fr]',
  2: 'lg:grid-cols-[1fr_1fr_1.6fr]',
  3: 'lg:grid-cols-[1fr_1fr_1fr_1.7fr]',
  4: 'lg:grid-cols-[1fr_1fr_1fr_1fr_1.6fr]',
}

const DEFAULT_DISCLOSURE =
  'Disclosure: This site may contain affiliate links. We may earn a commission if you make a purchase through these links at no extra cost to you.'

function FooterLink({ item, className }: { item: MenuItem; className: string }) {
  const external = /^https?:\/\//i.test(item.href) || item.href.startsWith('mailto:')
  const inner = (
    <>
      {item.icon && <span aria-hidden="true" className="w-5 shrink-0 text-center text-[15px] leading-none">{item.icon}</span>}
      <span>{item.label}</span>
    </>
  )
  return external || item.newTab ? (
    <a href={item.href} {...(item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={className}>
      {inner}
    </a>
  ) : (
    <Link prefetch={false} href={item.href} className={className}>
      {inner}
    </Link>
  )
}


export type FooterLayout = 'current' | 'f1' | 'f3' | 'f5' | 'f6' | 'f7' | 'f8' | 'f9' | 'f10'

interface Colours {
  wrap: string
  heading: string
  body: string
  link: string
  social: string
  rule: string
  small: string
  dark?: boolean
}

const WHITE: Colours = {
  wrap: 'bg-surface-card text-text-primary border-t border-surface-border',
  heading: 'text-text-primary',
  body: 'text-text-primary/80',
  link: 'text-text-primary/80 hover:text-brand-primary',
  social: 'bg-surface-base border border-surface-border text-text-muted hover:text-brand-primary hover:border-brand-primary/40',
  rule: 'border-surface-border',
  small: 'text-text-primary/75',
}
const SOFT: Colours = {
  wrap: 'bg-brand-soft text-text-primary',
  heading: 'text-text-primary',
  body: 'text-text-primary/80',
  link: 'text-text-primary/80 hover:text-brand-primary',
  social: 'bg-surface-card border border-brand-primary/15 text-text-muted hover:text-brand-primary',
  rule: 'border-brand-primary/20',
  small: 'text-text-primary/75',
}
const DARK: Colours = {
  wrap: 'bg-brand-deep text-on-primary',
  heading: 'text-on-primary',
  body: 'text-on-primary/85',
  link: 'text-on-primary/90 hover:text-on-primary hover:underline underline-offset-4',
  social: 'bg-on-primary/10 text-on-primary hover:bg-on-primary/20',
  rule: 'border-on-primary/15',
  small: 'text-on-primary/75',
  dark: true,
}

// How each layout is put together. Static strings so Tailwind can see every class.
const LAYOUTS: Record<Exclude<FooterLayout, 'current'>, { colours: Colours; kind: 'columns' | 'centred' | 'split'; extra?: string }> = {
  f1: { colours: WHITE, kind: 'columns' },
  f3: { colours: WHITE, kind: 'centred' },
  f5: { colours: SOFT, kind: 'columns' },
  f6: { colours: WHITE, kind: 'columns', extra: 'border-t-4 border-t-accent' },
  f7: { colours: WHITE, kind: 'split' },
  f8: { colours: DARK, kind: 'centred' },
  f9: { colours: SOFT, kind: 'columns' },
  f10: { colours: WHITE, kind: 'columns' },
}

function FooterLogo({ settings, dark }: { settings: SiteSettings; dark?: boolean }) {
  if (!dark) return <Logo settings={settings} />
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

function StyledFooter({ settings, categories, layout }: Props & { layout: Exclude<FooterLayout, 'current'> }) {
  const { colours: t, kind, extra = '' } = LAYOUTS[layout]
  const columns = buildFooterColumns(settings, categories)
  const social = socialLinks(settings)
  const year = new Date().getFullYear()
  const copyright = settings.footer.copyright?.trim() || `© ${year} ${settings.siteName}. All rights reserved.`
  const blurb = settings.footer.blurb?.trim() || settings.tagline
  const showAffiliate = settings.modules.affiliate || settings.modules.offers
  const disclosure = settings.footer.disclosure?.trim() || (showAffiliate ? DEFAULT_DISCLOSURE : '')
  const showAmazonNotice = settings.modules.affiliate && Boolean(settings.affiliate.amazonTag)
  const centred = kind === 'centred'
  const wrap = 'max-w-page mx-auto px-4 sm:px-6 lg:px-8'

  // Every link from every column on one row, without repeats (for the centred and split layouts).
  const seen = new Set<string>()
  const flat = columns.flatMap((c) => c.links).filter((l) => (seen.has(l.href) ? false : (seen.add(l.href), true)))

  const socialList = social.length > 0 && (
    <ul className={`mt-5 flex flex-wrap gap-3 ${centred ? 'justify-center' : ''}`}>
      {social.map((s) => (
        <li key={s.key}>
          <a href={s.href} target="_blank" rel="noopener noreferrer me" aria-label={s.label} className={`inline-flex items-center justify-center w-11 h-11 rounded-full transition-colors ${t.social}`}>
            <SocialIcon name={s.key} size={19} />
          </a>
        </li>
      ))}
    </ul>
  )

  const notices = (disclosure || showAmazonNotice) && (
    <div className={`text-xs leading-relaxed space-y-1 ${centred ? 'max-w-2xl mx-auto' : 'md:max-w-xl md:text-end'}`}>
      {showAmazonNotice && <p>As an Amazon Associate we earn from qualifying purchases.</p>}
      {disclosure && <p>{disclosure}</p>}
    </div>
  )

  const linkRow = (
    <nav aria-label="Footer">
      <ul className={`flex flex-wrap gap-x-5 gap-y-1 ${centred ? 'justify-center' : 'lg:justify-end'}`}>
        {flat.map((l) => (
          <li key={`${l.href}-${l.label}`}>
            <FooterLink item={l} className={`inline-flex items-center gap-2 min-h-[40px] text-[15px] transition-colors ${t.link}`} />
          </li>
        ))}
      </ul>
    </nav>
  )

  if (kind === 'centred') {
    return (
      <footer className={`mt-16 ${t.wrap} ${extra}`}>
        <div className={`${wrap} pt-12 pb-8 text-center`}>
          <FooterLogo settings={settings} dark={t.dark} />
          {blurb && <p className={`mt-3 text-[15px] leading-relaxed max-w-xl mx-auto ${t.body}`}>{blurb}</p>}
          <div className="mt-6">{linkRow}</div>
          {socialList}
          <div className={`mt-8 pt-6 border-t ${t.rule} space-y-3 text-sm ${t.small}`}>
            <p>{copyright}</p>
            {notices}
          </div>
        </div>
      </footer>
    )
  }

  if (kind === 'split') {
    return (
      <footer className={`mt-16 ${t.wrap} ${extra}`}>
        <div className={`${wrap} pt-10 pb-8`}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="lg:max-w-sm">
              <FooterLogo settings={settings} dark={t.dark} />
              {blurb && <p className={`mt-3 text-[15px] leading-relaxed ${t.body}`}>{blurb}</p>}
              {socialList}
            </div>
            <div className="lg:flex-1">{linkRow}</div>
          </div>
          <div className={`mt-8 pt-6 border-t ${t.rule} flex flex-col gap-3 md:flex-row md:items-start md:justify-between text-sm ${t.small}`}>
            <p className="md:pt-0.5">{copyright}</p>
            {notices}
          </div>
        </div>
      </footer>
    )
  }

  // Column layouts: f1 (white), f5 (soft tint), f6 (accent line, brand block on the right), f9 (rounded card), f10 (dark strip).
  const brandBlock = (
    <div className={`sm:col-span-2 lg:col-span-1 ${layout === 'f6' ? 'lg:order-last lg:text-end lg:ps-8' : 'lg:pe-8'}`}>
      <FooterLogo settings={settings} dark={t.dark} />
      {blurb && <p className={`mt-4 text-[15px] leading-relaxed max-w-md ${layout === 'f6' ? 'lg:ms-auto' : ''} ${t.body}`}>{blurb}</p>}
      {socialList}
    </div>
  )
  const grid = (
    <div className={`grid gap-10 sm:grid-cols-2 ${layout === 'f6' ? GRID_END[Math.min(columns.length, 4)] : GRID[Math.min(columns.length, 4)]}`}>
      {brandBlock}
      {columns.map((col) => (
        <nav key={col.title} aria-label={col.title}>
          <p className={`font-heading text-lg font-bold mb-4 ${t.heading}`}>{col.title}</p>
          <ul className="space-y-1">
            {col.links.map((l) => (
              <li key={`${l.href}-${l.label}`}>
                <FooterLink item={l} className={`inline-flex items-center gap-2 min-h-[40px] text-[15px] transition-colors ${t.link}`} />
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  )

  if (layout === 'f9') {
    return (
      <footer className="mt-16">
        <div className={`${wrap} pb-6`}>
          <div className={`rounded-2xl ${t.wrap} px-6 sm:px-8 pt-10 pb-8`}>{grid}</div>
          <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-start md:justify-between text-sm text-text-muted">
            <p className="md:pt-0.5">{copyright}</p>
            {notices}
          </div>
        </div>
      </footer>
    )
  }

  if (layout === 'f10') {
    return (
      <footer className={`mt-16 ${t.wrap}`}>
        <div className={`${wrap} pt-12 pb-10`}>{grid}</div>
        <div className={DARK.wrap}>
          <div className={`${wrap} py-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between text-sm ${DARK.small}`}>
            <p className="md:pt-0.5">{copyright}</p>
            {notices}
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className={`mt-16 ${t.wrap} ${extra}`}>
      <div className={`${wrap} pt-12 pb-8`}>
        {grid}
        <div className={`mt-10 pt-6 border-t ${t.rule} text-sm ${t.small} ${layout === 'f1' ? 'text-center space-y-3' : 'flex flex-col gap-3 md:flex-row md:items-start md:justify-between'}`}>
          <p className="md:pt-0.5">{copyright}</p>
          {layout === 'f1' ? notices && <div className="max-w-2xl mx-auto text-xs leading-relaxed space-y-1">{showAmazonNotice && <p>As an Amazon Associate we earn from qualifying purchases.</p>}{disclosure && <p>{disclosure}</p>}</div> : notices}
        </div>
      </div>
    </footer>
  )
}

export default function SiteFooter({ settings, categories }: Props) {
  const layout = settings.footer.layout
  if (layout && layout !== 'current' && layout in LAYOUTS) return <StyledFooter settings={settings} categories={categories} layout={layout} />
  const brand = settings.footer.style !== 'light'
  const columns = buildFooterColumns(settings, categories)
  const social = socialLinks(settings)
  const year = new Date().getFullYear()
  const copyright = settings.footer.copyright?.trim() || `© ${year} ${settings.siteName}. All rights reserved.`
  const blurb = settings.footer.blurb?.trim() || settings.tagline
  const showAffiliate = settings.modules.affiliate || settings.modules.offers
  const disclosure = settings.footer.disclosure?.trim() || (showAffiliate ? DEFAULT_DISCLOSURE : '')
  const showAmazonNotice = settings.modules.affiliate && Boolean(settings.affiliate.amazonTag)

  // Two colour sets: the brand-colour footer (white text) or the quiet light one.
  const t = brand
    ? {
        wrap: 'bg-brand-primary text-on-primary',
        heading: 'text-on-primary',
        body: 'text-on-primary/85',
        link: 'text-on-primary/90 hover:text-on-primary hover:underline underline-offset-4',
        social: 'bg-on-primary/10 text-on-primary hover:bg-on-primary/20',
        rule: 'border-on-primary/15',
        small: 'text-on-primary/70',
      }
    : {
        wrap: 'bg-[rgb(var(--footer-tint))] text-text-primary border-t border-[rgb(var(--footer-border))]',
        heading: 'text-text-primary',
        body: 'text-text-primary/80',
        link: 'text-text-primary/80 hover:text-brand-primary',
        social: 'bg-surface-card border border-surface-border text-text-muted hover:text-brand-primary hover:border-brand-primary/40',
        rule: 'border-[rgb(var(--footer-border))]',
        small: 'text-text-primary/75',
      }

  return (
    <footer className={`mt-16 ${t.wrap}`}>
      <div className="max-w-page mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className={`grid gap-10 sm:grid-cols-2 ${GRID[Math.min(columns.length, 4)]}`}>
          <div className="sm:col-span-2 lg:col-span-1 lg:pe-8">
            <div className={brand ? '[&_span]:!text-on-primary' : ''}>
              <Logo settings={settings} />
            </div>
            {blurb && <p className={`mt-4 text-[15px] leading-relaxed max-w-md ${t.body}`}>{blurb}</p>}
            {social.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-3">
                {social.map((s) => (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer me"
                      aria-label={s.label}
                      className={`inline-flex items-center justify-center w-11 h-11 rounded-full transition-colors ${t.social}`}
                    >
                      <SocialIcon name={s.key} size={19} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className={`font-heading text-lg font-bold mb-4 ${t.heading}`}>{col.title}</p>
              <ul className="space-y-1">
                {col.links.map((l) => (
                  <li key={`${l.href}-${l.label}`}>
                    <FooterLink item={l} className={`inline-flex items-center gap-2 min-h-[40px] text-[15px] transition-colors ${t.link}`} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className={`mt-10 pt-6 border-t ${t.rule} flex flex-col gap-3 md:flex-row md:items-start md:justify-between text-sm ${t.small}`}>
          <p className="md:pt-0.5">{copyright}</p>
          {(disclosure || showAmazonNotice) && (
            <div className="md:max-w-xl md:text-end text-xs leading-relaxed space-y-1">
              {showAmazonNotice && <p>As an Amazon Associate we earn from qualifying purchases.</p>}
              {disclosure && <p>{disclosure}</p>}
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}
