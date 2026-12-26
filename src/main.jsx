import { cities } from './cities'
import { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import {
  ArrowUpRight,
  ChevronRight,
  ChevronsUpDown,
  Columns2,
  GitFork,
  Map as MapIcon,
  NotebookPen,
  Search,
  Shapes,
  X,
  CircleHelp,
  ArrowDownAZ,
  Check,
  MapPin,
} from 'lucide-react'
import {
  nodes,
  byLevel,
  color,
  levelsFor,
  mapLevels,
  mapFocus,
  italian,
  german,
  french,
  countryId,
  search,
  describe,
  isPartial,
  relation,
} from './model'
import AtlasMap, { LayerPicker, Credit } from './Map'
import '@fontsource/source-serif-4/latin-600.css'
import './style.css'

function Finder({
  onPick,
  placeholder = 'Search for a place…',
  global = false,
}) {
  const [q, query] = useState('')
  const [index, highlight] = useState(0)
  const [focused, focus] = useState(false)
  const input = useRef(null)
  const found = search(q).slice(0, 10)
  const open = focused && q.trim()
  function pick(n) {
    query('')
    input.current.blur()
    onPick(n)
  }
  useEffect(() => {
    if (!global) return
    function key(e) {
      if (
        e.key === '/' &&
        !document.querySelector('dialog[open]') &&
        !['INPUT', 'TEXTAREA'].includes(e.target.tagName)
      ) {
        e.preventDefault()
        input.current.focus()
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [])
  function keys(e) {
    if (e.key === 'Escape') {
      query('')
      input.current.blur()
    }
    if (e.key === 'Enter' && found[index]) pick(found[index])
    if (['ArrowUp', 'ArrowDown'].includes(e.key) && found.length) {
      e.preventDefault()
      const next =
        (index + (e.key === 'ArrowUp' ? -1 : 1) + found.length) % found.length
      highlight(next)
      input.current.parentNode
        .querySelectorAll('.results button')
        [next]?.scrollIntoView({ block: 'nearest' })
    }
  }
  return (
    <div
      className="finder"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) focus(false)
      }}
    >
      <Search size={18} />
      <input
        ref={input}
        value={q}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => {
          query(e.target.value)
          highlight(0)
        }}
        onFocus={() => focus(true)}
        onKeyDown={keys}
      />
      {q ? (
        <button
          aria-label="Clear search"
          onClick={() => {
            query('')
            input.current.focus()
          }}
        >
          <X size={16} />
        </button>
      ) : (
        global && <kbd>/</kbd>
      )}
      {open && (
        <div className="results float">
          {!found.length && <p>No matching places in this atlas.</p>}
          {found.map((n, i) => (
            <button
              key={n.id}
              className={i === index ? 'highlight' : ''}
              onClick={() => pick(n)}
            >
              <Dot n={n} />
              <span>
                {n.featuredName && n.featuredName !== n.name
                  ? n.featuredName + ' · '
                  : ''}
                {n.name}
                <small>
                  {n.type}
                  {n.level
                    ? ' · ' + n.parents.map((p) => p.name).join(' / ')
                    : ''}
                </small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
function Dot({ n }) {
  return <i className="dot" style={{ background: color(n, 2) }} />
}
function Links({ n, go }) {
  const paths = [...new Set(n.paths.map((p) => p.slice(0, n.level).join('/')))]
  return paths.map((s) => (
    <div key={s} className="crumb">
      {s
        .split('/')
        .filter(Boolean)
        .map((id) => (
          <button key={id} onClick={() => go(nodes[id])}>
            {nodes[id].name}
            <ChevronRight size={12} />
          </button>
        ))}
    </div>
  ))
}
function Sidebar({
  n,
  go,
  hover,
  setHover,
  layer,
  setLayer,
  view,
  show,
  switchTo,
}) {
  const italyMap = view === 'Map' && italian(n)
  const levels = levelsFor(n),
    max =
      view === 'Map' ? mapLevels(n).length - 1 : Math.min(3, levels.length - 1)
  const [limit, extend] = useState(150)
  const [az, sort] = useState(false)
  const [listLevel, change] = useState(n.level + 1)
  const level =
    view === 'Map' && !n.level
      ? layer
      : italyMap
        ? Math.min(listLevel, max)
        : listLevel
  const choose = (i) => {
    if (i) change(i)
    if (view === 'Map' && !n.level) setLayer(i)
  }
  const featured = level === 0
  const list = featured
    ? cities[n.id].map((c) => nodes[c.id])
    : n.level === 4
      ? []
      : level === 1 && !az
        ? byLevel[1].filter((d) => countryId(d) === countryId(n))
        : n.at(level)
  return (
    <aside>
      <div className="intro">
        {n.level > 0 && <Links n={n} go={go} />}
        <div className="eyebrow">
          {n.level ? <Dot n={n} /> : <i className={'flag ' + countryId(n)} />}
          {n.type}
        </div>
        <h1>{n.name}</h1>
        <p>
          {n.level || countryId(n) !== 'eng'
            ? describe(n)
            : 'Explore the regions, ceremonial counties and local districts of England.'}
        </p>
        {n.level < max && (
          <div className="numbers">
            {Array.from(
              { length: max - n.level },
              (_, k) => k + n.level + 1,
            ).map((i) => (
              <button
                key={i}
                className={level === i ? 'current' : ''}
                onClick={() => choose(i)}
              >
                <b>{n.at(i).length}</b>
                {levels[i]}
              </button>
            ))}
          </div>
        )}
      </div>
      {!n.level && view === 'Map' && (
        <div className="browse">
          <button aria-pressed={featured} onClick={() => choose(0)}>
            Featured cities
          </button>
          <button aria-pressed={!featured} onClick={() => choose(1)}>
            All areas
          </button>
        </div>
      )}
      {italyMap && n.level >= 2 ? (
        <>
          {n.level === 3 && (
            <div className="end">
              The map outlines the provincial area of {mapFocus(n).name}.
            </div>
          )}
          <div className="items">
            <button
              onClick={() => {
                setHover(null)
                switchTo('Nested sets')
              }}
            >
              <Shapes size={16} /> View municipalities in Nested sets{' '}
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      ) : n.children.length > 0 ? (
        <>
          <div className="sectionTitle">
            <h2>
              {featured
                ? 'Selected destinations'
                : level === 2 && countryId(n) === 'eng'
                  ? 'Ceremonial counties'
                  : level === 4
                    ? 'Selected places'
                    : levels[level]}
            </h2>
            <span>{list.length}</span>
            {level === 1 && (
              <button
                aria-label="Sort alphabetically"
                title="Sort alphabetically"
                aria-pressed={az}
                className={az ? 'sorted' : ''}
                onClick={() => sort(!az)}
              >
                <ArrowDownAZ size={18} />
              </button>
            )}
          </div>
          <div className="items">
            {list.slice(0, italian(n) ? limit : list.length).map((d) => (
              <button
                key={d.id}
                onClick={() => go(d)}
                className={hover === d.id ? 'highlight' : ''}
                onMouseEnter={() => setHover(d.id)}
                onMouseLeave={() => setHover(null)}
              >
                <Dot n={d} />
                <span>
                  {featured ? d.featuredName : d.name}
                  {featured && (
                    <span className="destinationDetail">
                      {french(d)
                        ? d.name + ' · Department'
                        : d.level === 1
                          ? 'London region'
                          : nodes[d.region].name +
                            (d.name !== d.featuredName ? ' · ' + d.name : '')}
                    </span>
                  )}
                  {!featured && (italian(d) || german(d)) && d.level === 2 && (
                    <small> · {d.type}</small>
                  )}
                </span>
                {isPartial(n, d) && <small>Part only</small>}
                <ChevronRight size={16} />
              </button>
            ))}
            {italian(n) && list.length > limit && (
              <button onClick={() => extend(limit + 150)}>Show more</button>
            )}
          </div>
        </>
      ) : (
        <div className="end">
          <MapPin size={18} />
          {french(n)
            ? 'Department boundary'
            : german(n)
              ? 'District-level boundary'
              : 'The map shows the district containing this place.'}
        </div>
      )}
      {n.level > 0 && (
        <div className="sideActions">
          <button onClick={() => show('Compare')}>
            <Columns2 size={16} /> Compare
          </button>
          <button onClick={() => show('Notes')}>
            <NotebookPen size={16} /> Add note
          </button>
        </div>
      )}
    </aside>
  )
}
function Diagram({ view, n, go }) {
  const children =
    n.level === 0
      ? byLevel[1].filter((d) => countryId(d) === countryId(n))
      : n.children
  const card = (a, parent) => (
    <button
      key={a.id}
      onClick={() => go(a)}
      className={a === n ? 'card selected' : 'card'}
    >
      <Dot n={a} />
      <span>
        {a.name}
        <small>
          {a.type}
          {parent && isPartial(parent, a) ? ' · Part only' : ''}
        </small>
      </span>
      <ChevronRight size={15} />
    </button>
  )
  if (view === 'Tree graph')
    return (
      <div className="diagram tree">
        {n.parents.length > 0 && (
          <div className="parents">{n.parents.map((a) => card(a))}</div>
        )}
        <div className="root">
          {n.name}
          <small>{n.type}</small>
        </div>
        {children.length > 0 && (
          <div className="branches">
            {children.map((a) => (
              <div key={a.id}>{card(a, n)}</div>
            ))}
          </div>
        )}
      </div>
    )
  const outer = !n.children.length ? n.parents[0] : n
  const members =
    outer.level === 0
      ? byLevel[1].filter((d) => countryId(d) === countryId(n))
      : outer.children
  return (
    <div className="diagram">
      <div className="set">
        <button className="setTitle" onClick={() => go(outer)}>
          {outer.name} <small>{outer.type}</small>
        </button>
        <div className="groups">
          {members.map((a) => (
            <div key={a.id} style={{ '--hue': color(a) }}>
              {card(a, outer)}
              <div className="chips">
                {a.children
                  .filter((d) =>
                    d.paths.some(
                      (p) => p[outer.level] === outer.id && p[a.level] === a.id,
                    ),
                  )
                  .map((d) => (
                    <button key={d.id} onClick={() => go(d)}>
                      {d.name}
                      {isPartial(a, d) ? ' · Part only' : ''}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
function Compare({ n, go }) {
  const [pair, update] = useState([n, null])
  const [edit, setEdit] = useState(1)
  return (
    <>
      <div className="pair">
        {pair.map((item, i) => (
          <div key={i} className={edit === i ? 'editing' : ''}>
            <button onClick={() => setEdit(i)}>
              {item?.name || 'Choose a place'}
              <ChevronsUpDown size={16} />
            </button>
            <small>{item?.type}</small>
          </div>
        ))}
      </div>
      {edit !== null && (
        <Finder
          key={edit}
          placeholder={'Search for ' + (edit ? 'second' : 'first') + ' place…'}
          onPick={(d) => {
            update(pair.map((a, i) => (i === edit ? d : a)))
            setEdit(edit === 0 && !pair[1] ? 1 : null)
          }}
        />
      )}
      {pair.every(Boolean) ? (
        <>
          <p className="insight">{relation(...pair)}</p>
          <div className="pair">
            {pair.map((a, i) => (
              <div key={i}>
                <Links n={a} go={go} />
                <button className="link" onClick={() => go(a)}>
                  {a.name}
                  <ArrowUpRight size={15} />
                </button>
                <p>{describe(a)}</p>
                {levelsFor(a).map(
                  (t, j) =>
                    j > a.level && (
                      <div key={j} className="metric">
                        {t}
                        <b>{a.at(j).length}</b>
                      </div>
                    ),
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <p>
          Choose two entries to see how their boundaries relate. Try{' '}
          {italian(n)
            ? 'Lazio and Tivoli'
            : french(n)
              ? 'Bretagne and Finistère'
              : german(n)
                ? 'Bavaria and Munich'
                : 'County Durham and North Yorkshire'}
          .
        </p>
      )}
    </>
  )
}
function Notes({ n, go }) {
  const key = 'boundary-atlas:notes:v1'
  const [error, fail] = useState(false)
  const [notes, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {}
    } catch {
      return {}
    }
  })
  function change(e) {
    const next = { ...notes, [n.id]: e.target.value }
    set(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      fail(false)
    } catch {
      fail(true)
    }
  }
  return (
    <>
      <h3>
        {n.name} · {n.type}
      </h3>
      <textarea
        aria-label="Observation"
        placeholder="What did you notice here?"
        value={notes[n.id] || ''}
        onChange={change}
      />
      <small>
        {error
          ? 'Storage unavailable. Copy your text before closing.'
          : 'Notes save automatically in this browser on this device.'}
      </small>
      {Object.entries(notes)
        .filter(([id, note]) => nodes[id] && note.trim() && id !== n.id)
        .map(([id, note]) => (
          <button key={id} className="other" onClick={() => go(nodes[id])}>
            {nodes[id].name}
            <small>{note.slice(0, 70)}</small>
          </button>
        ))}
    </>
  )
}
function Guide({ go, n }) {
  if (italian(n))
    return (
      <div className="guide">
        <h3>How does Italy fit together?</h3>
        <p>
          The map shows regions and provincial areas. Open Nested sets to
          explore municipalities (comuni). Try Lazio → Roma → Tivoli. The
          Metropolitan City of Rome includes Rome itself and 120 other
          municipalities.
        </p>
        <p>
          The middle layer includes provinces, autonomous provinces,
          metropolitan cities, Sicily’s free municipal consortia and statistical
          areas in Valle d’Aosta and Friuli-Venezia Giulia.
        </p>
        <p>
          Boundaries are simplified for exploration. The January 2026 map
          includes the subsequent mergers in Montalto Pavese and Castegnero
          Nanto.
        </p>
        <a href="https://www.istat.it/notizia/confini-delle-unita-amministrative-a-fini-statistici-al-1-gennaio-2018-2/">
          ISTAT · Administrative boundaries
        </a>
      </div>
    )
  if (french(n))
    return (
      <div className="guide">
        <h3>How does France fit together?</h3>
        <p>
          Choose a region to explore its departments. The atlas follows France’s
          geographic divisions. Local government structures can differ within
          them.
        </p>
        <p>
          Metropolitan France includes Corsica. The five overseas regions appear
          below it at separate scales. Each covers the same area as its single
          department.
        </p>
        <p>
          Search for Guyane or French Guiana to explore France in South America.
        </p>
        <a href="https://www.data.gouv.fr/datasets/contours-administratifs">
          IGN · Contours administratifs (2026)
        </a>
      </div>
    )
  if (german(n))
    return (
      <div className="guide">
        <h3>How does Germany fit together?</h3>
        <p>
          Choose a federal state (Land) to see its districts and independent
          cities. This map goes directly to the district level, skipping
          intermediate administrative regions. Municipalities are outside its
          scope.
        </p>
        <p>
          Try searching for Munich or München. The city manages its own district
          services, so it is separate from the surrounding district of the same
          name.
        </p>
        <p>
          Berlin and Hamburg each cover the same area at both levels. Bremen
          includes two cities.
        </p>
        <h3>Map data</h3>
        <p>
          VG250, 31 December 2025. Land boundaries simplified for display.{' '}
          <Credit />
        </p>
      </div>
    )
  return (
    <div className="guide">
      <h3>How does England fit together?</h3>
      <p>
        Start with a region, then select a ceremonial county and a district.
        Drag to pan and scroll or pinch to zoom. Switch layers in the top right.
        Use the tree to follow one branch, or nested sets to see groups side by
        side.
      </p>
      <p>
        Regions group places for statistics. Ceremonial counties define areas
        for lieutenancy. Districts represent local government areas, including
        boroughs and unitary authorities. The 388 cities, towns and localities
        are examples. The map stops at district boundaries.
      </p>
      <h3>Does every boundary fit inside another?</h3>
      <p>
        A partition divides a whole into parts with no overlap. Regions and
        ceremonial counties each partition England, yet their lines can cross.
        Try{' '}
        <button className="link" onClick={() => go(nodes.nyo)}>
          North Yorkshire
        </button>
        , which spans two regions, or{' '}
        <button
          className="link"
          onClick={() => go(nodes['d-stockton-on-tees'])}
        >
          Stockton-on-Tees
        </button>
        , which spans two counties. “Part only” marks these intersections.
        Opening an entry shows the whole area.
      </p>
      <h3>Sources and scope</h3>
      <p>
        December 2026 edition. Map paths simplify May 2026 boundaries.
        Surrounding coastlines use Natural Earth data. The River Tees split is
        approximated from wards. Small islands may be omitted. Use this map for
        orientation only.
      </p>
      <a href="https://www.ons.gov.uk/methodology/geography/ukgeographies/administrativegeography/england">
        ONS · Geography of England
      </a>
      <a href="https://www.arcgis.com/home/item.html?id=2765f2f9aeee413eac318d40a3afff73">
        ONS · District boundaries
      </a>
      <a href="https://www.arcgis.com/home/item.html?id=f642baf54ffc40f99f8030d120e507fa">
        ONS · Ward boundaries
      </a>
      <a href="https://www.gov.uk/guidance/local-government-structure-and-elections">
        GOV.UK · Local government
      </a>
      <a href="https://www.gov.uk/government/publications/list-of-cities/list-of-cities-html">
        Cabinet Office · List of cities
      </a>
      <p>
        Contains OS data © Crown copyright and database right 2026. Contains
        National Statistics data © Crown copyright and database right 2026.
        Available under the{' '}
        <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">
          Open Government Licence v3.0
        </a>
        .
      </p>
    </div>
  )
}
function Modal({ title, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <div className="dialogTitle">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </article>
    </dialog>
  )
}
const views = { Map: MapIcon, 'Tree graph': GitFork, 'Nested sets': Shapes }
const fromUrl = () =>
  Object.hasOwn(nodes, location.hash.slice(1))
    ? nodes[location.hash.slice(1)]
    : nodes.eng
function initialLayer(n) {
  return n.level ? Math.min(n.level + 1, mapLevels(n).length - 1) : 0
}
function App() {
  const [n, select] = useState(fromUrl)
  const [view, switchTo] = useState('Map')
  const [layer, setLayer] = useState(initialLayer(n))
  const [hover, setHover] = useState(null)
  const [modal, show] = useState(null)
  function load(d) {
    select(d)
    setHover(null)
    setLayer(initialLayer(d))
    show(null)
    document.title = d.name + ' · Boundary Atlas'
  }
  function go(d) {
    if (d !== n) history.pushState(null, '', '#' + d.id)
    load(d)
  }
  useEffect(() => {
    const pop = () => load(fromUrl())
    pop()
    addEventListener('popstate', pop)
    return () => removeEventListener('popstate', pop)
  }, [])
  return (
    <>
      <header>
        <button
          className="brand"
          onClick={() => {
            go(n.at(0)[0])
            switchTo('Map')
          }}
        >
          <img src="/atlas.svg" width="34" height="34" alt="" />
          Boundary Atlas
        </button>
        <Finder onPick={go} global placeholder="Search the atlas…" />
        <nav>
          <select
            aria-label="Country"
            value={n.paths[0][0]}
            onChange={(e) => go(nodes[e.target.value])}
          >
            <option value="eng">England</option>
            <option value="de">Germany</option>
            <option value="fr">France</option>
            <option value="it">Italy</option>
          </select>
          <button onClick={() => show('Compare')} aria-label="Compare">
            <Columns2 />
            <span>Compare</span>
          </button>
          <button onClick={() => show('Notes')} aria-label="Notes">
            <NotebookPen />
            <span>Notes</span>
          </button>
          <button onClick={() => show('Atlas guide')} aria-label="Atlas guide">
            <CircleHelp />
            <span>Guide</span>
          </button>
        </nav>
      </header>
      <main>
        <Sidebar
          key={n.id}
          {...{ n, go, layer, setLayer, view, hover, setHover, show, switchTo }}
        />
        <section className="canvas">
          <div className="bar">
            <div className="tabs float">
              {Object.entries(views).map(([name, Icon]) => (
                <button
                  key={name}
                  aria-pressed={view === name}
                  onClick={() => {
                    switchTo(name)
                    setHover(null)
                  }}
                >
                  <Icon size={17} />
                  {name}
                </button>
              ))}
            </div>
            {view === 'Map' && <LayerPicker {...{ n, layer, setLayer }} />}
          </div>
          {view === 'Map' ? (
            <AtlasMap n={mapFocus(n)} {...{ go, layer, hover, setHover }} />
          ) : (
            <Diagram key={n.id + view} {...{ n, view, go }} />
          )}
        </section>
      </main>
      {modal && (
        <Modal title={modal} close={() => show(null)}>
          {modal === 'Compare' ? (
            <Compare {...{ n, go }} />
          ) : modal === 'Notes' ? (
            <Notes {...{ n, go }} />
          ) : (
            <Guide n={n} go={go} />
          )}
        </Modal>
      )}
      {import.meta.env.PROD && <Analytics />}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
