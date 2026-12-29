import React, { useContext, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { X, Plus, Minus, ChevronRight, Download, FileText, Check, Scale, Info } from 'lucide-react'
import { base, paths, imgPath, reference, live } from './data'

export const Store = React.createContext()
export const useSite = () => useContext(Store)
export const urlFor = (p) => '/products/' + p.slug
export const nameOf = (list, id) => list.find((i) => i.id === id)?.name || ''
export const has = (p, k, v) => !v || p[k]?.includes(v)
export function matches(p, v, q) {
  const words = [
    p.name,
    p.description,
    p.specs?.Materials,
    nameOf(v.categories, p.category),
    ...p.industries.map((k) => nameOf(v.industries, k)),
    ...p.applications.map((k) => nameOf(v.applications, k)),
  ]
    .join(' ')
    .toLowerCase()
  return q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((w) => words.includes(w) || words.replace(/[^a-z0-9]/g, '').includes(w.replace(/[^a-z0-9]/g, '')))
}
export function related(p, list) {
  const score = (o) =>
    Number(o.category === p.category) * 10 +
    o.applications.filter((a) => p.applications.includes(a)).length * 3 +
    o.industries.filter((a) => p.industries.includes(a)).length
  return list
    .filter((o) => o.id !== p.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3)
}
export function Photo({ id, alt, className = '', ...rest }) {
  const { db } = useSite(),
    m = db.media.find((x) => x.id === id)
  return (
    <img
      loading="lazy"
      className={className}
      alt={alt || m?.alt || 'Equipment photograph'}
      src={m?.url || imgPath(id)}
      {...rest}
    />
  )
}
export function Credit({ id }) {
  return reference(id) ? (
    <span
      className="credit"
      title="AI-generated reference scene. This does not show an actual Jaguar installation."
    >
      <Info size={14} /> AI reference image
    </span>
  ) : null
}
export function Modal({ title, close, children, wide = false }) {
  const ref = useRef()
  useEffect(() => {
    let el = ref.current
    el.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = prev
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={wide ? 'wide' : ''}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close dialog" onClick={close}>
            <X />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </dialog>
  )
}
export function Reveal({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ y: 12 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  )
}
export function Label({ children }) {
  return <div className="eyebrow">{children}</div>
}
export function SectionTitle({ label, title, children }) {
  return (
    <div className="section-title">
      <div>
        <Label>{label}</Label>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  )
}
export function Select({ label, value, onChange, items, first, required = false, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select {...props} required={required} value={value || ''} onChange={(e) => onChange(e.target.value)}>
        {first != null && <option value="">{first}</option>}
        {items.map((i) => (
          <option key={i.id || i} value={i.id || i}>
            {i.name || i}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Text({ label, value, onChange, area = false, ...rest }) {
  const Tag = area ? 'textarea' : 'input'
  return (
    <label className="field">
      <span>{label}</span>
      <Tag value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
    </label>
  )
}
export function Empty({ title = 'No matches found', children }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children}
    </div>
  )
}
export function FAQ({ items, open }) {
  const [current, set] = useState(open)
  return (
    <div className="faq">
      {items.map((f) => (
        <div key={f.id}>
          <button aria-expanded={current === f.id} onClick={() => set(current === f.id ? '' : f.id)}>
            {f.name}
            {current === f.id ? <Minus /> : <Plus />}
          </button>
          {current === f.id && <p>{f.description}</p>}
        </div>
      ))}
    </div>
  )
}
export const faqSchema = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({
    '@type': 'Question',
    name: f.name,
    acceptedAnswer: { '@type': 'Answer', text: f.description },
  })),
})
export const staticPages = {
  '/': 'Home',
  '/about': 'About Us',
  '/products': 'Product catalogue',
  '/industries': 'Industries',
  '/applications': 'Applications',
  '/resources': 'Resources',
  '/contact': 'Contact Us',
  '/product-finder': 'Smart product finder',
  '/compare': 'Product comparison',
  '/privacy': 'Privacy policy',
  '/terms': 'Terms and conditions',
}
export function Meta({ title, desc, item, kind, faqs, parents = [] }) {
  const { db } = useSite(),
    { pathname } = useLocation()
  const data = db.seo[item?.id || pathname] || {}
  const t =
    data.title || (title || staticPages[pathname] || 'Industrial painting equipment') + ' | Jaguar Equipments'
  const description =
    data.description ||
    desc ||
    item?.description ||
    'Explore ' +
      (title || staticPages[pathname]) +
      ' at Jaguar Equipments, manufacturer of industrial painting, coating and fluid handling equipment.'
  const origin = window.location.origin,
    url = origin + pathname,
    img = db.media.find((m) => m.id === (item?.img || 'logo'))?.url
  let schema = []
  if (pathname === '/')
    schema.push({
      '@type': 'Organization',
      name: 'Jaguar Equipments Private Limited',
      url: base,
      logo: origin + img,
    })
  if (item && kind && !item.custom)
    schema.push({
      '@type': kind,
      [kind === 'Article' ? 'headline' : 'name']: item.name,
      description: item.description,
      image: img?.startsWith('/') ? origin + img : undefined,
      ...(kind === 'Product' ? { brand: { '@type': 'Brand', name: 'Jaguar Equipments' } } : {}),
    })
  if (faqs?.some((f) => !f.custom)) schema.push(faqSchema(faqs.filter((f) => !f.custom)))
  if (pathname !== '/')
    schema.push({
      '@type': 'BreadcrumbList',
      itemListElement: [['Home', '/'], ...parents, [title || staticPages[pathname], pathname]].map(
        ([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + path }),
      ),
    })
  return (
    <Helmet>
      <title>{t}</title>
      <meta name="robots" content="noindex, nofollow" />
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={t} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={kind === 'Article' ? 'article' : 'website'} />
      {img?.startsWith('/') && <meta property="og:image" content={origin + img} />}
      <script type="application/ld+json">
        {JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c')}
      </script>
    </Helmet>
  )
}
export function Crumbs({ title, parents = [] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {parents.map(([name, url]) => (
        <React.Fragment key={url}>
          <ChevronRight />
          <Link to={url}>{name}</Link>
        </React.Fragment>
      ))}
      <ChevronRight />
      <span>{title}</span>
    </nav>
  )
}
export function Intro({ title, desc, children, parents, ...rest }) {
  return (
    <>
      <Meta {...{ title, desc, parents, ...rest }} />
      <div className="intro">
        <div className="wrap">
          <Crumbs {...{ title, parents }} />
          <div className="spread">
            <div>
              <h1>{title}</h1>
              {desc && <p>{desc}</p>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
export function Quote({ p, info = {}, className = 'btn', children = 'Request a Quote' }) {
  const { quote } = useSite()
  return (
    <button
      className={className}
      onClick={() => quote({ product: p?.id, application: p?.applications[0], ...info })}
    >
      {children}
    </button>
  )
}
export function Compare({ p }) {
  const { compare, toggle } = useSite(),
    active = compare.includes(p.id)
  return (
    <button
      className={'compare-btn ' + (active ? 'active' : '')}
      aria-pressed={active}
      onClick={() => toggle(p.id)}
    >
      {active ? <Check /> : <Scale />}
      {active ? 'Added' : 'Compare'}
    </button>
  )
}
export function ProductCard({ p, list = false }) {
  const { v } = useSite()
  return (
    <article className={'product-card ' + (list ? 'row-view' : '')}>
      <Link className="stage" to={urlFor(p)}>
        <Photo id={p.img} alt={p.alt} />
      </Link>
      <div className="prod-copy">
        <small>{nameOf(v.categories, p.category)}</small>
        <h3>
          <Link to={urlFor(p)}>{p.name}</Link>
        </h3>
        {list && <p>{p.description}</p>}
        <div className="facts">
          {Object.entries(p.specs)
            .slice(0, 2)
            .map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
        </div>
        <div className="prod-actions">
          <Link className="btn dark small" to={urlFor(p)}>
            View Details
          </Link>
          <Quote p={p} className="text-link">
            Request Quote
          </Quote>
          <Compare p={p} />
        </div>
      </div>
    </article>
  )
}
export function ProductGrid({ items, list = false, cols = 3 }) {
  return (
    <div className={list ? 'list-grid' : 'cards cols' + cols}>
      {items.map((p) => (
        <ProductCard key={p.id} {...{ p, list }} />
      ))}
    </div>
  )
}
export function Source({ p }) {
  return p.custom || !paths[p.category] ? (
    <small>Demo entry · Verify details with engineering.</small>
  ) : (
    <a href={base + paths[p.category] + '/'} className="text-link" target="_blank" rel="noreferrer">
      Jaguar product source
    </a>
  )
}
export async function exportData(products, filename) {
  const { default: font } = await import(
    '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?inline'
  )
  const { default: license } = await import('@fontsource-variable/inter/LICENSE?raw')
  const typeface = `<style>@font-face{font-family:"Inter Variable";font-style:normal;font-weight:100 900;src:url("${font}") format('woff2')}</style>`

  const escape = (str) => String(str).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const html =
    '<!doctype html><html lang="en"><meta charset="UTF-8"><title>Jaguar Equipments</title>' +
    typeface +
    '<style>body{font:16px/1.6 "Inter Variable",sans-serif;color:#272821;max-width:860px;padding:4%;margin:auto}section{break-inside:avoid;border-top:2px solid #fa6b21;margin-top:24px}h1{font-size:36px}dt{float:left;width:46%;font-weight:bold}dd{margin-left:46%;border-bottom:1px solid #ddd}</style><h1>Jaguar Equipments</h1>Product information • Preview copy. Confirm selections with engineering.' +
    products
      .map(
        (p) =>
          '<section><h2>' +
          escape(p.name) +
          '</h2>' +
          escape(p.description) +
          '<dl>' +
          Object.entries(p.specs)
            .map(([key, val]) => '<dt>' + escape(key) + '</dt><dd>' + escape(val) + '</dd>')
            .join('') +
          '</dl></section>',
      )
      .join('') +
    '<!-- ' +
    license.replaceAll('--', '—') +
    ' -->' +
    '</html>'
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename + '.html'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
export function DownloadCatalogue({ className = 'btn light' }) {
  const { v } = useSite()
  return (
    <button className={className} onClick={() => exportData(v.products, 'Jaguar-Catalogue')}>
      <Download />
      Download Catalogue
    </button>
  )
}
export function DocumentLink({ doc }) {
  const { previewDoc } = useSite()
  return (
    <button className="text-link" onClick={() => previewDoc(doc)}>
      <FileText />
      {doc.name}
    </button>
  )
}
export function DemoVideo({ start = false }) {
  return (
    <div className="video">
      <video
        autoPlay={start}
        poster="/images/spray-preview.webp"
        controls
        muted
        playsInline
        preload="metadata"
        aria-label="Example of an operator spraying a roof surface"
        src="/spray-demo.mp4#t=0.15"
      />
      <small>Spray application demonstration · Jaguar Equipments · 10 seconds, silent</small>
    </div>
  )
}
