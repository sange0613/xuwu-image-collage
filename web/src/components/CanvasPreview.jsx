import { useEffect, useRef } from 'react'
import { ImagePlus, MousePointer2 } from 'lucide-react'
import { MAX_PHOTOS, pixelCells, imagePlacement, canvasSize } from '../geometry.js'
import { renderCollage } from '../renderer.js'

export function CanvasPreview({ photos, settings, template, onFiles, onPick, onSelect, selectedId, onDragPhoto }) {
  const canvasRef = useRef(null)

  const drag = useRef(null)
  const size = canvasSize(settings.ratio, 1100)
  const cells = pixelCells(template, size.width, size.height, Math.round(settings.gap * 1100 / settings.longEdge))
  const active = cells[photos.findIndex(p => p.id === selectedId)]

  function start(e) {
    if (!e.isPrimary || e.button !== 0) return
    const box = e.currentTarget.getBoundingClientRect()
    const scale = size.width / box.width
    const x = (e.clientX - box.left) * scale
    const y = (e.clientY - box.top) * scale
    const i = template.cells.findIndex(c => x >= c.x*size.width && x < (c.x+c.width)*size.width && y >= c.y*size.height && y < (c.y+c.height)*size.height)
    if (i < 0) return
    const photo = photos[i], c = cells[i]
    const { dw, dh } = imagePlacement(photo.width, photo.height, c.width, c.height, 0, 0, photo.zoom)
    drag.current = { photo, x:e.clientX, y:e.clientY, scale, dx:Math.abs(dw-c.width)/2, dy:Math.abs(dh-c.height)/2 }
    e.currentTarget.setPointerCapture(e.pointerId)
    onSelect(photo.id)
  }

  function move(e) {
    const d = drag.current
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const shift = (initial, delta, travel) => travel < .5 ? initial : Math.max(-1, Math.min(1, initial + delta*d.scale/travel))
    onDragPhoto(d.photo.id, shift(d.photo.offsetX,e.clientX-d.x,d.dx), shift(d.photo.offsetY,e.clientY-d.y,d.dy))
  }

  useEffect(() => {
    if (!photos.length || !canvasRef.current) return
    const previewEdge = 1100
    const scale = previewEdge / settings.longEdge
    renderCollage(canvasRef.current, {
      ...settings, photos, template, ratio: settings.ratio, longEdge: previewEdge,
      gap: Math.round(settings.gap * scale), radius: Math.round(settings.radius * scale),
      background: settings.background,
    })
  }, [photos, settings, template])

  const drop = (event) => {
    event.preventDefault()
    onFiles(event.dataTransfer.files)
  }

  return <main className="preview-zone" onDragOver={(e) => e.preventDefault()} onDrop={drop}>
    <div className="canvas-toolbar">{settings.ratio}　·　{settings.format}　·　长边 {settings.longEdge} px</div>
    <div className={`canvas-frame ${photos.length ? '' : 'is-empty'}`}>
      {photos.length
        ? <div className="artboard" style={{width: `min(100cqw, ${100*size.width/size.height}cqh)`, aspectRatio:size.width / size.height}}>
            <canvas ref={canvasRef} aria-label="拼图预览" onPointerDown={start} onPointerMove={move} onLostPointerCapture={() => {drag.current=null}}/>
            {active && photos.length > 1 && <div className="outline" style={{
              left:active.x/size.width*100+'%', top:active.y/size.height*100+'%',
              width:active.width/size.width*100+'%', height:active.height/size.height*100+'%',
              borderRadius:settings.radius/settings.longEdge*100+'cqw'
            }}/>}
          </div>
        : <button className="empty-state" onClick={onPick}><ImagePlus size={42}/><strong>选择图片或拖到这里</strong><span>支持 JPG、PNG、WebP，最多 {MAX_PHOTOS} 张</span></button>}
    </div>
    {photos.length > 0 && <div className="canvas-footnote"><MousePointer2 size={14}/>点选图片 · 拖动调整取景</div>}
  </main>
}
