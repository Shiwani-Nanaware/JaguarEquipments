import React, { useState } from 'react'
import { Download } from 'lucide-react'
export default function SourceDownload() {
  const [state, set] = useState('')
  async function download() {
    try {
      set('Preparing project…')
      const { zipSync, strToU8 } = await import('fflate')
      const { files, assets } = await (await fetch('/project-source.json')).json()
      const data = Object.fromEntries(Object.entries(files).map(([k, s]) => [k, strToU8(s)]))
      for (let i = 0; i < assets.length; i += 6) {
        await Promise.all(
          assets.slice(i, i + 6).map(async (f) => {
            const response = await fetch('/' + f)
            if (!response.ok) throw Error()
            data['public/' + f] = new Uint8Array(await response.arrayBuffer())
          }),
        )
        set('Preparing project… ' + Math.min(i + 6, assets.length) + ' / ' + assets.length)
      }
      const url = URL.createObjectURL(new Blob([zipSync(data, { level: 0 })], { type: 'application/zip' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'jaguar-studio.zip'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      set('')
    } catch {
      set('Could not prepare the archive. Please retry.')
    }
  }
  return (
    <section className="panel editor settings">
      <h3>React project</h3>
      <p>
        Download the website and CMS source, client logos, product images, brochures and setup guide. Browser
        edits and enquiries are excluded.
      </p>
      <button type="button" className="btn dark" disabled={state.startsWith('Preparing')} onClick={download}>
        <Download />
        Download Source ZIP
      </button>
      <small role="status">{state}</small>
    </section>
  )
}
