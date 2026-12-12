import { ArrowDown, ArrowUp, ImagePlus, Trash2, X } from 'lucide-react'
import { MAX_PHOTOS } from '../geometry.js'

export function PhotoRail({ photos, selectedId, onSelect, onAdd, onRemove, onClear, onMove }) {
  return <aside className="photo-rail">
    <div className="panel-heading"><div><h2>图片</h2><p>选择一张图片进行单独调整</p></div><span>{photos.length} / {MAX_PHOTOS}</span></div>
    <div className="rail-actions">
      <button className="button primary" disabled={photos.length >= MAX_PHOTOS} onClick={onAdd}><ImagePlus size={16}/>添加图片</button>
      <button className="button" onClick={onRemove} disabled={!photos.length}><Trash2 size={15}/>移除</button>
      <button className="icon-button" aria-label="清空列表" title="清空列表" onClick={onClear} disabled={!photos.length}><X size={17}/></button>
    </div>
    <div className="rail-heading"><div><strong>图片顺序</strong><span>首张为主图</span></div><div className="order-buttons">
      <button aria-label="上移" title="上移" onClick={() => onMove(-1)} disabled={!photos.length}><ArrowUp size={15}/></button>
      <button aria-label="下移" title="下移" onClick={() => onMove(1)} disabled={!photos.length}><ArrowDown size={15}/></button>
    </div></div>
    <div className="photo-list">
      {photos.map((photo, index) => <button key={photo.id} className={`photo-row ${selectedId === photo.id ? 'selected' : ''}`} aria-label={photo.name} aria-pressed={selectedId === photo.id} onClick={() => onSelect(photo.id)}>
        <img src={photo.url} alt=""/><span className="photo-meta"><strong>{index + 1}. {photo.name}</strong><small>{photo.width} × {photo.height}</small></span>
      </button>)}

    </div>
  </aside>
}
