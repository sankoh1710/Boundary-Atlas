import { use, useLayoutEffect, useRef, useState } from 'react'
import { Plus, Minus, Scan, ChevronDown, Layers, Check } from 'lucide-react'
import regions from './data/regions.json'
import counties from './data/counties.json'
import districts from './data/districts.json'
import context from './data/context.json'
import coasts from './data/coasts.json'
import { nodes, color, levelsFor, italian, french, german } from './model'

import states from './data/states.json'
import kreise from './data/kreise.json'
import frRegions from './data/fr-regions.json'
import departments from './data/fr-departements.json'
import itRegions from './data/it-Reg-map.json'
import itAreas from './data/it-ProvCM-map.json'
const italy = [null, itRegions, itAreas]
let municipalities
const france = [null, frRegions, departments]
const germany = [null, states, kreise]
const england = [null, regions, counties, districts]
const anchors = {
  'fr-r24': [591, 540, 'Centre-Val|de Loire'],
  'fr-r52': [397, 476, 'Pays de|la Loire'],
  'fr-r27': [858, 520, 'Bourgogne-|Franche-Comté'],
  'fr-r11': [660, 356, 'Île-de-|France'],
  'fr-r32': [680, 197, 'Hauts-de-|France'],
  'fr-r28': [485, 295, 'Normandie'],
  ne: [403, -592, 'North|East'],
  nw: [335, -516, 'North|West'],
  yh: [452, -462, 'Yorkshire and|the Humber'],
  em: [483, -340, 'East|Midlands'],
  wm: [384, -292, 'West|Midlands'],
  ee: [576, -275, 'East of|England'],
  lo: [532, -180, 'London'],
  se: [477, -137, 'South East'],
  sw: [313, -106, 'South West'],
}
const contextLabels = [
  [296, -623, 'Scotland'],
  [283, -287, 'Wales'],
  [49, -360, 'Ireland'],
  [600, 48, 'France'],
  [229, -451, 'Irish Sea', 1],
  [621, -471, 'North Sea', 1],
  [405, -15, 'English Channel', 1],
]
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const focusId = (n) => (n.level === 4 ? n.parents[0].id : n.id)
const mapsFor = (n) =>
  italian(n) ? italy : french(n) ? france : german(n) ? germany : england
const bounds = (maps) =>
  maps[1] === itRegions
    ? [100, 60, 10160, 13000]
    : maps === france
      ? [450, 750, 13150, 14000]
      : maps === germany
        ? [404, -8615, 6813, 41]
        : [1030, -6580, 6600, -100]
function fit(n, w, h, maps) {
  const [x, y, u, v] = n.level
    ? maps[Math.min(n.level, 3)][focusId(n)].box
    : bounds(maps)
  const margin = n.level ? 0.73 : 0.98
  const s =
    Math.min((w - 32) / (u - x), (h - (w < 580 ? 87 : 105)) / (v - y)) * margin
  return {
    s,
    x: w / 2 - ((u + x) * s) / 2,
    y: (h + 30) / 2 - ((v + y) * s) / 2,
  }
}
export function LayerPicker({ n, layer, setLayer }) {
  const levels = levelsFor(n)
  const [open, toggle] = useState(false)
  return (
    <div
      className="layers"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false)
      }}
    >
      <button
        className="float"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <Layers size={17} />
        {levels[layer]}
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="menu float">
          {levels.slice(1, 4).map((label, index) => {
            const i = index + 1
            return (
              <button
                key={i}
                onClick={() => {
                  setLayer(i)
                  toggle(false)
                }}
              >
                {label}
                {layer === i && <Check size={16} />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Labels({ visible, maps, layer, view, w, h, active }) {
  const { s, x, y } = view
  const used = []
  const small = w < 580 || h < 530
  const size =
    layer === 1
      ? maps === france
        ? clamp(220 * s, 9, 15)
        : clamp(153 * s, small ? 10 : 13, small ? 13 : 16)
      : small
        ? 10
        : 12
  const result = []
  const entries = [...visible].sort(
    ([a, A], [b, B]) =>
      Number(active.has(b)) -
      Number(active.has(a)) +
      (B.box[2] - B.box[0]) -
      (A.box[2] - A.box[0]),
  )
  for (const [id, area] of entries) {
    const [cx, cy, title] =
      layer === 1 && anchors[id]
        ? anchors[id]
        : [
            area.label[0] / 10,
            area.label[1] / 10,
            {
              'it-r02': 'Valle|d’Aosta',
              'it-r04': 'Trentino-Alto|Adige',
              'it-r06': 'Friuli-Venezia|Giulia',
              'it-r08': 'Emilia-|Romagna',
              'fr-r75': 'Nouvelle-|Aquitaine',
              'fr-r84': 'Auvergne-|Rhône-Alpes',
              'fr-r93': 'Provence-Alpes-|Côte d’Azur',
              'de-13': 'Mecklenburg–|Western Pomerania',
              'de-05': 'North Rhine–|Westphalia',
              'de-08': 'Baden–|Württemberg',
              'de-07': 'Rhineland–|Palatinate',
              'de-01': 'Schleswig–|Holstein',
              'de-15': 'Saxony–|Anhalt',
              'de-03': 'Lower|Saxony',
            }[id] || nodes[id].name,
          ]
    const lines = title.split('|')
    const px = x + cx * 10 * s,
      py = y + cy * 10 * s
    const london = id === 'lo' && px < w - 105 && px > 0 && s < 0.23
    const tx = london ? Math.min(w - 68, px + Math.max(48, 1390 * s)) : px
    const ty = london ? py - 14 : py
    const radius = Math.max(...lines.map((t) => t.length)) * size * 0.275
    if (tx < -100 || tx > w + 100 || ty < -40 || ty > h + 40) continue
    if (
      (layer !== 1 || maps !== england) &&
      ((layer !== 1 &&
        !active.has(id) &&
        (area.box[2] - area.box[0]) * s < radius * 1.18) ||
        used.some(
          ([a, b, r]) =>
            Math.abs(a - tx) < radius + r + (maps === france ? 2 : 8) &&
            Math.abs(b - ty) < size * 1.6,
        ))
    )
      continue
    used.push([tx, ty, radius])
    result.push(
      <g key={id}>
        {london && (
          <>
            <path
              d={`M${px} ${py}L${tx - radius - 4} ${ty}`}
              stroke="#24445c"
              strokeWidth="1.1"
            />
            <circle
              cx={px}
              cy={py}
              r="3.7"
              fill="#173851"
              stroke="white"
              strokeWidth="1.2"
            />
          </>
        )}
        <text
          x={tx}
          y={ty}
          className={layer === 1 ? 'regionLabel' : 'areaLabel'}
          fontSize={size}
        >
          {lines.map((t, i) => (
            <tspan
              key={t}
              x={tx}
              dy={i === 0 ? -0.54 * (lines.length - 1) + 0.34 + 'em' : '1.1em'}
            >
              {t}
            </tspan>
          ))}
        </text>
      </g>,
    )
  }
  return (
    <g pointerEvents="none" textAnchor="middle">
      {result}
    </g>
  )
}
export default function AtlasMap({ n, layer, go, hover, setHover }) {
  const de = german(n),
    maps =
      italian(n) && (n.level === 3 || layer === 3 || nodes[hover]?.level === 3)
        ? [
            ...italy,
            use((municipalities ??= import('./data/it-Com-map.json'))).default,
          ]
        : mapsFor(n),
    [left, top, right, bottom] = bounds(maps),
    country = n.at(0)[0]
  const host = useRef(null)
  const [dim, resize] = useState([900, 780])
  const [custom, move] = useState(null)
  const [pos, setPos] = useState(null)
  const pointers = useRef(new Map())
  const dragged = useRef(false)
  const [w, h] = dim
  const home = fit(country, w, h, maps)
  const view = custom || fit(n, w, h, maps)
  const { s, x, y } = view
  const visible = Object.entries(maps[layer])
    .map(([id, area], i) => [id, area, i])
    .filter(([, area]) => {
      const [l, t, r, b] = area.box
      return (
        x + r * s >= -80 &&
        x + l * s <= w + 80 &&
        y + b * s >= -30 &&
        y + t * s <= h + 30
      )
    })
  const mapped = Math.min(n.level, 3)
  const active = new Set(n.level ? n.at(layer).map((d) => d.id) : [])
  const mark = nodes[hover]
  const highlighted = new Set(mark ? mark.at(layer).map((d) => d.id) : [])
  const limit = (next) => ({
    ...next,
    x: clamp(next.x, 50 - right * next.s, w - 50 - left * next.s),
    y: clamp(next.y, 50 - bottom * next.s, h - 50 - top * next.s),
  })
  function zoom(factor, px = w / 2, py = h / 2) {
    const scale = clamp(
      s * factor,
      home.s * 0.7,
      Math.max(12, fit(n, w, h, maps).s * 2),
    )
    move(
      limit({
        s: scale,
        x: px - ((px - x) * scale) / s,
        y: py - ((py - y) * scale) / s,
      }),
    )
  }
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      resize([width, height])
      move(null)
    })
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => {
    move(null)
    setPos(null)
    setHover(null)
  }, [n, layer])
  function pointer(e) {
    const rect = host.current.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }
  function down(e) {
    if (e.button !== 0) return
    e.target.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, pointer(e))
    dragged.current = pointers.current.size > 1
  }
  function motion(e) {
    const [px, py] = pointer(e)
    const held = pointers.current
    if (!held.has(e.pointerId)) {
      if (e.pointerType === 'mouse') setPos([px, py])
      return
    }
    const [a, b] = held.get(e.pointerId)
    if (!dragged.current && Math.hypot(a - px, b - py) < 4) return
    dragged.current = true
    setHover(null)
    setPos(null)
    if (held.size > 1) {
      const [u, v] = [...held.entries()].find(([id]) => id !== e.pointerId)[1]
      zoom(
        Math.hypot(u - px, v - py) / Math.max(1, Math.hypot(u - a, v - b)),
        u,
        v,
      )
    } else move(limit({ s, x: x + px - a, y: y + py - b }))
    held.set(e.pointerId, [px, py])
  }
  function release(e) {
    pointers.current.delete(e.pointerId)
    const id = e.target.dataset.id
    if (!dragged.current && id && e.type === 'pointerup') go(nodes[id])
  }
  const unit =
    [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200]
      .filter((u) => u * 10 * s <= 105)
      .at(-1) || 0.1
  return (
    <div className="map" ref={host}>
      <svg
        width="100%"
        height="100%"
        aria-label={'Interactive map of ' + country.name}
        onPointerDown={down}
        onPointerMove={motion}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={() => {
          setHover(null)
          setPos(null)
        }}
        onWheel={(e) =>
          zoom(Math.exp(-clamp(e.deltaY, -130, 130) * 0.002), ...pointer(e))
        }
      >
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          {maps === england && (
            <g className="land">
              {Object.values(context).map((a, i) => (
                <path key={i} d={a.d} />
              ))}
              <path d={coasts} />
            </g>
          )}
          {maps === france && (
            <path
              d="M500 11800H13100"
              stroke="#90aab9"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          )}
          {visible.map(([id, a, i]) => {
            const node = nodes[id]
            const muted = n.level > 0 && !active.has(id)
            return (
              <path
                key={id}
                d={a.d}
                data-id={id}
                className="shape"
                fill={color(node)}
                strokeWidth={
                  italian(n) && layer === 3
                    ? clamp(s * 2, 0.2, 1)
                    : layer === 1
                      ? 1.9
                      : 1.1
                }
                style={{
                  opacity: muted && !highlighted.has(id) ? 0.32 : 1,
                  filter: highlighted.has(id)
                    ? 'saturate(1.35) brightness(.94)'
                    : layer !== 1
                      ? 'brightness(' + (0.91 + (i % 5) * 0.04) + ')'
                      : undefined,
                }}
                onPointerEnter={(e) => {
                  if (!pointers.current.size && e.pointerType === 'mouse')
                    setHover(id)
                }}
                onPointerLeave={() => setHover(null)}
              />
            )
          })}
          {maps === england && layer === 1 && (
            <g className="lines">
              {Object.values(counties).map((a, i) => (
                <path key={i} d={a.d} />
              ))}
            </g>
          )}
          {mapped > 0 && (
            <path d={maps[mapped][focusId(n)].d} className="outline" />
          )}
          {mark && mark.level > 0 && (
            <path
              d={maps[Math.min(mark.level, 3)][focusId(mark)].d}
              className="outline hoverline"
            />
          )}
        </g>
        <g textAnchor="middle" pointerEvents="none">
          {maps === england &&
            contextLabels
              .filter(([cx, cy, title]) => {
                const px = x + cx * 10 * s,
                  py = y + cy * 10 * s
                return (
                  px > title.length * 4 &&
                  px < w - title.length * 4 &&
                  py > 58 &&
                  py < h - 13
                )
              })
              .map(([cx, cy, title, sea]) => (
                <text
                  key={title}
                  className={sea ? 'sea' : 'country'}
                  x={x + cx * 10 * s}
                  y={y + cy * 10 * s}
                  fontSize={clamp(s * 140, 10, 17)}
                >
                  {sea ? title : title.toUpperCase()}
                </text>
              ))}
        </g>
        <Labels
          visible={visible}
          maps={maps}
          layer={layer}
          view={view}
          w={w}
          h={h}
          active={active}
        />
      </svg>
      {mark && pos && (
        <div
          className="tip"
          style={{
            left: clamp(pos[0], 95, w - 95),
            top: Math.max(55, pos[1] - 16),
          }}
        >
          {mark.name}
        </div>
      )}
      {maps !== england && (
        <div className="credit">
          {italian(n) ? (
            <a href="https://www.istat.it/notizia/confini-delle-unita-amministrative-a-fini-statistici-al-1-gennaio-2018-2/">
              ISTAT 2026 · Simplified boundaries
            </a>
          ) : de ? (
            <Credit />
          ) : (
            <>
              <a href="https://www.data.gouv.fr/datasets/contours-administratifs">
                IGN / Etalab 2026 · Licence Ouverte 2.0
              </a>{' '}
              · Insets at separate scales
            </>
          )}
        </div>
      )}
      <div className="compass">
        <b>N</b>
        <svg width="28" height="35" viewBox="0 0 28 35">
          <path fill="#26475d" d="M14 0 26 33 14 26 2 33Z" />
          <path fill="white" d="M14 5 23 29 14 24Z" />
        </svg>
      </div>
      <div className="tools">
        <div className="float">
          <button aria-label="Zoom in" onClick={() => zoom(1.5)}>
            <Plus />
          </button>
          <button aria-label="Zoom out" onClick={() => zoom(1 / 1.5)}>
            <Minus />
          </button>
        </div>
        <button
          className="float"
          aria-label={'Fit ' + country.name}
          title={'Fit ' + country.name}
          onClick={() => move(home)}
        >
          <Scan />
        </button>
      </div>
      {maps !== france && (
        <div className="scale">
          {unit} km
          <div style={{ width: unit * 10 * s }} />
        </div>
      )}
      {n.level === 4 && (
        <span className="location">Showing district · {n.parents[0].name}</span>
      )}
    </div>
  )
}

export function Credit() {
  return (
    <>
      © <a href="https://www.bkg.bund.de">BKG</a> (2026){' '}
      <a href="https://www.govdata.de/dl-de/by-2-0">dl-de/by-2-0</a> ·{' '}
      <a href="https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf">
        Datenquellen
      </a>{' '}
      · Simplified
    </>
  )
}
