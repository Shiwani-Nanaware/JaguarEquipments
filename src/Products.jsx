import React, { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  Search,
  LayoutGrid,
  List,
  Scale,
  Download,
  SlidersHorizontal,
  ZoomIn,
  MessageCircle,
  Check,
  Plus,
  X,
  Compass,
  FileText,
  CheckCircle2,
} from 'lucide-react'
import { motion } from 'framer-motion'
import {
  useSite,
  Photo,
  Meta,
  Quote,
  Compare,
  ProductGrid,
  FAQ,
  Intro,
  DemoVideo,
  DocumentLink,
  DownloadCatalogue,
  Crumbs,
  Modal,
  Empty,
  Text,
  Select,
  SectionTitle,
  Label,
  matches,
  related,
  nameOf,
  urlFor,
  exportData,
  Source,
  Credit,
} from './common'
import { Missing } from './Home'
export function Products() {
  const { v, compare } = useSite(),
    [params, set] = useSearchParams(),
    [list, toggle] = useState(false)
  const q = params.get('q') || '',
    sort = params.get('sort') || 'Featured',
    category = params.get('category'),
    industry = params.get('industry'),
    application = params.get('application')
  function filter(k, val) {
    const p = new URLSearchParams(params)
    if (val) p.set(k, val)
    else p.delete(k)
    set(p, { replace: true, preventScrollReset: true })
  }
  const items = v.products.filter(
    (p) =>
      (!category || category === p.category) &&
      (!industry || p.industries.includes(industry)) &&
      (!application || p.applications.includes(application)) &&
      matches(p, v, q),
  )
  if (sort !== 'Featured') items.sort((a, b) => a.name.localeCompare(b.name) * (sort === 'Name A–Z' ? 1 : -1))
  return (
    <>
      <Intro
        title="Product Catalogue"
        desc="Browse spray machines, coating systems and fluid handling equipment."
      >
        <Link className="btn" to="/product-finder">
          <Compass />
          Smart Product Finder
        </Link>
      </Intro>
      <section className="wrap section catalog">
        <div className="filters">
          <label className="field">
            <span>Search products</span>
            <div className="searchbox">
              <Search />
              <input
                type="search"
                value={q}
                placeholder="Name, model or material"
                onChange={(e) => filter('q', e.target.value)}
              />
            </div>
          </label>
          {['category', 'industry', 'application'].map((k, i) => (
            <Select
              key={k}
              label={['Category', 'Industry', 'Application'][i]}
              first={['All categories', 'All industries', 'All applications'][i]}
              items={v[['categories', 'industries', 'applications'][i]]}
              value={params.get(k)}
              onChange={(val) => filter(k, val)}
            />
          ))}
        </div>
        <div className="spread my-6">
          <div className="flex gap-4 items-center">
            <strong>
              {items.length} product{items.length === 1 ? '' : 's'}
            </strong>
            {params.size > 0 && (
              <button className="text-link" onClick={() => set({})}>
                Clear filters
              </button>
            )}
          </div>
          <div className="tools">
            <Link to="/compare" className="text-link">
              <Scale />
              Compare ({compare.length})
            </Link>
            <select aria-label="Sort products" value={sort} onChange={(e) => filter('sort', e.target.value)}>
              {['Featured', 'Name A–Z', 'Name Z–A'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              aria-pressed={!list}
              className="icon"
              aria-label="Grid view"
              onClick={() => toggle(false)}
            >
              <LayoutGrid />
            </button>
            <button className="icon" aria-pressed={list} aria-label="List view" onClick={() => toggle(true)}>
              <List />
            </button>
          </div>
        </div>
        {items.length ? (
          <ProductGrid {...{ items, list }} />
        ) : (
          <Empty>
            <p>Try a broader search or remove one of your filters.</p>
            <button className="btn dark" onClick={() => set({})}>
              Show All Products
            </button>
          </Empty>
        )}
        <div className="spread mt-10">
          <DownloadCatalogue />
          <Link to="/resources#documents" className="text-link">
            Browse Brochures
          </Link>
        </div>
      </section>
    </>
  )
}
function Gallery({ p }) {
  const [index, set] = useState(0),
    [zoom, show] = useState(false)
  const views = [
    { img: p.img, label: 'Product photo' },
    ...({ pump: ['front', 'side'], flow: ['flowback'], jmix: ['plural'] }[p.img] || []).map((img, i) => ({
      img,
      label: 'Alternate view ' + (i + 1),
    })),
    { img: p.img, label: 'Detail', crop: true },
  ]
  const current = views[index]
  return (
    <div className="gallery">
      <button
        className={'stage ' + (current.crop ? 'crop' : '')}
        aria-label="Zoom product image"
        onClick={() => show(true)}
      >
        <Photo id={current.img} alt={p.alt + ' ' + current.label} loading="eager" />
        <ZoomIn />
        <Credit id={current.img} />
      </button>
      <div className="thumbs">
        {views.map((a, i) => (
          <button
            key={i}
            aria-label={a.label}
            title={a.label}
            className={a.crop ? 'crop' : ''}
            aria-pressed={index === i}
            onClick={() => set(i)}
          >
            <Photo id={a.img} />
          </button>
        ))}
      </div>
      {zoom && (
        <Modal wide title={p.name} close={() => show(false)}>
          <div className={current.crop ? 'zoom crop' : 'zoom'}>
            <Photo id={current.img} alt={p.alt} />
          </div>
          <div className="flex gap-3 justify-center mt-3">
            {views.map((a, i) => (
              <button
                className={'btn small ' + (index === i ? 'dark' : 'light')}
                key={i}
                onClick={() => set(i)}
              >
                {a.label}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}
export function Details({ preview }) {
  const { slug } = useParams(),
    { v, quote } = useSite(),
    p = preview || v.products.find((i) => i.slug === slug)
  if (!p) return <Missing />
  const category = nameOf(v.categories, p.category),
    docs = v.catalogue.filter((d) => d.product === p.id),
    parents = [['Products', '/products']]
  const faqs = [
    { id: 'use', name: 'What is the ' + p.name + ' used for?', description: p.description, custom: p.custom },
    ...v.faqs.filter((f) => !f.category || f.category === p.category),
  ]
  return (
    <>
      <Meta title={p.name + ' – ' + category} item={p} kind="Product" faqs={faqs} parents={parents} />
      <div className="wrap">
        <Crumbs title={p.name} parents={parents} />
        <div className="detail split">
          <Gallery key={p.id} p={p} />
          <div>
            <Link className="text-link" to={'/products?category=' + p.category}>
              {category}
            </Link>
            <h1>{p.name}</h1>
            <p>{p.description}</p>
            <h3>Key features</h3>
            <ul className="features">
              {p.features.map((f, i) => (
                <li key={i}>
                  <Check />
                  {f}
                </li>
              ))}
            </ul>
            {!preview && (
              <div className="flex gap-3 items-center flex-wrap my-6">
                <Quote p={p} />
                <button
                  className="btn light"
                  onClick={() =>
                    quote({ product: p.id, application: p.applications[0], channel: 'WhatsApp' })
                  }
                >
                  <MessageCircle />
                  WhatsApp Enquiry
                </button>
                <Compare p={p} />
              </div>
            )}
            <div className="flex flex-wrap gap-5">
              {docs.map((d) => (
                <DocumentLink doc={d} key={d.id} />
              ))}
              <button className="text-link" onClick={() => exportData([p], p.slug + '-datasheet')}>
                <Download />
                Download Datasheet
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="pale">
        <section className="wrap section split specs">
          <div>
            <Label>Product data</Label>
            <h2>Technical Specifications</h2>
            <table>
              <tbody>
                {Object.entries(p.specs).map(([key, val]) => (
                  <tr key={key}>
                    <th>{key}</th>
                    <td>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Source p={p} />
          </div>
          <div>
            {[
              ['Applications', 'applications', 'application'],
              ['Industries served', 'industries', 'industry'],
            ].map(([t, k, field]) => (
              <div className="mb-7" key={t}>
                <h3>{t}</h3>
                <div className="tags">
                  {v[k]
                    .filter((i) => p[k].includes(i.id))
                    .map((i) => (
                      <Link key={i.id} to={'/products?' + field + '=' + i.id}>
                        {i.name}
                      </Link>
                    ))}
                </div>
              </div>
            ))}
            <p>
              Confirm compatibility, dimensions and operating limits for your configuration with an engineer.
            </p>
            <DownloadCatalogue className="btn light mt-5" />
          </div>
        </section>
      </div>
      {!preview && (
        <>
          <section className="wrap section split">
            <div>
              <h2>Product FAQs</h2>
              <FAQ items={faqs} />
            </div>
            <div>
              <h3 className="mb-4">Spray application in action</h3>
              <DemoVideo />
              <p className="text-sm mt-3">
                General application footage. A {p.name} video requires client approval.
              </p>
            </div>
          </section>
          <section className="pale">
            <div className="wrap section">
              <SectionTitle label="Other options" title="Related Products" />
              <ProductGrid items={related(p, v.products)} />
            </div>
          </section>
        </>
      )}
    </>
  )
}
export function Comparison() {
  const { v, compare, toggle, clear } = useSite(),
    items = compare.map((k) => v.products.find((i) => i.id === k)).filter(Boolean)
  const keys = [...new Set(items.flatMap((p) => Object.keys(p.specs)))]
  return (
    <>
      <Intro
        title="Compare Products"
        desc="Select up to three machines to review specifications side by side."
      >
        <Link className="btn dark" to="/products">
          Browse Products
        </Link>
      </Intro>
      <section className="section wrap">
        <div className="spread mb-7">
          {items.length < 3 && (
            <Select
              label="Add product"
              value=""
              onChange={(id) => id && toggle(id)}
              items={v.products.filter((p) => !compare.includes(p.id))}
              first="Choose a machine"
            />
          )}
          {items.length > 0 && (
            <button className="text-link" onClick={clear}>
              Clear comparison
            </button>
          )}
        </div>
        {!items.length ? (
          <Empty title="Start a comparison">
            <p>Use the selector above, or choose Compare on any product.</p>
            <Link to="/products" className="btn dark">
              Explore Products
            </Link>
          </Empty>
        ) : (
          <motion.div
            className="scroll-x"
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            key={compare.join()}
          >
            <table className="comparison">
              <thead>
                <tr>
                  <th>Equipment</th>
                  {items.map((p) => (
                    <th key={p.id}>
                      <button className="icon" aria-label={'Remove ' + p.name} onClick={() => toggle(p.id)}>
                        <X />
                      </button>
                      <Link to={urlFor(p)}>
                        <Photo id={p.img} />
                        {p.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {['Category', ...keys, 'Applications', 'Enquiry'].map((key) => (
                  <tr key={key}>
                    <th>{key}</th>
                    {items.map((p) => (
                      <td key={p.id}>
                        {key === 'Category' ? (
                          nameOf(v.categories, p.category)
                        ) : key === 'Applications' ? (
                          p.applications
                            .map((i) => nameOf(v.applications, i))
                            .filter(Boolean)
                            .join(', ')
                        ) : key === 'Enquiry' ? (
                          <Quote p={p} className="btn small" />
                        ) : (
                          p.specs[key] || '—'
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
        <p className="mt-6">
          A dash means the value is unavailable or does not apply. Free flow and output at working pressure
          are different measurements.
        </p>
        <Link className="text-link mt-3" to="/resources">
          Read selection guides
        </Link>
      </section>
    </>
  )
}
const options = {
  surface: ['Structural steel', 'Walls and ceilings', 'Wood', 'Road surface', 'Pipes', 'Components'],
  material: [
    'Paint or primer',
    'Epoxy or polyurethane',
    'Putty or texture',
    'Sealant or adhesive',
    'Two-component coating',
    'Unsure',
  ],
  volume: ['Occasional projects', 'Daily production', 'Continuous line'],
  preference: ['Pneumatic', 'Electric', 'Automatic', 'Engine-driven', 'No preference'],
}
const prompts = {
  industry: 'Industry',
  application: 'Painting application',
  surface: 'Surface type',
  material: 'Coating material',
  volume: 'Production requirement',
  preference: 'Preferred equipment type',
}
function score(p, form) {
  const hits = (value, groups) => groups[options[value].indexOf(form[value])]?.includes(p.category)
  return (
    (p.applications.includes(form.application) ? 15 : 0) +
    (p.industries.includes(form.industry) ? 4 : 0) +
    (hits('surface', [
      ['pneumatic', 'plural'],
      ['electric', 'putty'],
      ['electric', 'transfer'],
      ['road'],
      ['automatic', 'plural'],
      ['guns', 'dispensing', 'automatic'],
    ])
      ? 4
      : 0) +
    (hits('material', [
      ['electric', 'pneumatic', 'automatic'],
      ['plural', 'pneumatic'],
      ['putty'],
      ['dispensing'],
      ['plural'],
    ])
      ? 8
      : 0) +
    (hits('volume', [
      ['electric'],
      ['pneumatic', 'electric', 'road', 'putty'],
      ['automatic', 'transfer', 'process', 'dispensing'],
    ])
      ? 2
      : 0) +
    (hits('preference', [['pneumatic', 'transfer'], ['electric', 'putty'], ['automatic'], ['road']]) ? 5 : 0)
  )
}
export function Finder() {
  const { v } = useSite(),
    [form, set] = useState({}),
    [result, show] = useState(false)
  const ranked = [...v.products].sort((a, b) => score(b, form) - score(a, form)),
    picks = ranked
      .filter(
        (p, i) =>
          p.applications.includes(form.application) &&
          ranked.findIndex((x) => x.category === p.category && x.applications.includes(form.application)) ===
            i,
      )
      .slice(0, 3)
  const extra = Object.keys(options)
    .map((k) => prompts[k] + ' — ' + form[k])
    .join('\n')
  return (
    <>
      <Intro
        title="Smart Product Finder"
        desc="Describe your project to find equipment categories worth reviewing with an engineer."
      />
      <section className="wrap section">
        <div className="split finder">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              show(true)
              if (window.innerWidth <= 1080)
                requestAnimationFrame(() =>
                  document.querySelector('.finder-result')?.scrollIntoView({ block: 'center' }),
                )
            }}
          >
            <Label>Project requirements</Label>
            <h2>What are you coating?</h2>
            <div className="form-grid">
              {Object.entries(prompts).map(([key, label]) => (
                <Select
                  key={key}
                  label={label}
                  required
                  first="Select an option"
                  items={options[key] || v[key === 'industry' ? 'industries' : 'applications']}
                  value={form[key]}
                  onChange={(value) => {
                    show(false)
                    set({ ...form, [key]: value })
                  }}
                />
              ))}
            </div>
            <div className="flex gap-6 mt-6">
              <button className="btn">Find Equipment</button>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  set({})
                  show(false)
                }}
              >
                Start over
              </button>
            </div>
          </form>
          <div className="finder-result" aria-live="polite">
            {result ? (
              <>
                <Label>Preliminary matches</Label>
                <h2>{picks.length ? 'Suggested equipment' : 'Engineering review needed'}</h2>
                {picks.map((p) => (
                  <Link className="mini-product" key={p.id} to={urlFor(p)}>
                    <Photo id={p.img} />
                    <div>
                      <strong>{nameOf(v.categories, p.category)}</strong>
                      <p>{p.name}</p>
                    </div>
                  </Link>
                ))}
                <p>
                  These demo rules rank equipment for your application. An engineer must verify material,
                  power and production requirements.
                </p>
                <Quote className="btn dark" info={{ ...form, product: picks[0]?.id, message: extra }}>
                  Request Consultation
                </Quote>
              </>
            ) : (
              <>
                <Compass size={50} />
                <h2>Selection guide</h2>
                <p>
                  Start with the main task. The finder matches the application first, then ranks options using
                  your industry, surface, material, workload and preferred drive.
                </p>
                <p>For a coating with a separate hardener, choose “Two-component coating”.</p>
                <strong>{Object.values(form).filter(Boolean).length} of 6 details selected</strong>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
