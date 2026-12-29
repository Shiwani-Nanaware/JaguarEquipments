import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  LayoutDashboard,
  Package,
  Layers3,
  Factory,
  Building2,
  Settings2,
  Images,
  BookOpen,
  CircleHelp,
  Quote,
  Inbox,
  Files,
  Search,
  MessagesSquare,
  Settings,
  Users,
  Globe2,
  Plus,
  Pencil,
  Eye,
  Trash2,
  Check,
  X,
  Menu,
  FileText,
  Upload,
  Download,
  Save,
  ChartNoAxesCombined,
  MousePointerClick,
  PanelTop,
  Monitor,
  BookMarked,
  ImageIcon,
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from 'recharts'
import {
  useSite,
  Photo,
  Modal,
  Select,
  Text,
  Empty,
  nameOf,
  staticPages,
  faqSchema,
  urlFor,
  Credit,
} from './common'
import { Details } from './Products'
import { slugify, live, base } from './data'
import './admin.css'
import SourceDownload from './SourceDownload'
const modules = {
  dashboard: ['Dashboard', LayoutDashboard],
  products: ['Products', Package, 'Product'],
  categories: ['Product Categories', Layers3, 'Category'],
  industries: ['Industries', Factory, 'Industry'],
  applications: ['Applications', Settings2, 'Application'],
  clients: ['Clients', Building2, 'Client'],
  media: ['Media Library', Images, 'Image'],
  blogs: ['Blogs', BookOpen, 'Article'],
  faqs: ['FAQs', CircleHelp, 'FAQ'],
  testimonials: ['Testimonials', Quote, 'Testimonial'],
  enquiries: ['Enquiries', Inbox, 'Enquiry'],
  catalogue: ['Catalogue Management', Files, 'Brochure'],
  seo: ['SEO Management', Search],
  aeo: ['AEO Management', MessagesSquare],
  settings: ['Website Settings', Settings],
  users: ['User Management', Users, 'User'],
}
const dashboardPath = (k) => (k === 'dashboard' ? '/admin' : '/admin/' + k)
const id = () => Math.random().toString(36).slice(2, 11)
function replace(list, obj) {
  return list.some((x) => x.id === obj.id) ? list.map((x) => (x.id === obj.id ? obj : x)) : [obj, ...list]
}
function Status({ status }) {
  return <span className={'status ' + status}>{status}</span>
}
function Overview() {
  const { db, v, paused } = useSite()
  const color = '#ce4a22'
  const [period, set] = useState('7 days'),
    n = db.enquiries.filter((i) => i.status === 'New').length
  const trend = (period === '7 days' ? [8, 13, 11, 17, 15, 20, 18] : [31, 39, 43, 37, 52, 46, 59]).map(
    (num, i) => ({
      label:
        period === '7 days' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] : 'Day ' + (i * 4 + 1),
      Enquiries: num + (i === 6 ? db.enquiries.length - 3 : 0),
    }),
  )
  const views = v.products.slice(0, 5).map((p, i) => ({
    name: p.name.split(' ').slice(0, 2).join(' ').slice(0, 17),
    Views: [894, 725, 637, 471, 382][i],
  }))
  const score = Math.round(
    (v.products.filter((i) => i.alt && i.description && i.slug).length / Math.max(v.products.length, 1)) *
      100,
  )
  return (
    <>
      <div className="metrics">
        {[
          ['Total products', db.products.length, Package, 'products'],
          ['Categories', db.categories.length, Layers3, 'categories'],
          ['New enquiries', n, Inbox, 'enquiries'],
          ['Published blogs', v.blogs.length, BookOpen, 'blogs'],
        ].map(([t, val, I, k]) => (
          <Link to={dashboardPath(k)} key={k}>
            <div>
              <span>{t}</span>
              <b>{val}</b>
            </div>
            <I />
          </Link>
        ))}
      </div>
      <div className="charts">
        <div className="panel">
          <div className="spread">
            <h3>Enquiry trends</h3>
            <select aria-label="Enquiry period" value={period} onChange={(e) => set(e.target.value)}>
              <option>7 days</option>
              <option>28 days</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trend} margin={{ top: 20, left: -25, bottom: 0, right: 15 }}>
              <defs>
                <linearGradient id="fill" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />
              <Area
                dataKey="Enquiries"
                type="monotone"
                isAnimationActive={!paused}
                stroke={color}
                fill="url(#fill)"
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h3>Most viewed products</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart layout="vertical" data={views}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" width={113} type="category" axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar
                isAnimationActive={!paused}
                dataKey="Views"
                fill="#43352f"
                barSize={17}
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="panel quick-metrics">
        {[
          [Globe2, 'Website visits', '12,486'],
          [MousePointerClick, 'Product views', '5,720'],
          [ChartNoAxesCombined, 'Product SEO readiness', score + '%'],
        ].map(([I, name, val]) => (
          <div key={name}>
            <I />
            <span>{name}</span>
            <strong>{val}</strong>
          </div>
        ))}
      </div>
      <div className="panel">
        <div className="spread">
          <h3>Recent enquiries</h3>
          <Link className="text-link" to="/admin/enquiries">
            Manage Enquiries
          </Link>
        </div>
        <div className="scroll-x">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Product</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {db.enquiries.slice(0, 5).map((e) => (
                <tr key={e.id}>
                  <td>{e.name}</td>
                  <td>{e.product}</td>
                  <td>{e.date}</td>
                  <td>
                    <Status status={e.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
function CheckList({ label, items, value, onChange }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="checks">
        {items.map((i) => (
          <label key={i.id}>
            <input
              type="checkbox"
              checked={value.includes(i.id)}
              onChange={() =>
                onChange(value.includes(i.id) ? value.filter((k) => k !== i.id) : [...value, i.id])
              }
            />
            {i.name}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
async function prepare(file) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 12000000)
    throw Error('Select a PNG, WebP or JPG up to 12 MB.')
  const image = await createImageBitmap(file)
  function resize(size) {
    const scale = Math.min(1, size / Math.max(image.width, image.height)),
      canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.82)
  }
  const url = resize(1050),
    thumb = resize(190),
    name = slugify(file.name.replace(/\.[^.]*$/, '')) || 'equipment'
  image.close()
  return {
    id: id(),
    name: name + '.webp',
    alt: name.replaceAll('-', ' '),
    size: Math.round((url.length * 0.75) / 1024) || 1,
    url,
    thumb,
    type: 'Uploaded',
    original: Math.ceil(file.size / 1024),
  }
}
function Editor({ kind, initial, close }) {
  const { db, save } = useSite(),
    [draft, set] = useState(initial),
    [upload, image] = useState(null),
    [error, warn] = useState(''),
    [busy, working] = useState(false)
  const [specs, change] = useState(Object.entries(draft.specs || {}))
  const product = kind === 'products',
    article = kind === 'blogs',
    media = kind === 'media',
    file = kind === 'catalogue',
    user = kind === 'users',
    question = kind === 'faqs',
    client = kind === 'clients',
    isNew = !db[kind].some((i) => i.id === draft.id),
    illustrated = product || article || ['categories', 'industries', 'applications'].includes(kind)
  const field = (k) => ({ value: draft[k], onChange: (val) => set({ ...draft, [k]: val }) })
  const selected = db.media.find((i) => i.id === draft.img) || upload
  async function readImage(e) {
    const f = e.target.files?.[0]
    if (!f) return
    warn('')
    working(true)
    try {
      const photo = await prepare(f)
      if (client) set((current) => ({ ...current, url: photo.url }))
      else if (media) set({ ...photo, id: draft.id })
      else {
        image(photo)
        set({ ...draft, img: photo.id, alt: draft.name || photo.alt })
      }
    } catch (e) {
      warn(e.message)
    } finally {
      working(false)
    }
  }
  async function readDoc(e) {
    const f = e.target.files[0]
    if (!f) return
    warn('')
    if (f.size > 1700000 || f.type !== 'application/pdf') {
      warn('Use a PDF under 1.7 MB for this browser demo.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      set({ ...draft, url: reader.result, name: draft.name || f.name })
      working(false)
    }
    reader.onerror = () => {
      working(false)
      warn('Unable to read PDF.')
    }
    working(true)
    reader.readAsDataURL(f)
  }
  function submit(e) {
    e.preventDefault()
    warn('')
    let next = { ...db },
      obj = { ...draft, name: draft.name.trim(), custom: true }
    if (!obj.name) return warn('Enter a name or question.')
    if (client) {
      if (!obj.url) return warn('Upload a client logo.')
      if (db.clients.some((c) => c.id !== obj.id && c.name.trim().toLowerCase() === obj.name.toLowerCase()))
        return warn('This client is already listed.')
      obj.order = Number(obj.order)
    }
    if ((file || media) && !obj.url) return warn('Select a file first.')
    if (illustrated && !obj.img) return warn('Choose an image or upload one.')
    if (product || article) {
      obj.slug = slugify(obj.slug || obj.name)
      if (!obj.slug || db[kind].some((x) => x.slug === obj.slug && x.id !== obj.id))
        return warn('Choose a unique URL slug.')
    }
    if (product) {
      obj.specs = Object.fromEntries(specs.filter(([k, v]) => k.trim() && v.trim()))
      obj.features = obj.features.map((s) => s.trim()).filter(Boolean)
      if (!obj.features.length) return warn('Add at least one feature.')
      if (!Object.keys(obj.specs).length) return warn('Add at least one specification.')
      if (!obj.alt) obj.alt = obj.name + ' ' + nameOf(db.categories, obj.category)
    }
    if (upload && upload.id === obj.img)
      next.media = replace(db.media, { ...upload, alt: obj.alt || upload.alt })
    next[kind] = replace(db[kind], obj)
    if (media) next.products = db.products.map((p) => (p.img === obj.id ? { ...p, alt: obj.alt } : p))
    if (save(next, 'Changes saved on this device')) close()
    else warn('Browser storage is full. Reduce the file size and try again.')
  }
  const changeSpec = (i, j, val) =>
    change(specs.map((row, r) => (r === i ? row.map((s, c) => (j === c ? val : s)) : row)))
  return (
    <Modal wide={product} title={(isNew ? 'Add ' : 'Edit ') + modules[kind][2]} close={close}>
      <form className="editor" onSubmit={submit}>
        {media && (
          <>
            <label className="field">
              Upload image
              <input type="file" accept="image/png,image/webp,image/jpeg" onChange={readImage} />
            </label>
            {draft.url && (
              <div className="file-info">
                <img src={draft.thumb || draft.url} alt={draft.alt} />
                <div>
                  <b>WebP · {draft.size} KB</b>
                  <p>
                    {draft.original
                      ? 'Original ' + draft.original + ' KB · Thumbnail created'
                      : 'Optimised for web'}
                  </p>
                  <small>Filename and alt text are suggested locally. Editorial approval is manual.</small>
                </div>
              </div>
            )}
          </>
        )}
        <div className="form-grid">
          <Text
            label={
              question
                ? 'Question'
                : media
                  ? 'Suggested filename'
                  : product
                    ? 'Product name / model'
                    : article
                      ? 'Article title'
                      : 'Name'
            }
            required
            {...field('name')}
          />
          {!media && (
            <Select
              label="Status"
              items={user ? ['Active', 'Inactive'] : ['Draft', 'Preview', 'Published']}
              {...field('status')}
            />
          )}
          {media && <Text label="Alternative text" {...field('alt')} required />}
          {(product || question) && (
            <Select
              label="Product category"
              required={product}
              first={product ? 'Select a category' : 'General question'}
              items={db.categories}
              {...field('category')}
            />
          )}
          {(product || article) && (
            <Text label="URL slug" placeholder={slugify(draft.name)} {...field('slug')} />
          )}
          {article && <Text label="Topic" required {...field('topic')} />}
          {user && (
            <>
              <Text type="email" label="Demo email" required {...field('email')} />
              <Select label="Role" items={['Administrator', 'Editor', 'Viewer']} {...field('role')} />
            </>
          )}
          {client && (
            <>
              <Text label="Display order" type="number" min="1" step="1" required {...field('order')} />
              <label className="field">
                Client logo
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={readImage} />
              </label>
              {draft.url && (
                <div className="full file-info">
                  <img src={draft.url} alt={draft.name || 'Client logo'} />
                  <small>Published clients appear on the homepage in ascending order.</small>
                </div>
              )}
            </>
          )}
          {!client && !user && !media && !file && (
            <div className="full">
              <Text
                label={question ? 'Answer' : article ? 'Introduction' : product ? 'Overview' : 'Description'}
                area
                required
                rows="3"
                {...field('description')}
              />
            </div>
          )}
          {article && (
            <div className="full">
              <Text area required rows="8" label="Article body" {...field('body')} />
            </div>
          )}
          {file && (
            <>
              <Select
                required
                label="Assign to product"
                first="Select a product"
                items={db.products}
                {...field('product')}
              />
              <label className="field">
                Upload PDF
                <input type="file" accept="application/pdf" onChange={readDoc} />
              </label>
              {draft.url && (
                <a className="text-link" download={draft.name + '.pdf'} href={draft.url}>
                  Download current file
                </a>
              )}
            </>
          )}
        </div>
        {illustrated && (
          <div className="file-info">
            {selected && <img src={selected.thumb || selected.url} alt={selected.alt} />}
            <div className="flex-1 grid gap-3">
              <Select
                label="Image from media library"
                first="Choose image"
                items={upload ? [upload, ...db.media] : db.media}
                value={draft.img}
                onChange={(img) =>
                  set({ ...draft, img, alt: db.media.find((m) => m.id === img)?.alt || draft.name })
                }
              />
              <label className="field">
                Or upload image
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={readImage} />
              </label>
              {product && <Text label="Image alt text" placeholder={draft.name} {...field('alt')} />}
            </div>
          </div>
        )}
        {product && (
          <>
            <Text
              label="Features, one per line"
              area
              required
              value={draft.features.join('\n')}
              onChange={(s) => set({ ...draft, features: s.split('\n') })}
            />
            <div>
              <div className="spread mb-3">
                <b>Technical specifications</b>
                <button className="text-link" type="button" onClick={() => change([...specs, ['', '']])}>
                  <Plus />
                  Add specification
                </button>
              </div>
              {specs.map(([k, v], i) => (
                <div className="flex items-center gap-3 mt-2" key={i}>
                  <input
                    aria-label="Specification name"
                    placeholder="Parameter"
                    value={k}
                    onChange={(e) => changeSpec(i, 0, e.target.value)}
                  />
                  <input
                    aria-label="Specification value"
                    placeholder="Value and unit"
                    value={v}
                    onChange={(e) => changeSpec(i, 1, e.target.value)}
                  />
                  <button
                    className="icon"
                    type="button"
                    aria-label="Remove specification"
                    onClick={() => change(specs.filter((s, n) => n !== i))}
                  >
                    <X />
                  </button>
                </div>
              ))}
            </div>
            {['industries', 'applications'].map((k) => (
              <CheckList label={modules[k][0]} key={k} items={db[k]} {...field(k)} />
            ))}
            <p>Manage PDFs in Catalogue Management after saving the product.</p>
          </>
        )}
        {error && (
          <div className="notice" role="alert">
            {error}
          </div>
        )}
        <div className="flex gap-4">
          <button disabled={busy} className="btn">
            <Save />
            Save Changes
          </button>
          <button type="button" onClick={close} className="btn light">
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  )
}
function Review({ item, kind, close }) {
  const { db, save } = useSite(),
    [status, change] = useState(item.status)
  return (
    <Modal
      close={close}
      title={kind === 'enquiries' ? 'Enquiry ' + item.id : 'Preview'}
      wide={kind === 'products'}
    >
      {kind === 'products' ? (
        <Details preview={item} />
      ) : kind === 'enquiries' ? (
        <>
          <h3>{item.name}</h3>
          <p>
            {item.date} · {item.channel || 'Website'}
          </p>
          <div className="summary">{item.summary || [item.product, item.email, item.message].join('\n')}</div>
          <Select
            label="Enquiry status"
            value={status}
            onChange={change}
            items={['New', 'Reviewing', 'Quoted', 'Closed']}
          />
          <button
            className="btn mt-5"
            onClick={() =>
              save({ ...db, enquiries: replace(db.enquiries, { ...item, status }) }, 'Enquiry updated') &&
              close()
            }
          >
            Save Status
          </button>
        </>
      ) : (
        <div className="editor">
          {item.img && <Photo id={item.img} className="review-image" />}
          {kind === 'clients' && <img src={item.url} alt={item.name} className="review-image" />}
          {kind === 'media' && <img className="review-image" src={item.url} alt={item.alt} />}
          <h3>{item.name}</h3>
          <p>{item.description || item.alt || item.email}</p>
          <p className="whitespace-pre-wrap">{item.body}</p>
          {item.role && <p>{item.role}</p>}
        </div>
      )}
    </Modal>
  )
}
function Records({ kind, suggestion, reset }) {
  const { db, save, previewDoc } = useSite(),
    [q, search] = useState(''),
    [filter, choose] = useState(''),
    [editing, edit] = useState(null),
    [view, preview] = useState(null),
    [del, remove] = useState(null)
  const media = kind === 'media',
    inbox = kind === 'enquiries',
    user = kind === 'users',
    doc = kind === 'catalogue',
    list = kind === 'clients' ? [...db.clients].sort((a, b) => a.order - b.order) : db[kind]
  const visible = list.filter(
    (i) =>
      (!filter || (media ? i.type : i.status) === filter) &&
      [i.name, i.email, i.product, i.alt, i.description, i.id]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  function create() {
    if (kind === 'clients')
      return edit({
        id: id(),
        name: '',
        status: 'Draft',
        url: '',
        order: Math.max(0, ...db.clients.map((c) => c.order)) + 1,
      })
    edit({
      id: id(),
      name: '',
      status: user ? 'Active' : 'Draft',
      role: 'Editor',
      features: [],
      applications: [],
      industries: [],
      specs: {},
      slug: '',
      description: '',
      alt: '',
    })
  }
  function close() {
    edit(null)
    reset?.()
  }
  function destroy() {
    let next = { ...db, [kind]: list.filter((x) => x.id !== del.id) }
    if (kind === 'products') next.catalogue = db.catalogue.filter((d) => d.product !== del.id)
    if (kind === 'categories')
      next.faqs = db.faqs.map((f) => (f.category === del.id ? { ...f, category: '' } : f))
    if (['applications', 'industries'].includes(kind))
      next.products = db.products.map((p) => ({ ...p, [kind]: p[kind].filter((k) => k !== del.id) }))
    if (save(next, 'Demo entry removed')) remove(null)
  }
  const blocked =
    del &&
    ((kind === 'categories' && db.products.some((p) => p.category === del.id)) ||
      (media && del.type !== 'Uploaded') ||
      (media &&
        [...db.products, ...db.categories, ...db.industries, ...db.applications, ...db.blogs].some(
          (x) => x.img === del.id,
        )))
  const actions = (i) => (
    <div className="record-actions">
      <button
        className="icon"
        aria-label={'Preview ' + i.name}
        onClick={() => (doc ? previewDoc(i) : preview(i))}
      >
        <Eye />
      </button>
      {!inbox && (
        <button className="icon" aria-label={'Edit ' + i.name} onClick={() => edit(i)}>
          <Pencil />
        </button>
      )}
      {(!media || i.type === 'Uploaded') && (
        <button className="icon" aria-label={'Delete ' + i.name} onClick={() => remove(i)}>
          <Trash2 />
        </button>
      )}
    </div>
  )
  return (
    <div className="panel">
      <div className="record-tools">
        <div className="searchbox">
          <Search />
          <input
            type="search"
            placeholder={'Search ' + modules[kind][0].toLowerCase()}
            aria-label="Search records"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <select aria-label="Filter records" value={filter} onChange={(e) => choose(e.target.value)}>
          <option value="">All {media ? 'sources' : 'statuses'}</option>
          {[...new Set(list.map((i) => (media ? i.type : i.status)))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {!inbox && (
          <button className="btn small" onClick={create}>
            <Plus />
            Add {modules[kind][2]}
          </button>
        )}
      </div>
      {user && (
        <div className="notice">Demo roles only. Changes here do not grant access or send invitations.</div>
      )}
      {kind === 'testimonials' && (
        <div className="notice">
          Only enter approved content. Published examples are marked as demo content on About Us.
        </div>
      )}
      {media && (
        <p className="mb-5">
          Images are converted to WebP and resized in the browser. Uploads are local. No cloud processing is
          connected.
        </p>
      )}
      {!visible.length ? (
        <Empty title={q || filter ? 'No matching entries' : 'No entries yet'} />
      ) : media ? (
        <div className="media-grid">
          {visible.map((i) => (
            <article key={i.id}>
              <button onClick={() => preview(i)} className="media-image">
                <img src={i.thumb || i.url} alt={i.alt} />
                <Credit id={i.id} />
              </button>
              <div>
                <b>{i.name}</b>
                <small>
                  {i.size} KB · WebP · {i.type}
                </small>
                <p>{i.alt}</p>
                {actions(i)}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="scroll-x">
          <table>
            <thead>
              <tr>
                <th>{inbox ? 'Customer' : modules[kind][2]}</th>
                <th>
                  {inbox
                    ? 'Selected product'
                    : kind === 'products' || kind === 'faqs'
                      ? 'Category'
                      : doc
                        ? 'Product'
                        : user
                          ? 'Role'
                          : kind === 'clients'
                            ? 'Display order'
                            : 'Details'}
                </th>
                {inbox && <th>Date</th>}
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((i) => (
                <tr key={i.id}>
                  <td>
                    <button className="row-name" onClick={() => (doc ? previewDoc(i) : preview(i))}>
                      {kind === 'clients' && <img src={i.url} alt="" className="client-thumb" />}
                      {i.img && <Photo id={i.img} />}
                      <span>
                        {i.name}
                        {inbox && <small>{i.id}</small>}
                      </span>
                    </button>
                  </td>
                  <td>
                    <div className="ellipsis">
                      {inbox
                        ? i.product
                        : doc
                          ? nameOf(db.products, i.product)
                          : user
                            ? i.role
                            : ['products', 'faqs'].includes(kind)
                              ? nameOf(db.categories, i.category) || 'General'
                              : kind === 'clients'
                                ? i.order
                                : i.description}
                    </div>
                  </td>
                  {inbox && <td>{i.date}</td>}
                  <td>
                    <Status status={i.status} />
                  </td>
                  <td>{actions(i)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(editing || suggestion) && <Editor {...{ kind, initial: editing || suggestion, close }} />}
      {view && <Review item={view} kind={kind} close={() => preview(null)} />}
      {del && (
        <Modal title={'Delete ' + modules[kind][2] + '?'} close={() => remove(null)}>
          <p>
            {blocked
              ? 'This entry is in use. Reassign it first.'
              : 'Remove “' +
                del.name +
                '” from this browser? ' +
                (kind === 'products' ? 'Associated brochures will also be removed.' : '')}
          </p>
          <div className="flex gap-4 mt-6">
            {!blocked && (
              <button className="btn" onClick={destroy}>
                Confirm Delete
              </button>
            )}
            <button className="btn light" onClick={() => remove(null)}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
function SEO() {
  const { db, v, save } = useSite(),
    [selected, pick] = useState(db.products[0]?.id || '/')
  const items = [
    ...db.products,
    ...db.blogs,
    ...Object.entries(staticPages).map(([id, name]) => ({ id, name })),
  ]
  const obj = items.find((x) => x.id === selected) || items[0],
    product = db.products.includes(obj),
    key = product ? 'products' : 'blogs',
    dynamic = !!obj.slug
  const [data, change] = useState({}),
    [error, warn] = useState('')
  const suggestion = {
    title: obj.name + ' | Jaguar Equipments',
    description:
      obj.description ||
      'Explore ' +
        obj.name.toLowerCase() +
        ' from Jaguar Equipments, manufacturer of airless spray machines, surface coating and fluid handling systems.',
    keyword: product ? nameOf(db.categories, obj.category) : obj.name,
    slug: dynamic ? slugify(obj.name) : obj.id,
    alt: product ? obj.name + ' – ' + nameOf(db.categories, obj.category) : obj.name,
  }
  const current = {
    ...suggestion,
    keyword: '',
    slug: obj.slug || obj.id,
    alt: obj.alt || db.media.find((i) => i.id === obj.img)?.alt || '',
    ...db.seo[obj.id],
    ...data,
  }
  const field = (k) => ({ value: current[k], onChange: (value) => change({ ...data, [k]: value }) })
  const path = dynamic ? (product ? '/products/' : '/resources/') + slugify(current.slug) : obj.id
  const checks = [
    ['Page title', current.title.trim()],
    ['Meta description', current.description.trim()],
    ['Focus keyword', current.keyword.trim()],
    ['Page URL', path],
    ...(dynamic ? [['Image alt text', current.alt.trim()]] : []),
  ]
  const sitemap = [
    ...Object.keys(staticPages),
    ...v.products.map(urlFor),
    ...v.blogs.map((b) => '/resources/' + b.slug),
  ]
    .map((p) => '  <url><loc>' + base.slice(0, -1) + p + '</loc></url>')
    .join('\n')
  function submit(e) {
    e.preventDefault()
    let next = { ...db }
    const slug = dynamic ? slugify(current.slug) : obj.id
    if (dynamic) {
      if (!slug || db[key].some((i) => i.slug === slug && i.id !== obj.id))
        return warn('Choose a unique page slug.')
      next[key] = replace(db[key], { ...obj, slug, alt: current.alt })
    }
    next.seo = {
      ...db.seo,
      [obj.id]: { title: current.title, description: current.description, keyword: current.keyword },
    }
    if (save(next, 'Metadata saved')) {
      warn('')
      change({})
    }
  }
  return (
    <>
      <section className="panel">
        <Select
          label="Page or product"
          items={items}
          value={obj.id}
          onChange={(val) => {
            pick(val)
            change({})
            warn('')
          }}
        />
      </section>
      <div className="charts">
        <form className="panel editor" onSubmit={submit}>
          <div className="spread">
            <h3>Page metadata</h3>
            <button type="button" className="text-link" onClick={() => change(suggestion)}>
              Generate Suggestions
            </button>
          </div>
          <Text label="SEO title" {...field('title')} />
          <Text area rows="4" label="Meta description" {...field('description')} />
          <Text label="Focus keyword" {...field('keyword')} />
          <Text
            disabled={!dynamic}
            label={dynamic ? 'URL slug' : 'Fixed navigation path'}
            {...field('slug')}
          />
          {dynamic && <Text label="Image alternative text" {...field('alt')} />}
          {error && <div className="notice">{error}</div>}
          <button className="btn">
            <Save />
            Save SEO
          </button>
        </form>
        <section className="panel editor">
          <h3>Search snippet preview</h3>
          <div className="snippet">
            <small>{base.slice(0, -1) + path}</small>
            <h4>{current.title}</h4>
            <p>{current.description}</p>
          </div>
          <h3>Social sharing preview</h3>
          <div className="social-preview">
            <Photo id={obj.img || 'logo'} />
            <div>
              <b>{current.title}</b>
              <p>{current.description}</p>
            </div>
          </div>
          <h3>Readiness · {Math.round((100 * checks.filter((c) => c[1]).length) / checks.length)}%</h3>
          <div>
            {checks.map(([k, ok]) => (
              <div className={'check ' + (ok ? '' : 'missing')} key={k}>
                {ok ? <Check /> : <X />}
                {ok ? k : 'Missing ' + k.toLowerCase()}
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="panel editor">
        <h3>Indexing previews</h3>
        <p>
          Private demo pages are excluded from indexing. Pre-render or server-render public React pages for
          production. Readiness measures field completion only and does not predict search rankings.
        </p>
        <details>
          <summary>Image alt-text checklist</summary>
          {db.products.map((p) => (
            <div className="check" key={p.id}>
              {p.alt ? <Check /> : <X />}
              {p.name} · {p.alt || 'Missing alt text'}
            </div>
          ))}
        </details>
        <details>
          <summary>XML sitemap preview</summary>
          <pre>
            {'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
              sitemap +
              '\n</urlset>'}
          </pre>
        </details>
        <details>
          <summary>Robots.txt preview</summary>
          <pre>{'User-agent: *\nDisallow: /'}</pre>
        </details>
      </section>
    </>
  )
}
function Answers() {
  const { db, v } = useSite(),
    [suggestion, set] = useState(null)
  const missing = v.categories.filter((c) => !v.faqs.some((f) => f.category === c.id)),
    short = db.products.filter((p) => !p.description || p.description.length < 50)
  function draft(c) {
    set({
      id: id(),
      status: 'Draft',
      category: c.id,
      name: 'What are ' + c.name.toLowerCase() + ' used for?',
      description: c.description,
    })
  }
  return (
    <>
      <div className="panel editor">
        <h3>Answer coverage</h3>
        <p>
          {v.faqs.length} published answers · {missing.length} categories without a dedicated answer ·{' '}
          {short.length} products need a fuller explanation
        </p>
        {short.map((p) => (
          <Link key={p.id} to="/admin/products" className="text-link">
            {p.name}
          </Link>
        ))}
        <details open>
          <summary>Review answer suggestions</summary>
          <p>
            Simulated AI suggestions use category descriptions. Edit each draft before publishing. No
            answer-engine placement is guaranteed.
          </p>
          <div className="tags">
            {missing.map((c) => (
              <button className="btn light small" key={c.id} onClick={() => draft(c)}>
                {c.name}
              </button>
            ))}
          </div>
        </details>
        <details>
          <summary>FAQ structured data preview</summary>
          <pre>{JSON.stringify(faqSchema(v.faqs.filter((f) => !f.custom)), null, 2)}</pre>
          <small>Edited demo answers require verification before inclusion in structured data.</small>
        </details>
      </div>
      <Records kind="faqs" suggestion={suggestion} reset={() => set(null)} />
    </>
  )
}
function SettingsPage() {
  const { db, save } = useSite(),
    [form, set] = useState(db.settings)
  return (
    <form
      className="panel editor settings"
      onSubmit={(e) => {
        e.preventDefault()
        save({ ...db, settings: form }, 'Website settings updated')
      }}
    >
      <h3>Homepage and contact information</h3>
      {Object.entries({
        studioIntro: 'Homepage introduction',
        address: 'Office address',
        email: 'Sales email',
        phone: 'Contact number',
      }).map(([k, label]) => (
        <Text
          key={k}
          area={['address', 'studioIntro'].includes(k)}
          type={k === 'email' ? 'email' : 'text'}
          label={label}
          value={form[k]}
          required
          onChange={(v) => set({ ...form, [k]: v })}
        />
      ))}
      <button className="btn">Save Settings</button>
    </form>
  )
}
export default function Admin() {
  const { pathname } = useLocation(),
    [mobile, set] = useState(false),
    { db } = useSite()
  const section = pathname.split('/')[2],
    kind = Object.hasOwn(modules, section) ? section : 'dashboard',
    name = modules[kind][0]
  return (
    <div className="cms">
      <Helmet>
        <title>{name} | Jaguar CMS</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      {mobile && <button className="scrim" aria-label="Close sidebar" onClick={() => set(false)} />}
      <aside className={mobile ? 'visible' : ''}>
        <Link className="cms-logo" to="/">
          <Photo id="logo" />
        </Link>
        <small>Content management</small>
        <nav>
          {Object.entries(modules).map(([key, [title, I]]) => (
            <Link
              key={key}
              className={kind === key ? 'chosen' : ''}
              to={dashboardPath(key)}
              onClick={() => set(false)}
            >
              <I />
              {title}
              {key === 'enquiries' && <span>{db.enquiries.filter((e) => e.status === 'New').length}</span>}
            </Link>
          ))}
        </nav>
      </aside>
      <main>
        <div className="cms-header">
          <button className="icon menu-toggle" aria-label="Admin navigation" onClick={() => set(true)}>
            <Menu />
          </button>
          <b>Jaguar CMS</b>
          <Link to="/">
            <Monitor />
            View Website
          </Link>
          <span>JE</span>
        </div>
        <div className="workspace" key={kind}>
          <h1>{name}</h1>
          <p className="cms-hint">Demonstration data · Changes are saved in this browser only.</p>
          {kind === 'dashboard' ? (
            <Overview />
          ) : kind === 'settings' ? (
            <>
              <SettingsPage />
              <SourceDownload />
            </>
          ) : kind === 'seo' ? (
            <SEO />
          ) : kind === 'aeo' ? (
            <Answers />
          ) : (
            <Records kind={kind} />
          )}
        </div>
      </main>
    </div>
  )
}
