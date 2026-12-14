import { useState } from 'react'

const key = 'xuwu.collage.presets.v1'

function readPresets() {
  const list = JSON.parse(localStorage.getItem(key) || '[]')
  if (!Array.isArray(list)) throw new Error()
  return list
}

export function Presets({ photos, template, settings, apply }) {
  const [items, setItems] = useState(() => {
    try { return readPresets() } catch { return null }
  })
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  if (!items) return <p className="board-note">无法读取预设，请检查浏览器的本地存储权限。</p>

  function write(title, remove = false) {
    try {
      const list = readPresets()
      const rest = list.filter(item => item.name !== title)
      if (remove || list.length !== rest.length) {
        if (!window.confirm((remove ? '删除' : '覆盖') + '预设「' + title + '」？')) return
      }
      if (!remove) {
        const styles = photos.map(({captionEnabled, captionBackground}) => ({captionEnabled, captionBackground}))
        rest.unshift({name:title, layout:template.id, label:template.name, settings, styles})
      }
      localStorage.setItem(key, JSON.stringify(rest))
      setItems(rest)
      if (!remove) setName('')
      setMessage((remove ? '已删除 ' : '已保存 ') + title)
    } catch {
      setMessage('未能写入，请检查浏览器存储权限和可用空间。')
    }
  }

  return <div className="presets">
    <h3>我的预设</h3>
    <p className="board-note">保存在当前浏览器，包含布局、品牌与标题、文字开关、白底和导出设置。不会保存图片、单图名称或取景。</p>
    <form onSubmit={e => { e.preventDefault(); if (photos.length && name.trim()) write(name.trim()) }}>
      <label className="caption-field">预设名称<input maxLength={36} placeholder="例如 餐饮空间材质板" value={name} onChange={e=>setName(e.target.value)}/></label>
      <button className="download-button" disabled={!photos.length || !name.trim()}>保存当前预设</button>
    </form>
    <p role="status">{photos.length ? message : '请先导入图片，再保存或套用预设。'}</p>
    {items.map(item => {
      const board = item.layout === 'materials'
      const allowed = board ? photos.length >= 2 : photos.length === item.styles.length
      return <article key={item.name}>
        <strong>{item.name}</strong>
        <p>{item.label} · {board ? '2–9' : item.styles.length} 张 · {item.settings.ratio} · {item.settings.format} {item.settings.longEdge}px</p>
        <button className="button" disabled={!allowed} onClick={() => { apply(item); setMessage('已套用 ' + item.name) }}>套用</button>
        <button className="button" disabled={!photos.length} onClick={() => write(item.name)}>更新</button>
        <button className="button" onClick={() => write(item.name,true)}>删除</button>
      </article>
    })}
  </div>
}
