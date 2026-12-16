/* Private candidate only. No addresses, credentials or location persistence. */
function createNationalImagery(map) {
  const services = [
    { name: 'USGS NAIP + HRO', url: 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer' },
    { name: 'USGS NAIP', url: 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer' },
  ];
  const wm = 20037508.342789244;
  let selected = null, request = 0, controller, lastPoint = null;
  const control = L.control({ position: 'bottomleft' });
  const panel = document.createElement('div');
  panel.className = 'ts-imagery-status';
  const status = document.createElement('div');
  const retry = document.createElement('button');
  retry.type = 'button'; retry.textContent = 'Retry imagery';
  retry.style.cssText = 'margin-top:5px;padding:3px 7px;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:4px;cursor:pointer';
  panel.append(status, retry);
  retry.addEventListener('click', () => { const c = map.getCenter(); choose(c.lat, c.lng); });
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  control.onAdd = () => { L.DomEvent.disableClickPropagation(panel); return panel; };
  control.addTo(map);
  const say = text => { status.textContent = text; retry.hidden = !map.hasLayer(layer); };
  const nativeZoom = (lat, metres) => Math.min(20, Math.floor(2 * Math.log2(156543.03392804097 * Math.cos(lat * Math.PI / 180) / metres)) / 2);
  const metresOf = a => {
    const unit = String(a.resolution_units || '').trim().toUpperCase();
    const n = Number(a.resolution_value);
    if (!(n > 0)) return null;
    if (/^(METER|METRE|M)$/.test(unit)) return n;
    if (/^(FEET|FOOT|FT)$/.test(unit)) return n * 0.3048;
    if (/^(INCH|IN|INCHES)$/.test(unit)) return n * 0.0254;
    return null;
  };
  const blocks = new Map();
  function imageBlock(current, coords) {
    const bx = Math.floor(coords.x / 4), by = Math.floor(coords.y / 4);
    const key = `${current.url}/${current.ids.join(',')}/${coords.z}/${bx}/${by}`;
    if (blocks.has(key)) return blocks.get(key);
    const promise = new Promise((resolve, reject) => {
      const span = 2 * wm / (2 ** coords.z);
      const x = bx * 4 * span - wm, y = wm - by * 4 * span;
      const query = new URLSearchParams({
        f: 'image', bbox: [x, y - 4 * span, x + 4 * span, y].join(','),
        bboxSR: '3857', imageSR: '3857', size: '1024,1024',
        format: 'png32', interpolation: 'RSP_NearestNeighbor',
        mosaicRule: JSON.stringify({ mosaicMethod: 'esriMosaicLockRaster', lockRasterIds: current.ids, mosaicOperation: 'MT_FIRST' }),
      });
      const img = new Image(); img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => { img.onload = img.onerror = null; img.src = ''; reject(new Error('Imagery tile timed out')); }, 30000);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); reject(new Error('Imagery tile unavailable')); };
      img.src = current.url + '/exportImage?' + query;
    });
    blocks.set(key, promise);
    if (blocks.size > 12) blocks.delete(blocks.keys().next().value);
    return promise;
  }
  const NationalLayer = L.GridLayer.extend({
    createTile(coords, done) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const current = selected;
      if (!current) { setTimeout(() => done(null, canvas), 0); return canvas; }
      imageBlock(current, coords).then(img => {
        const sx = ((coords.x % 4) + 4) % 4 * 256, sy = ((coords.y % 4) + 4) % 4 * 256;
        canvas.getContext('2d').drawImage(img, sx, sy, 256, 256, 0, 0, 256, 256);
        done(null, canvas);
      }, error => done(error, canvas));
      return canvas;
    },
  });
  const layer = new NationalLayer({
    maxZoom: 22, maxNativeZoom: 20, tileSize: 256, keepBuffer: 1,
    attribution: 'Public-domain imagery: <a href="https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer" target="_blank" rel="noopener">USGS</a>, USDA, The National Map',
  });
  const failed = new Set();
  const tileKey = e => `${e.coords.z}/${e.coords.x}/${e.coords.y}`;
  layer.on('tileerror', e => {
    failed.add(tileKey(e));
    if (map.hasLayer(layer)) say('Some USGS imagery tiles are unavailable. Do not trace missing areas; retry the address lookup.');
  });
  layer.on('tileload', e => failed.delete(tileKey(e)));
  layer.on('load', () => { if (map.hasLayer(layer) && !failed.size) say(describe()); });
  function describe() {
    if (!selected) return 'USGS imagery unavailable here. Try another location; no high-resolution coverage is guaranteed.';
    const date = selected.acquired > 0 && selected.acquired < 4102444800000
      ? new Date(selected.acquired).toISOString().slice(0, 10) : selected.year ? `${selected.year} catalog` : 'date unknown';
    return `${selected.name} · ${Number(selected.metres.toFixed(3))} m/pixel · ${date} · native view ≤ ${selected.zoom}. Approximate, not survey-grade.` +
      (selected.partial ? ' One catalog could not be checked.' : '');
  }
  function applyCap() {
    if (map.hasLayer(layer)) {
      map.setMaxZoom(selected?.zoom || 16);
      if (map.hasLayer(layer)) say(describe());
    }
  }
  layer.on('add', applyCap);
  async function choose(lat, lng) {
    const seq = ++request;
    controller?.abort(); controller = new AbortController();
    const ctl = controller;
    selected = null; failed.clear(); blocks.clear(); lastPoint = L.latLng(lat, lng);
    retry.disabled = true;
    if (map.hasLayer(layer)) { layer.redraw(); map.setMaxZoom(16); }
    say('Checking public-domain imagery coverage and native resolution…');
    const timeout = setTimeout(() => ctl.abort(), 25000);
    try {
      const query = new URLSearchParams({
        f: 'json', where: 'Category=1', geometry: `${lng},${lat}`,
        geometryType: 'esriGeometryPoint', inSR: '4326',
        spatialRel: 'esriSpatialRelIntersects',
        outFields: 'OBJECTID,Year,resolution_value,resolution_units,acquisition_date',
        returnGeometry: 'false',
      });
      const responses = await Promise.allSettled(services.map(async service => {
        const response = await fetch(service.url + '/query?' + query, { signal: ctl.signal });
        if (!response.ok) throw new Error('Coverage request failed');
        const data = await response.json();
        if (data.error || data.exceededTransferLimit) throw new Error('Coverage metadata incomplete');
        return (data.features || []).flatMap(f => {
          const a = f.attributes, metres = metresOf(a);
          if (!metres || !Number.isInteger(a.OBJECTID)) return [];
          return [{ ...service, metres, id: a.OBJECTID,
            year: Number.isInteger(a.Year) ? a.Year : null,
            acquired: Number(a.acquisition_date) || 0 }];
        });
      }));
      if (seq !== request) return false;
      const records = responses.flatMap(r => r.status === 'fulfilled' ? r.value : []);
      records.sort((a, b) => a.metres - b.metres || b.acquired - a.acquired || (b.year || 0) - (a.year || 0));
      const best = records[0];
      if (best) {
        selected = { ...best, ids: records.filter(r => r.url === best.url && r.metres === best.metres && r.year === best.year).map(r => r.id),
          zoom: nativeZoom(lat, best.metres), partial: responses.some(r => r.status === 'rejected') };
        layer.options.maxNativeZoom = Math.ceil(selected.zoom);
      }
      applyCap();
      if (selected && map.hasLayer(layer)) {
        // Jump before requesting tiles. Do not fetch a whole low-zoom overview
        // and then discard it immediately for the roof-level view.
        const previousZoom = map.getZoom();
        map.setView([lat, lng], selected.zoom, { animate: false });
        if (previousZoom === selected.zoom) layer.redraw();
      } else layer.redraw();
      if (map.hasLayer(layer)) say(describe());
      return !!selected;
    } finally { clearTimeout(timeout); if (seq === request) retry.disabled = false; }
  }
  return { layer, choose, applyCap, describe, say, nativeZoom, metresOf,
    get selection() { return selected; }, get lastPoint() { return lastPoint; } };
}

/* Roof & Sun Planner — vanilla JS. All state in memory. */
(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const FT = 3.28084, FT2 = 10.7639, IN = 0.0254;
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const COLORS = ['#f2a516', '#38bdf8', '#a3e635', '#f472b6', '#c084fc', '#fb7185', '#34d399', '#facc15'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// Typical installer-stocked module formats (length × width in mm → inches). Watts are common bins for each frame size.
const MM = 1 / 25.4;
const FORMATS = [
  { g: '108 half-cell · 1722 × 1134 mm (67.8 × 44.6 in) — most common residential', L: 1722, W: 1134, items: [[400, 'perc'], [410, 'perc'], [420, 'topcon'], [425, 'topcon']] },
  { g: 'N-type 108 · 1762 × 1134 mm (69.4 × 44.6 in)', L: 1762, W: 1134, items: [[430, 'topcon'], [440, 'topcon'], [450, 'topcon'], [460, 'topcon']] },
  { g: '120 half-cell · 1903 × 1134 mm (74.9 × 44.6 in)', L: 1903, W: 1134, items: [[450, 'perc'], [455, 'perc'], [470, 'topcon'], [480, 'topcon']] },
  { g: '132 half-cell · 2094 × 1134 mm (82.4 × 44.6 in) — large residential', L: 2094, W: 1134, items: [[495, 'perc'], [500, 'topcon'], [510, 'topcon']] },
  { g: '144 half-cell · 2278 × 1134 mm (89.7 × 44.6 in) — commercial / ground', L: 2278, W: 1134, items: [[540, 'perc'], [550, 'perc'], [580, 'topcon']] },
  { g: 'Back-contact / HJT premium · 1722 × 1134 mm', L: 1722, W: 1134, items: [[430, 'hjt'], [440, 'hjt']] },
  { g: 'Older 60-cell · 1755 × 1038 mm (69.1 × 40.9 in)', L: 1755, W: 1038, items: [[370, 'perc'], [380, 'perc']] },
];
const TYPE_NAME = { perc: 'Mono PERC', topcon: 'N-type TOPCon', hjt: 'HJT / back-contact' };
const TEMP_CO = { perc: -0.0037, topcon: -0.0030, hjt: -0.0026 };
const PRESETS = [];
FORMATS.forEach((f, gi) => f.items.forEach(([w, t]) => PRESETS.push({ id: `p${gi}_${w}`, group: f.g, w, type: t, L: +(f.L * MM).toFixed(1), W: +(f.W * MM).toFixed(1), label: `${w} W · ${TYPE_NAME[t]} · ${(f.L * MM).toFixed(1)} × ${(f.W * MM).toFixed(1)} in` })));
PRESETS.push({ id: 'custom', group: 'Other', label: 'Custom size / wattage' });
const DEFAULT_PRESET = 'p1_440';

const state = {
  origin: null, faces: [], obstacles: [], measures: [], selected: null,
  drawMode: null, address: '', nextId: 1,
  sunDate: '06-21', sunHour: 12, sunShow: false, showLabels: true, ridgeIn: 18, gkey: null, gsession: null, region: '',
  energy: null, pvCache: {}, omCache: {}, energyTimer: null, energySeq: 0,
};

/* ---------- MAP ---------- */
const map = L.map('map', { zoomControl: true, maxZoom: 22, zoomSnap: 0.5 }).setView([39.13, -76.6], 5);
const esri = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  maxNativeZoom: 19, maxZoom: 22, crossOrigin: true,
  attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
}).addTo(map);
const clarity = L.tileLayer('https://clarity.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  maxNativeZoom: 19, maxZoom: 22, crossOrigin: true, attribution: 'Imagery &copy; Esri Clarity',
});
const labels = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
  maxNativeZoom: 19, maxZoom: 22, opacity: 0.8,
});
// Maryland iMAP 6-inch statewide orthoimagery — read from the state's pre-rendered tile cache (512 px tiles on a
// shifted grid), re-cut onto the map grid on a canvas. Far sharper than global satellite and avoids WMS blank tiles.
const MD_URL = 'https://mdgeodata.md.gov/imagery/rest/services/SixInch/SixInchImagery/MapServer/tile/';
const MD_OX = -20037700, MD_OY = 30241100, MD_R0 = 2445.9849051255187, WM = 20037508.342789244;
const MDCache = L.GridLayer.extend({
  createTile(coords, done) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const z = coords.z, res = 2 * WM / 256 / Math.pow(2, z);
    if (z < 8) { setTimeout(() => done(null, c), 0); return c; }
    const Lv = Math.min(14, z - 6), ts = 512 * MD_R0 / Math.pow(2, Lv);
    const X0 = coords.x * 256 * res - WM, Y0 = WM - coords.y * 256 * res, X1 = X0 + 256 * res, Y1 = Y0 - 256 * res;
    const cs = Math.floor((X0 - MD_OX) / ts), ce = Math.floor((X1 - MD_OX - 1e-6) / ts);
    const rs = Math.floor((MD_OY - Y0) / ts), re = Math.floor((MD_OY - Y1 - 1e-6) / ts);
    const ctx = c.getContext('2d'); let pending = 0, ok = 0;
    const fin = () => { if (--pending === 0) done(null, c); };
    for (let r = rs; r <= re; r++) for (let col = cs; col <= ce; col++) {
      pending++;
      const img = new Image(); img.crossOrigin = 'anonymous';
      const dx = (MD_OX + col * ts - X0) / res, dy = (Y0 - (MD_OY - r * ts)) / res, sz = ts / res;
      let tries = 0;
      img.onload = () => { ctx.drawImage(img, dx, dy, sz, sz); ok++; fin(); };
      img.onerror = () => { if (tries++ < 2) setTimeout(() => { img.src = `${MD_URL}${Lv}/${r}/${col}?r=${tries}`; }, 500 * tries); else fin(); };
      img.src = `${MD_URL}${Lv}/${r}/${col}`;
    }
    return c;
  },
});
const mdSix = new MDCache({ maxZoom: 22, tileSize: 256, attribution: 'Imagery &copy; Maryland iMAP / DoIT (6-inch)' });
// Esri underlay shows through wherever a Maryland tile is missing, so there are never blank squares
const mdBackfill = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 22, zIndex: 0 });
mdSix.setZIndex(1);
mdSix.on('add', () => { if (!map.hasLayer(mdBackfill)) mdBackfill.addTo(map); mdBackfill.bringToBack(); });
mdSix.on('remove', () => { if (map.hasLayer(mdBackfill)) map.removeLayer(mdBackfill); });
const national = createNationalImagery(map);
let googleSat = null, baseLayer = esri;
const layerCtl = L.control.layers({ 'Satellite (Esri World Imagery)': esri, 'Satellite (Esri Clarity)': clarity, 'Maryland 6-inch aerial (MD iMAP)': mdSix, 'Public-domain USGS (resolution-aware)': national.layer }, { 'Street labels': labels }, { position: 'topright' }).addTo(map);
function capImagery(layer) {
  if (layer === national.layer) return national.applyCap();
  map.setMaxZoom(layer === mdSix ? 20 : layer === googleSat ? 22 : 19);
  national.say(layer === mdSix ? 'Maryland iMAP · 6-inch aerial · cache view ≤ 20. Approximate, not survey-grade.'
    : layer === googleSat ? 'Google satellite · configured account source'
    : 'Legacy Esri imagery · cached level ≤ 19; local ground resolution unverified.');
}
map.on('baselayerchange', async (e) => {
  baseLayer = e.layer;
  capImagery(baseLayer);
  if (baseLayer === national.layer && !national.selection) {
    const c = map.getCenter(); await national.choose(c.lat, c.lng);
  }
});
capImagery(baseLayer);
let coverageTimer;
map.on('moveend', () => {
  clearTimeout(coverageTimer);
  if (baseLayer !== national.layer || !national.lastPoint || map.distance(map.getCenter(), national.lastPoint) < 750) return;
  coverageTimer = setTimeout(() => {
    if (baseLayer === national.layer) { const c = map.getCenter(); national.choose(c.lat, c.lng); }
  }, 350);
});
function setBase(layer) {
  if (baseLayer === layer) { capImagery(layer); return; }
  [esri, clarity, mdSix, googleSat, national.layer].forEach((l) => { if (l && map.hasLayer(l)) map.removeLayer(l); });
  layer.addTo(map); layer.bringToBack(); if (layer === mdSix) mdBackfill.bringToBack(); baseLayer = layer; capImagery(layer);
}
async function pickImagery() {
  if (googleSat) return setBase(googleSat);
  if (state.region === 'MD') return setBase(mdSix);
  setBase(national.layer);
  if (state.origin) await national.choose(state.origin.lat, state.origin.lng);
}
/* on-map sun path toggle (default off) */
const SunToggle = L.Control.extend({
  options: { position: 'topleft' },
  onAdd() {
    const b = L.DomUtil.create('button', 'sun-toggle');
    b.type = 'button'; b.id = 'sun-toggle'; b.title = 'Show sun path & shadow direction';
    b.setAttribute('aria-label', 'Show sun path and shadow direction'); b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg><span>Sun path</span>';
    L.DomEvent.disableClickPropagation(b);
    L.DomEvent.on(b, 'click', () => setSunShow(!state.sunShow, true));
    return b;
  },
});
new SunToggle().addTo(map);
const LabelToggle = L.Control.extend({
  options: { position: 'topleft' },
  onAdd() {
    const b = L.DomUtil.create('button', 'sun-toggle lbl-toggle on');
    b.type = 'button'; b.id = 'lbl-toggle'; b.title = 'Hide measurement labels (easier corner editing)'; b.setAttribute('aria-pressed', 'true');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h12l5 5-5 5H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="12" r="1.6" fill="currentColor"/></svg><span>Labels</span>';
    L.DomEvent.disableClickPropagation(b);
    L.DomEvent.on(b, 'click', () => {
      state.showLabels = !state.showLabels; b.classList.toggle('on', state.showLabels); b.setAttribute('aria-pressed', String(state.showLabels));
      b.title = state.showLabels ? 'Hide measurement labels (easier corner editing)' : 'Show measurement labels'; renderMap();
    });
    return b;
  },
});
new LabelToggle().addTo(map);
function setSunShow(on, fromMap) {
  state.sunShow = on;
  const cb = document.getElementById('sun-show'); if (cb) cb.checked = on;
  const b = document.getElementById('sun-toggle');
  if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Hide sun path & shadow direction' : 'Show sun path & shadow direction'; }
  if (on && fromMap && map.getZoom() < 16) toast('Zoom in on a house to see its sun path.');
  drawSun();
}
L.control.scale({ imperial: true, metric: false, position: 'bottomright' }).addTo(map);

const facesLayer = L.layerGroup().addTo(map);
const panelsLayer = L.layerGroup().addTo(map);
const labelsLayer = L.layerGroup().addTo(map);
const sunLayer = L.layerGroup().addTo(map);
const miscLayer = L.layerGroup().addTo(map);
let homeMarker = null;

map.pm.setGlobalOptions({ snappable: true, snapDistance: 12, allowSelfIntersection: false });
map.pm.setLang('en');

/* ---------- LOCAL GEOMETRY (meters, x=east, y=north) ---------- */
function ensureOrigin() {
  if (!state.origin) { const c = map.getCenter(); state.origin = { lat: c.lat, lng: c.lng }; }
  return state.origin;
}
function toXY(ll) {
  const o = ensureOrigin();
  return [(ll.lng - o.lng) * 111320 * Math.cos(o.lat * D2R), (ll.lat - o.lat) * 110574];
}
function toLL(p) {
  const o = ensureOrigin();
  return L.latLng(o.lat + p[1] / 110574, o.lng + p[0] / (111320 * Math.cos(o.lat * D2R)));
}
function ringOf(layer) { const r = layer.getLatLngs(); return (Array.isArray(r[0]) ? r[0] : r); }
function polyArea(pts) { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
function centroid(pts) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; const f = p[0] * q[1] - q[0] * p[1]; a += f; cx += (p[0] + q[0]) * f; cy += (p[1] + q[1]) * f; }
  if (Math.abs(a) < 1e-9) return pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]);
  return [cx / (3 * a), cy / (3 * a)];
}
function pointIn(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function segX(a, b, c, d) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
  return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)) && d1 !== 0 && d2 !== 0 && d3 !== 0 && d4 !== 0;
}
function edgesCross(A, B) {
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++)
    if (segX(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length])) return true;
  return false;
}
function rectInside(rect, poly) {
  for (const c of rect) if (!pointIn(c, poly)) return false;
  for (const v of poly) if (pointIn(v, rect)) return false;
  return !edgesCross(rect, poly);
}
function ptSegDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function rectSegDist(rect, a, b) {
  let m = Infinity;
  for (let i = 0; i < 4; i++) {
    const r0 = rect[i], r1 = rect[(i + 1) % 4];
    if (segX(r0, r1, a, b)) return 0;
    m = Math.min(m, ptSegDist(r0, a, b), ptSegDist(a, r0, r1), ptSegDist(b, r0, r1));
  }
  return m;
}
function overlaps(A, B) { return edgesCross(A, B) || pointIn(A[0], B) || pointIn(B[0], A); }
function compass(az) { const n = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']; return n[Math.round(((az % 360) + 360) % 360 / 22.5) % 16]; }
const norm360 = (a) => ((a % 360) + 360) % 360;
const fmt = (n, d = 0) => (isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—');
const ftin = (m) => { const tIn = m * FT * 12; let f = Math.floor(tIn / 12), i = Math.round(tIn - f * 12); if (i === 12) { f++; i = 0; } return `${f}′ ${i}″`; };

/* inset polygon by d meters (local coords) using turf.buffer on lat/lng */
function insetPolys(pts, d) {
  if (d <= 0.001) return [pts];
  const ring = pts.map((p) => { const ll = toLL(p); return [ll.lng, ll.lat]; });
  ring.push(ring[0]);
  try {
    const b = turf.buffer(turf.polygon([ring]), -d, { units: 'meters', steps: 1 });
    if (!b) return [];
    const g = b.geometry; const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    return polys.map((pc) => pc[0].slice(0, -1).map(([lng, lat]) => toXY(L.latLng(lat, lng)))).filter((p) => p.length >= 3);
  } catch (e) { return [pts]; }
}

/* ---------- SETTINGS ---------- */
function panelSpec() {
  return {
    w: bounded('#p-watts',50,800,440),
    L: bounded('#p-len',20,100,67.8) * IN,
    W: bounded('#p-wid',15,60,44.6) * IN,
    orient: $('#p-orient').value,
    setback: bounded('#p-setback',0,72,18) * IN,
    gap: bounded('#p-gap',0,12,.75) * IN,
    code: $('#p-code').value,
    eave: bounded('#p-eave',0,72,6) * IN,
    sprink: $('#p-sprink').checked,
    type: $('#p-type').value || 'topcon',
  };
}
function specLine() {
  const s = panelSpec(); const area = s.L * s.W; const eff = s.w / (area * 1000) * 100;
  $('#spec-line').innerHTML = `<b>${s.w} W</b> · ${TYPE_NAME[s.type]} · ${(s.L / IN).toFixed(1)} × ${(s.W / IN).toFixed(1)} in · ${(area * FT2).toFixed(1)} ft² · <b>${eff.toFixed(1)}%</b> efficient`;
}
function initPresets() {
  const sel = $('#preset');
  let og = null, last = '';
  PRESETS.forEach((p) => {
    if (p.group !== last) { og = document.createElement('optgroup'); og.label = p.group; sel.appendChild(og); last = p.group; }
    const o = document.createElement('option'); o.value = p.id; o.textContent = p.label; og.appendChild(o);
  });
  sel.value = DEFAULT_PRESET;
  const apply = () => {
    const p = PRESETS.find((x) => x.id === sel.value);
    if (p && p.w) { $('#p-watts').value = p.w; $('#p-len').value = p.L; $('#p-wid').value = p.W; $('#p-type').value = p.type; }
    specLine();
  };
  sel.addEventListener('change', () => { apply(); relayoutAll(); scheduleEnergy(); });
  ['#p-watts', '#p-len', '#p-wid'].forEach((id) => $(id).addEventListener('input', () => { sel.value = 'custom'; specLine(); relayoutAll(); }));
  $('#p-type').addEventListener('change', () => { specLine(); scheduleEnergy(); });
  ['#p-orient', '#p-setback', '#p-gap', '#p-eave', '#p-sprink'].forEach((id) => $(id).addEventListener('input', relayoutAll));
  $('#p-code').addEventListener('change', () => { const u = $('#p-code').value === 'uniform'; $('#uni-wrap').hidden = !u; $('#spr-wrap').hidden = u; $('#p-eave').closest('label').hidden = u; relayoutAll(); });
  apply();
  const ps = $('#ac-pitch');
  for (let i = 0; i <= 14; i++) { const o = document.createElement('option'); o.value = i; o.textContent = (i ? i + '/12' : 'Flat') + ' · ' + (Math.atan(i / 12) * R2D).toFixed(0) + '°'; if (i === 6) o.selected = true; ps.appendChild(o); }
}

/* ---------- FACES ---------- */
function faceTilt(f) { return f.mount === 'rack' ? f.rackTilt : (f.tiltDeg != null ? f.tiltDeg : Math.atan(f.pitch / 12) * R2D); }
function makeFace(latlngs, opts = {}) {
  const id = state.nextId++;
  const color = COLORS[(id - 1) % COLORS.length];
  const layer = L.polygon(latlngs, { color, weight: 2.5, fillColor: color, fillOpacity: 0.12, dashArray: null });
  const f = { id, name: opts.name || `Roof face ${id}`, layer, color, pitch: opts.pitch ?? 6, az: opts.az ?? 180,
    mount: opts.mount || 'flush', rackTilt: 20, shade: 0, removed: new Set(), panels: [], n: 0, kw: 0,
    tiltDeg: opts.tiltDeg ?? null, enabled: opts.enabled ?? true, sunHours: opts.sunHours ?? null, src: opts.src || 'traced', clr: [] };
  if (opts.tiltDeg != null) f.pitch = Math.max(0, Math.min(14, Math.round(12 * Math.tan(opts.tiltDeg * D2R))));
  layer.addTo(facesLayer);
  layer.on('click', (e) => { if (state.drawMode) return; L.DomEvent.stopPropagation(e); selectFace(f.id); });
  layer.on('pm:edit', () => { f.manuallyEdited = true; relayoutAll(); });
  layer.on('pm:vertexremoved', () => relayoutAll());
  if (opts.az == null) f.az = guessAzimuth(f);
  state.faces.push(f);
  if (!opts.noLayout) relayoutAll(true);
  return f;
}
function guessAzimuth(f) {
  const pts = ringOf(f.layer).map(toXY);
  let best = 0, dir = [1, 0];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]; const dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy);
    if (l > best) { best = l; dir = [dx / l, dy / l]; }
  }
  // two normals of the longest edge; pick the one facing closest to south
  const nA = [dir[1], -dir[0]], nB = [-dir[1], dir[0]];
  const azN = (v) => norm360(Math.atan2(v[0], v[1]) * R2D);
  const a1 = azN(nA), a2 = azN(nB);
  const dist = (a) => Math.abs(((a - 180 + 540) % 360) - 180);
  return Math.round(dist(a1) <= dist(a2) ? a1 : a2);
}
function faceStats(f) {
  const pts = ringOf(f.layer).map(toXY);
  const plan = Math.abs(polyArea(pts));
  const tilt = f.mount === 'rack' ? 0 : faceTilt(f);
  const sloped = plan / Math.cos(tilt * D2R);
  const edges = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  return { pts, plan, sloped, edges, perim: edges.reduce((a, b) => a + b, 0) };
}

/* Edge classes relative to the face's downslope direction d (local xy). */
function classifyEdges(pts, az) {
  const d = [Math.sin(az * D2R), Math.cos(az * D2R)];
  const ccw = polyArea(pts) > 0;
  return pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length]; const dx = q[0] - p[0], dy = q[1] - p[1]; const l = Math.hypot(dx, dy) || 1;
    const n = ccw ? [dy / l, -dx / l] : [-dy / l, dx / l];
    const dot = n[0] * d[0] + n[1] * d[1];
    const side = n[0] * Math.cos(az * D2R) - n[1] * Math.sin(az * D2R); // + = right side looking downslope
    return { type: dot > 0.85 ? 'eave' : dot < -0.85 ? 'ridge' : 'rake', side, len: l };
  });
}
const PATH = 36 * IN, HIP = 18 * IN;
function isLowSlope(f) { return f.mount === 'rack' || faceTilt(f) <= Math.atan(2 / 12) * R2D + 0.01; }
/* per-edge clearance (m) for a face. pathSide: 'L' | 'R' | 'both' | null */
function faceClearances(f, edges, spec, pathSide) {
  if (spec.code === 'uniform') return edges.map(() => spec.setback);
  if (isLowSlope(f)) return edges.map(() => Math.max(spec.eave, 12 * IN));
  return edges.map((e) => {
    if (e.type === 'eave') return spec.eave;
    if (e.type === 'ridge') return state.ridgeIn * IN;
    const isPath = pathSide === 'both' || (pathSide === 'R' && e.side > 0) || (pathSide === 'L' && e.side <= 0);
    return isPath ? PATH : HIP;
  });
}
function layoutFace(f, pathSide) {
  const spec = panelSpec();
  const pts = ringOf(f.layer).map(toXY);
  f.panels = []; f.n = 0; f.kw = 0; f.clr = []; f.edgeInfo = [];
  if (pts.length < 3) return;
  const edges = classifyEdges(pts, f.az);
  f.edgeInfo = edges;
  if (!f.enabled) { f.clr = edges.map(() => 0); return; }
  const sides = pathSide !== undefined ? [pathSide] : (spec.code === 'irc' && !isLowSlope(f) ? ['L', 'R'] : [null]);
  let bestRun = null;
  for (const side of sides) {
    const clr = faceClearances(f, edges, spec, side);
    const run = layoutWith(f, pts, clr, spec);
    if (!bestRun || run.list.length > bestRun.list.length) bestRun = { ...run, clr, side };
  }
  f.clr = bestRun.clr; f.pathSide = bestRun.side; f.orientUsed = bestRun.orient;
  f.panelDims = bestRun.dims;
  f.panels = bestRun.list.map((rect, i) => ({ key: i, ll: rect.map((q) => toLL(bestRun.fromUD(q))) }));
  f.n = f.panels.filter((p) => !f.removed.has(p.key)).length;
  f.kw = (f.n * spec.w) / 1000;
}
function layoutWith(f, pts, clr, spec) {
  const tilt = faceTilt(f);
  const az = f.az * D2R;
  const d = [Math.sin(az), Math.cos(az)];
  const u = [Math.cos(az), -Math.sin(az)];
  const toUD = (p) => [p[0] * u[0] + p[1] * u[1], p[0] * d[0] + p[1] * d[1]];
  const fromUD = (q) => [q[0] * u[0] + q[1] * d[0], q[0] * u[1] + q[1] * d[1]];
  const P = pts.map(toUD);
  const E = P.map((p, i) => [p, P[(i + 1) % P.length], clr[i]]).filter((e) => e[2] > 0.001);
  const obstacles = state.obstacles.map((o) => { const op = ringOf(o).map(toXY); const g = insetPolys(op, -0.15); return (g[0] || op).map(toUD); });
  const orients = spec.orient === 'auto' ? ['portrait', 'landscape'] : [spec.orient];
  const lat = ensureOrigin().lat;
  const winterAlt = Math.max(12, 90 - Math.abs(lat) - 23.44) * D2R;
  const us = P.map((p) => p[0]), ds = P.map((p) => p[1]);
  const u0 = Math.min(...us), u1 = Math.max(...us), d0 = Math.min(...ds), d1 = Math.max(...ds);
  let best = { list: [], orient: orients[0], fromUD, dims: null };
  for (const orient of orients) {
    const across = orient === 'portrait' ? spec.W : spec.L;
    const slopeLen = orient === 'portrait' ? spec.L : spec.W;
    const planAlong = slopeLen * Math.cos(tilt * D2R);
    let rowPitch = planAlong + spec.gap;
    if (f.mount === 'rack') rowPitch = planAlong + (slopeLen * Math.sin(tilt * D2R)) / Math.tan(winterAlt) + spec.gap;
    const colPitch = across + spec.gap;
    const K = 6;
    let local = [];
    for (let ku = 0; ku < K; ku++) for (let kd = 0; kd < K; kd++) {
      const cand = [];
      for (let dd = d0 + kd / K * rowPitch; dd + planAlong <= d1 + 1e-6; dd += rowPitch) {
        for (let uu = u0 + ku / K * colPitch; uu + across <= u1 + 1e-6; uu += colPitch) {
          const rect = [[uu, dd], [uu + across, dd], [uu + across, dd + planAlong], [uu, dd + planAlong]];
          if (!rectInside(rect, P)) continue;
          if (E.some(([a, b, c]) => rectSegDist(rect, a, b) < c - 1e-4)) continue;
          if (obstacles.some((ob) => overlaps(rect, ob))) continue;
          cand.push(rect);
        }
      }
      if (cand.length > local.length) local = cand;
    }
    if (local.length > best.list.length) best = { list: local, orient, fromUD, dims: { across, planAlong } };
  }
  return best;
}
function planRoofArea() { return state.faces.reduce((a, f) => a + Math.abs(polyArea(ringOf(f.layer).map(toXY))), 0); }
function arrayPlanArea() { return state.faces.reduce((a, f) => a + (f.panelDims ? f.n * f.panelDims.across * f.panelDims.planAlong : 0), 0); }
/* Full relayout. In fire-code mode, applies IRC R324.6.2 ridge rule: 18 in if arrays <= 33% of plan roof area
   (66% with sprinklers), otherwise 36 in. keepRemoved preserves user-removed panels. */
function relayoutAll(keepRemoved, quiet) {
  const spec = panelSpec();
  if (keepRemoved !== true) state.faces.forEach((f) => f.removed.clear());
  const doAll = () => {
    state.faces.forEach((f) => layoutFace(f));
    const usedFaces = state.faces.filter((f) => f.n > 0 && !isLowSlope(f));
    if (spec.code === 'irc' && usedFaces.length === 1 && state.faces.filter((f) => !isLowSlope(f)).length === 1) layoutFace(usedFaces[0], 'both');
  };
  if (spec.code === 'irc') {
    state.ridgeIn = 18; doAll();
    const roof = planRoofArea(), thr = spec.sprink ? 0.66 : 0.33;
    state.coverage = roof ? arrayPlanArea() / roof : 0;
    if (state.coverage > thr) { state.ridgeIn = 36; doAll(); state.coverage = roof ? arrayPlanArea() / roof : 0; }
  } else { doAll(); const roof = planRoofArea(); state.coverage = roof ? arrayPlanArea() / roof : 0; }
  if (quiet === true) { renderMapOnly(); renderCodeCheck(); scheduleEnergy(); } else afterChange();
}
function renderCodeCheck() {
 const spec=panelSpec();
 $('#code-sum').textContent='Spacing assumptions (not a permit check)';
 $('#code-check').textContent=spec.code==='uniform'
 ? 'Uniform edge gap: '+Math.round(spec.setback/IN)+' in. Confirm actual required clearances with your local authority.'
 : 'Modeled layout: '+state.ridgeIn+' in ridge gap, 18 in hip/rake gaps and a 36 in pathway where applicable. These are planning assumptions, not verified local requirements. Roof access, structure, electrical design and permits still require professional review.';
}

/* ---------- RENDER ---------- */
function render() { renderMap(); renderFaceList(); renderEditor(); renderTotals(); renderCodeCheck(); }
function renderMap() {
  panelsLayer.clearLayers(); labelsLayer.clearLayers();
  for (const f of state.faces) {
    const sel = f.id === state.selected;
    f.layer.setStyle({ weight: sel ? 3.5 : 2.5, fillOpacity: f.enabled ? (sel ? 0.18 : 0.1) : 0.04, color: f.color, fillColor: f.color, dashArray: f.enabled ? null : '6 5' });
    for (const p of f.panels) {
      const off = f.removed.has(p.key);
      const poly = L.polygon(p.ll, off
        ? { color: '#ffffff', weight: 1, dashArray: '3 3', fillOpacity: 0.05, fillColor: '#fff', pmIgnore: true }
        : { color: '#c9d6ee', weight: 1, fillColor: '#14213f', fillOpacity: 0.88, pmIgnore: true });
      poly.on('click', (e) => {
        L.DomEvent.stopPropagation(e); if (state.drawMode) return;
        if (f.removed.has(p.key)) f.removed.delete(p.key); else f.removed.add(p.key);
        const spec = panelSpec(); f.n = f.panels.filter((q) => !f.removed.has(q.key)).length; f.kw = f.n * spec.w / 1000;
        const roof = planRoofArea(); state.coverage = roof ? arrayPlanArea() / roof : 0;
        afterChange();
      });
      poly.addTo(panelsLayer);
    }
    // face label
    const st = faceStats(f);
    if (!state.showLabels) continue;
    const c = toLL(centroid(st.pts));
    L.marker(c, { interactive: false, pmIgnore: true, icon: L.divIcon({ className: '', html: `<span class="face-label">${esc(f.name)} · ${f.n} panels<small>${compass(f.az)} ${f.az}° · ${fmt(st.sloped * FT2)} ft²</small></span>`, iconSize: [0, 0] }) }).addTo(labelsLayer);
    if (sel) {
      st.pts.forEach((p, i) => {
        const q = st.pts[(i + 1) % st.pts.length];
        // nudge label ~1.2 m outward from the edge so it never covers the corner handles
        const ex = q[0] - p[0], ey = q[1] - p[1], el = Math.hypot(ex, ey) || 1, sgn = polyArea(st.pts) > 0 ? 1 : -1;
        const mid = toLL([(p[0] + q[0]) / 2 + sgn * ey / el * 1.2, (p[1] + q[1]) / 2 - sgn * ex / el * 1.2]);
        L.marker(mid, { interactive: false, pmIgnore: true, icon: L.divIcon({ className: '', html: `<span class="edge-label">${(st.edges[i] * FT).toFixed(1)} ft${f.edgeInfo && f.edgeInfo[i] && f.clr[i] != null ? `<i>${f.edgeInfo[i].type} ${Math.round(f.clr[i] / IN)}″</i>` : ''}</span>`, iconSize: [0, 0] }) }).addTo(labelsLayer);
      });
    }
  }
  for (const m of state.measures) {
    if (!state.showLabels) break;
    const r = m.getLatLngs(); let len = 0; for (let i = 1; i < r.length; i++) len += r[i - 1].distanceTo(r[i]);
    L.marker(r[r.length - 1], { interactive: false, pmIgnore: true, icon: L.divIcon({ className: '', html: `<span class="edge-label" style="background:#b76e00">${(len * FT).toFixed(1)} ft</span>`, iconSize: [0, 0] }) }).addTo(labelsLayer);
  }
}
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function renderFaceList() {
  const el = $('#face-list');
  if (!state.faces.length) { el.innerHTML = '<p class="hint" style="margin:0">No roof faces yet.</p>'; return; }
  el.innerHTML = '';
  for (const f of state.faces) {
    const st = faceStats(f);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'face-item' + (f.id === state.selected ? ' sel' : '');
    b.innerHTML = `<span class="swatch" style="background:${f.color}"></span><span><b>${esc(f.name)}</b><small>${fmt(st.sloped * FT2)} ft² · ${f.mount === 'rack' ? 'tilt rack ' + f.rackTilt + '°' : (f.tiltDeg != null ? f.tiltDeg.toFixed(0) + '°' : f.pitch + '/12') + ' pitch'} · faces ${compass(f.az)}${f.enabled ? '' : ' · <b class="off">no panels</b>'}</small></span><span class="tag">${f.n} · ${f.kw.toFixed(2)} kW${(() => { const pf = state.energy && state.energy.perFace.find((p) => p.f === f); return pf ? `<small style="text-align:right">${fmt(pf.annual)} kWh/yr</small>` : ''; })()}</span>`;
    b.addEventListener('click', () => selectFace(f.id));
    el.appendChild(b);
  }
}
function renderEditor() {
  const ed = $('#face-editor');
  const f = state.faces.find((x) => x.id === state.selected);
  if (!f) { ed.hidden = true; ed.innerHTML = ''; return; }
  ed.hidden = false;
  const st = faceStats(f);
  const exact = f.tiltDeg != null ? `<option value="${f.pitch}" selected>Measured ${f.tiltDeg.toFixed(1)}° (≈${f.pitch}/12)</option>` : '';
  const pitchOpts = exact + Array.from({ length: 15 }, (_, i) => `<option value="${i}" ${i === f.pitch && f.tiltDeg == null ? 'selected' : ''}>${i === 0 ? 'Flat (0/12)' : i + '/12'} · ${(Math.atan(i / 12) * R2D).toFixed(1)}°</option>`).join('');
  ed.innerHTML = `
    <h3><span>Editing: <input id="fe-name" value="${esc(f.name)}" style="border:1px solid var(--line);border-radius:5px;padding:2px 6px;font-weight:700;width:140px"/></span>
      <button class="btn sm danger" id="fe-del" type="button">Delete</button></h3>
    <div class="grid2">
      <label class="field"><span>Mount</span><select id="fe-mount"><option value="flush" ${f.mount === 'flush' ? 'selected' : ''}>Flush to roof</option><option value="rack" ${f.mount === 'rack' ? 'selected' : ''}>Tilt rack (flat roof / ground)</option></select></label>
      ${f.mount === 'rack'
        ? `<label class="field"><span>Rack tilt (°)</span><input id="fe-rack" type="number" min="0" max="60" step="1" value="${f.rackTilt}"/></label>`
        : `<label class="field"><span>Roof pitch</span><select id="fe-pitch">${pitchOpts}</select></label>`}
    </div>
    <label class="check" style="margin-top:8px"><input type="checkbox" id="fe-on" ${f.enabled ? 'checked' : ''}/> Place panels on this face${!f.enabled && isNorthish(f) ? ' <em class="muted">(north-facing — not recommended)</em>' : ''}</label>
    <label class="field" style="margin-top:10px"><span>Panels face (downslope direction)</span>
      <div class="az-row"><input id="fe-az" type="range" min="0" max="359" step="1" value="${f.az}"/><span class="az-badge" id="fe-az-badge">${compass(f.az)} ${f.az}°</span>
      <button class="btn sm" id="fe-flip" type="button" title="Face the opposite way">Flip</button></div></label>
    <div class="grid2">
      <label class="field"><span>Shading (trees, chimneys)</span><select id="fe-shade">
        ${[[0, 'None'], [5, 'Light (~5%)'], [12, 'Moderate (~12%)'], [25, 'Heavy (~25%)']].map(([v, t]) => `<option value="${v}" ${f.shade === v ? 'selected' : ''}>${t}</option>`).join('')}
      </select></label>
      <label class="field"><span>Shape tools</span><button class="btn sm" id="fe-split" type="button" style="min-height:38px">Split into gable halves</button></label>
    </div>
    <details class="more" id="fe-meas" ${state.measOpen ? 'open' : ''}><summary>Measurements · ${fmt(st.sloped * FT2)} ft² roof · ${f.n} panels</summary>
    <table class="measure-table">
      <tr><td>Footprint (flat, from satellite)</td><td>${fmt(st.plan * FT2)} ft²</td></tr>
      <tr><td>Estimated roof surface (with assumed pitch)</td><td>${fmt(st.sloped * FT2)} ft²</td></tr>
      <tr><td>Perimeter</td><td>${fmt(st.perim * FT, 1)} ft</td></tr>
      <tr><td>Edges</td><td>${st.edges.map((e) => ftin(e)).join(' · ')}</td></tr>
      <tr><td>Panel tilt / layout</td><td>${faceTilt(f).toFixed(1)}° · ${f.orientUsed || '—'}</td></tr>
      <tr><td>Panels / size</td><td>${f.n} · ${f.kw.toFixed(2)} kW</td></tr>
      ${f.clr && f.clr.length ? `<tr><td>Edge clearances</td><td>${f.edgeInfo.map((e, i) => `${e.type} ${Math.round(f.clr[i] / IN)}″`).join(' · ')}</td></tr>` : ''}
      ${f.sunHours ? `<tr><td>Google sun hours (median)</td><td>${fmt(f.sunHours)} h/yr</td></tr>` : ''}
    </table></details>`;
  $('#fe-meas').addEventListener('toggle', (e) => { state.measOpen = e.target.open; });
  $('#fe-name').addEventListener('change', (e) => { f.name = e.target.value || f.name; render(); });
  $('#fe-del').addEventListener('click', () => deleteFace(f.id));
  $('#fe-mount').addEventListener('change', (e) => { f.mount = e.target.value; relayoutAll(); });
  $('#fe-on').addEventListener('change', (e) => { f.enabled = e.target.checked; relayoutAll(); });
  if ($('#fe-pitch')) $('#fe-pitch').addEventListener('change', (e) => { f.pitch = +e.target.value; f.tiltDeg = null; relayoutAll(); });
  if ($('#fe-rack')) $('#fe-rack').addEventListener('change', (e) => { f.rackTilt = Math.max(0, Math.min(60, +e.target.value || 0)); relayoutAll(); });
  const az = $('#fe-az');
  az.addEventListener('input', (e) => { f.az = +e.target.value; $('#fe-az-badge').textContent = `${compass(f.az)} ${f.az}°`; relayoutAll(false, true); });
  az.addEventListener('change', () => afterChange());
  $('#fe-flip').addEventListener('click', () => { f.az = norm360(f.az + 180); relayoutAll(); });
  $('#fe-shade').addEventListener('change', (e) => { f.shade = +e.target.value; afterChange(); });
  $('#fe-split').addEventListener('click', () => splitGable(f));
}
function renderMapOnly() { renderMap(); renderFaceList(); renderTotals(); }
function renderTotals() {
  const n = state.faces.reduce((a, f) => a + f.n, 0), kw = state.faces.reduce((a, f) => a + f.kw, 0);
  $('#k-panels').textContent = n; $('#k-panel-w').textContent = n ? `× ${panelSpec().w} W ${TYPE_NAME[panelSpec().type].replace('N-type ', '')}` : 'add a roof face';
  $('#k-kw').textContent = kw.toFixed(2) + ' kW';
}

function selectFace(id) {
  state.selected = id;
  const advanced = $('#advanced-shape').checked;
  const selected = state.faces.find(f => f.id === id);
  if (selected && !advanced && ringOf(selected.layer).length !== 4) {
    const frame = fourCornerFrame(ringOf(selected.layer), selected.az);
    if (frame) { selected.fullPlane = ringOf(selected.layer); selected.layer.setLatLngs(frame); relayoutAll(); }
  }
  state.faces.forEach((f) => { if (f.layer.pm) { f.layer.pm.disable(); if (f.id === id) f.layer.pm.enable({ allowSelfIntersection: false, snappable: false, hideMiddleMarkers: !advanced, preventMarkerRemoval: !advanced, addVertexOn: advanced ? 'click' : null, removeVertexOn: advanced ? 'contextmenu' : null }); } });
  render(); drawSun();
}
$('#advanced-shape').addEventListener('change', () => { if(state.selected) selectFace(state.selected); });

// A conservative four-corner working area, contained within the modeled plane.
// For irregular planes, find the largest fully contained rectangle on a 28x28 grid.
// This is a framing aid, not a measured ridge/aspect/obstruction survey.
function fourCornerFrame(ring, az) {
  if (ring.length === 4) return ring;
  const th=az*D2R,u=[Math.cos(th),-Math.sin(th)],d=[Math.sin(th),Math.cos(th)];
  const xy=ring.map(toXY),P=xy.map(p=>[p[0]*u[0]+p[1]*u[1],p[0]*d[0]+p[1]*d[1]]);
  const lo=[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1]))];
  const hi=[Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];
  const N=28,dx=(hi[0]-lo[0])/N,dy=(hi[1]-lo[1])/N;
  if(dx<=0||dy<=0)return null;
  const at=(i,j)=>[lo[0]+i*dx,lo[1]+j*dy];
  const heights=Array(N).fill(0);let best={area:0};
  for(let y=0;y<N;y++){
    for(let x=0;x<N;x++){
      const good=[[.001,.001],[.999,.001],[.999,.999],[.001,.999],[.5,.5]].every(([a,b])=>pointIn(at(x+a,y+b),P));
      heights[x]=good?heights[x]+1:0;
    }
    for(let x=0;x<N;x++){let h=heights[x];for(let end=x;end<N&&h;end++){h=Math.min(h,heights[end]);const area=(end-x+1)*h;if(area>best.area)best={area,x,y:y-h+1,w:end-x+1,h};}}
  }
  if(!best.area)return null;
  const Q=[[best.x,best.y],[best.x+best.w,best.y],[best.x+best.w,best.y+best.h],[best.x,best.y+best.h]].map(([x,y])=>at(x,y)).map(([a,b])=>[a*u[0]+b*d[0],a*u[1]+b*d[1]]);
  const toG=pts=>{const coords=pts.map(p=>{const ll=toLL(p);return[ll.lng,ll.lat]});return turf.polygon([[...coords,coords[0]]])};
  // Exact polygon-difference validation rejects a grid cell crossing a concave notch.
  try {const outside=turf.difference(turf.featureCollection([toG(Q),toG(xy)]));if(outside&&turf.area(outside)>.01)return null;}catch{return null}
  return Q.map(toLL);
}
function deleteFace(id) {
  const f = state.faces.find((x) => x.id === id); if (!f) return;
  f.layer.pm && f.layer.pm.disable(); facesLayer.removeLayer(f.layer);
  state.faces = state.faces.filter((x) => x.id !== id);
  if (state.selected === id) state.selected = state.faces.length ? state.faces[state.faces.length - 1].id : null;
  if (state.selected) selectFace(state.selected); else afterChange();
}
function afterChange() { render(); drawSun(); scheduleEnergy(); }

/* split along the long axis through the centroid (gable) */
function splitGable(f) {
  const out = gableHalves(ringOf(f.layer));
  if (!out) { toast('Could not split this shape — trace the two halves manually.'); return; }
  const pitch = f.pitch, name = f.name;
  deleteFace(f.id);
  const made = out.map((o) => makeFace(o.ring, { az: o.az, pitch, name: `${name} ${compass(o.az)}`, noLayout: true }));
  relayoutAll();
  selectFace(made.sort((a, b) => Math.abs(180 - a.az) - Math.abs(180 - b.az))[0].id);
  toast('Split into two faces along the ridge. Check each face direction.');
}
function gableHalves(ringLL) {
  const pts = ringLL.map(toXY);
  let best = 0, dir = [1, 0];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy); if (l > best) { best = l; dir = [dx / l, dy / l]; } }
  const c = centroid(pts), n = [-dir[1], dir[0]], BIG = 500;
  const half = (s) => [[c[0] - dir[0] * BIG, c[1] - dir[1] * BIG], [c[0] + dir[0] * BIG, c[1] + dir[1] * BIG],
    [c[0] + dir[0] * BIG + s * n[0] * BIG, c[1] + dir[1] * BIG + s * n[1] * BIG], [c[0] - dir[0] * BIG + s * n[0] * BIG, c[1] - dir[1] * BIG + s * n[1] * BIG]];
  const toG = (P) => { const r = P.map((p) => { const ll = toLL(p); return [ll.lng, ll.lat]; }); r.push(r[0]); return turf.polygon([r]); };
  const base = toG(pts);
  const out = [];
  for (const s of [1, -1]) {
    let g = null;
    try { g = turf.intersect(turf.featureCollection([base, toG(half(s))])); } catch (e) { g = null; }
    if (!g) continue;
    const polys = g.geometry.type === 'Polygon' ? [g.geometry.coordinates] : g.geometry.coordinates;
    const ring = polys.sort((a, b) => b[0].length - a[0].length)[0][0].slice(0, -1).map(([lng, lat]) => L.latLng(lat, lng));
    const az = Math.round(norm360(Math.atan2(s * n[0], s * n[1]) * R2D));
    out.push({ ring, az });
  }
  return out.length === 2 ? out : null;
}

/* ---------- DRAWING ---------- */
function setBanner(text) {
  const b = $('#banner');
  if (!text) { b.hidden = true; b.innerHTML = ''; return; }
  b.hidden = false; b.innerHTML = `<span>${text}</span><button type="button" id="banner-cancel">Cancel</button>`;
  $('#banner-cancel').addEventListener('click', stopDraw);
}
function startDraw(mode) {
  stopDraw();
  ensureOrigin();
  if (map.getZoom() < 17) toast('Zoom in close to the roof first for accurate tracing.');
  state.drawMode = mode;
  const styles = { face: { color: '#f2a516', fillColor: '#f2a516', fillOpacity: 0.15, weight: 2.5 }, obstacle: { color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.3, weight: 2 }, measure: { color: '#fbbf24', weight: 3, dashArray: '6 4' } };
  const shape = mode === 'measure' ? 'Line' : 'Polygon';
  map.pm.enableDraw(shape, { templineStyle: styles[mode], hintlineStyle: { ...styles[mode], dashArray: '4 4' }, pathOptions: styles[mode], finishOn: mode === 'measure' ? 'dblclick' : null });
  ({ face: () => setBanner('Click each roof corner · click the first point to finish'), obstacle: () => setBanner('Outline a chimney, vent or skylight · click first point to finish'), measure: () => setBanner('Click points to measure · double-click to finish') })[mode]();
  document.querySelectorAll('#btn-draw-face,#btn-obstacle,#btn-measure').forEach((b) => b.classList.remove('active'));
  ({ face: $('#btn-draw-face'), obstacle: $('#btn-obstacle'), measure: $('#btn-measure') })[mode].classList.add('active');
}
function stopDraw() {
  if (map.pm.globalDrawModeEnabled()) map.pm.disableDraw();
  state.drawMode = null; setBanner(null);
  document.querySelectorAll('#btn-draw-face,#btn-obstacle,#btn-measure').forEach((b) => b.classList.remove('active'));
}
map.on('pm:create', (e) => {
  const mode = state.drawMode; const layer = e.layer;
  map.removeLayer(layer);
  if (mode === 'face') {
    const f = makeFace(ringOf(layer));
    stopDraw(); selectFace(f.id); scheduleEnergy();
    toast(`Face added — set its pitch and direction below.`);
  } else if (mode === 'obstacle') {
    addObstacle(ringOf(layer)); stopDraw(); relayoutAll();
    toast('Obstruction added. Panels now avoid it. Click it to remove.');
  } else if (mode === 'measure') {
    const m = L.polyline(layer.getLatLngs(), { color: '#fbbf24', weight: 3, dashArray: '6 4' }).addTo(miscLayer);
    m.on('click', (ev) => { L.DomEvent.stopPropagation(ev); miscLayer.removeLayer(m); state.measures = state.measures.filter((x) => x !== m); render(); });
    state.measures.push(m); stopDraw(); render();
  }
});
function addObstacle(latlngs) {
  const o = L.polygon(latlngs, { color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.35, weight: 2 }).addTo(miscLayer);
  o.on('pm:edit', relayoutAll);
  o.on('click', (ev) => { L.DomEvent.stopPropagation(ev); if (state.drawMode) return; miscLayer.removeLayer(o); state.obstacles = state.obstacles.filter((x) => x !== o); relayoutAll(); toast('Obstruction removed.'); });
  state.obstacles.push(o); return o;
}
function isNorthish(f) { const a = norm360(f.az); return (a >= 300 || a <= 60) && faceTilt(f) > 10; }
map.on('keydown', (e) => { if (e.originalEvent.key === 'Escape') stopDraw(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') stopDraw(); });

$('#btn-draw-face').addEventListener('click', () => (state.drawMode === 'face' ? stopDraw() : startDraw('face')));
$('#btn-obstacle').addEventListener('click', () => (state.drawMode === 'obstacle' ? stopDraw() : startDraw('obstacle')));
$('#btn-measure').addEventListener('click', () => (state.drawMode === 'measure' ? stopDraw() : startDraw('measure')));
$('#btn-clear').addEventListener('click', () => {
  stopDraw();
  state.faces.forEach((f) => f.layer.pm && f.layer.pm.disable());
  facesLayer.clearLayers(); miscLayer.clearLayers(); state.faces = []; state.obstacles = []; state.measures = []; state.selected = null;
  afterChange();
});

/* ---------- GEOCODE + LIVE AUTOCOMPLETE ---------- */
const ESRI_GC = 'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer';
function candToG(c) {
  const at = c.attributes || {};
  return { lat: c.location.y, lng: c.location.x, label: c.address, zip: at.Postal || '', region: at.RegionAbbr || '',
    precise: /PointAddress|Subaddress|StreetAddress/i.test(at.Addr_type || 'PointAddress') };
}
async function geocode(q, magicKey) {
  try {
    const r = await fetch(`${ESRI_GC}/findAddressCandidates?f=json&maxLocations=1&outFields=Addr_type,Postal,RegionAbbr&SingleLine=${encodeURIComponent(q)}${magicKey ? '&magicKey=' + encodeURIComponent(magicKey) : ''}`);
    const j = await r.json();
    const c = j.candidates && j.candidates[0];
    if (c && c.score >= 70) return candToG(c);
  } catch (e) { /* fall through */ }
  const r2 = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&addressdetails=1&q=' + encodeURIComponent(q));
  const j2 = await r2.json();
  if (j2[0]) {
    const ad = j2[0].address || {}; const iso = ad['ISO3166-2-lvl4'] || '';
    return { lat: +j2[0].lat, lng: +j2[0].lon, label: j2[0].display_name, zip: ad.postcode || '', region: iso.replace('US-', ''), precise: true };
  }
  return null;
}
async function goTo(g) {
  if (state.origin && map.distance([state.origin.lat, state.origin.lng], [g.lat, g.lng]) > 300 && state.faces.length) $('#btn-clear').click();
  state.origin = { lat: g.lat, lng: g.lng }; state.address = g.label; state.region = g.region || '';
  state.pvCache = {}; state.omCache = {};
  if (g.zip) $('#zip').value = g.zip;
  map.setView([g.lat, g.lng], 12, { animate: false });
  await pickImagery();
  if (state.origin.lat !== g.lat || state.origin.lng !== g.lng) return;
  map.setView([g.lat, g.lng], g.precise ? Math.min(20, map.getMaxZoom()) : 12);
  if (homeMarker) map.removeLayer(homeMarker);
  homeMarker = L.circleMarker([g.lat, g.lng], { radius: 5, color: '#fff', weight: 2, fillColor: '#f2a516', fillOpacity: 1, pmIgnore: true }).addTo(map);
  const img = baseLayer === googleSat ? 'Google satellite' : baseLayer === mdSix ? 'Maryland 6-inch aerial imagery' : national.describe();
  $('#addr-result').innerHTML = `<b>${esc(g.label)}</b><br/>${g.lat.toFixed(5)}, ${g.lng.toFixed(5)} · ${img}. Now press <b>Auto-configure</b>, or trace the roof.`;
  if(!g.precise) $('#addr-result').textContent = 'Area found, not an exact roof. Enter a full street address or zoom to the building before configuring.';
  drawSun();
}
async function lookup(q, magicKey) {
  const btn = $('#addr-go'); btn.disabled = true; btn.textContent = '…';
  $('#addr-result').textContent = 'Looking up address…';
  try {
    const g = await geocode(q, magicKey);
    if (!g) { $('#addr-result').textContent = 'Address not found. Check spelling or pan the map to the house.'; return; }
    await goTo(g);
  } catch (err) {
    $('#addr-result').textContent = 'Lookup failed (network). Try again, or pan the map to the house.';
  } finally { btn.disabled = false; btn.textContent = 'Find roof'; }
}
const ac = { items: [], idx: -1, timer: null, ctl: null, last: '' };
const acList = $('#addr-list'), acInput = $('#addr');
function acClose() { acList.hidden = true; acList.innerHTML = ''; ac.items = []; ac.idx = -1; acInput.setAttribute('aria-expanded', 'false'); acInput.removeAttribute('aria-activedescendant'); }
function acRender() {
  if (!ac.items.length) { acClose(); return; }
  acList.innerHTML = ac.items.map((it, i) => {
    const m = it.text.match(/^([^,]+),\s*(.*)$/) || [null, it.text, ''];
    return `<li role="option" id="ac-${i}" class="${i === ac.idx ? 'on' : ''}" aria-selected="${i === ac.idx}" data-i="${i}"><b>${esc(m[1])}</b><span>${esc(m[2].replace(/,\s*USA$/, ''))}</span></li>`;
  }).join('');
  acList.hidden = false; acInput.setAttribute('aria-expanded', 'true');
  if (ac.idx >= 0) acInput.setAttribute('aria-activedescendant', 'ac-' + ac.idx); else acInput.removeAttribute('aria-activedescendant');
}
async function acFetch(text) {
  if (ac.ctl) ac.ctl.abort();
  ac.ctl = new AbortController();
  const c = map.getCenter();
  const loc = map.getZoom() >= 8 ? `&location=${c.lng.toFixed(4)},${c.lat.toFixed(4)}` : '&location=-76.6,39.1';
  try {
    const r = await fetch(`${ESRI_GC}/suggest?f=json&countryCode=USA&maxSuggestions=6&category=Address,Postal${loc}&text=${encodeURIComponent(text)}`, { signal: ac.ctl.signal });
    const j = await r.json();
    if (acInput.value.trim() !== text || document.activeElement !== acInput) return;
    ac.items = (j.suggestions || []).filter((x) => !x.isCollection); ac.idx = -1; acRender();
  } catch (e) { /* aborted or offline */ }
}
function acPick(i) {
  const it = ac.items[i]; if (!it) return;
  acInput.value = it.text.replace(/,\s*USA$/, '');
  const z = it.text.match(/\b(\d{5})(?:-\d{4})?\b(?=[^\d]*$)/); if (z) $('#zip').value = z[1];
  acClose(); lookup(it.text, it.magicKey);
}
acInput.addEventListener('input', () => {
  clearTimeout(ac.timer);
  const t = acInput.value.trim();
  if (t.length < 3) { acClose(); return; }
  ac.timer = setTimeout(() => acFetch(t), 220);
});
acInput.addEventListener('keydown', (e) => {
  if (acList.hidden || !ac.items.length) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); ac.idx = (ac.idx + 1) % ac.items.length; acRender(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); ac.idx = (ac.idx - 1 + ac.items.length) % ac.items.length; acRender(); }
  else if (e.key === 'Enter' && ac.idx >= 0) { e.preventDefault(); acPick(ac.idx); }
  else if (e.key === 'Escape') { e.stopPropagation(); acClose(); }
});
acList.addEventListener('mousedown', (e) => { const li = e.target.closest('li[data-i]'); if (li) { e.preventDefault(); acPick(+li.dataset.i); } });
acInput.addEventListener('blur', () => setTimeout(acClose, 120));
$('#addr-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const street = acInput.value.trim(), zip = $('#zip').value.trim();
  if (!street) return;
  if (ac.items.length && ac.idx >= 0) { acPick(ac.idx); return; }
  acClose();
  lookup([street, zip].filter(Boolean).join(', '));
});

/* ---------- GOOGLE (optional key): Map Tiles satellite + Solar API ---------- */
async function googleInsights(lat, lng) {
  const base = `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=${lat.toFixed(6)}&location.longitude=${lng.toFixed(6)}&key=${encodeURIComponent(state.gkey)}`;
  let lastErr = null;
  for (const q of ['&requiredQuality=HIGH', '&requiredQuality=MEDIUM', '&requiredQuality=LOW']) {
    try {
      const r = await fetch(base + q);
      const j = await r.json();
      if (r.ok && j.solarPotential) return j;
      lastErr = (j.error && j.error.message) || 'Solar API ' + r.status;
      if (r.status === 403 || r.status === 400) break;
    } catch (e) { lastErr = e.message; }
  }
  throw new Error(lastErr || 'No Google roof data here');
}
/* find GeoJSON polygons anywhere inside an object (for obstacle/roof geometry fields) */
function findPolys(o, out = []) {
  if (!o || typeof o !== 'object') return out;
  if (o.type === 'Polygon' && Array.isArray(o.coordinates)) { out.push(o.coordinates[0]); return out; }
  if (o.type === 'MultiPolygon' && Array.isArray(o.coordinates)) { o.coordinates.forEach((p) => out.push(p[0])); return out; }
  for (const v of Array.isArray(o) ? o : Object.values(o)) findPolys(v, out);
  return out;
}
function bboxRing(bb) { return [[bb.sw.latitude, bb.sw.longitude], [bb.sw.latitude, bb.ne.longitude], [bb.ne.latitude, bb.ne.longitude], [bb.ne.latitude, bb.sw.longitude]].map(([a, b]) => L.latLng(a, b)); }
/* oriented rectangle for a roof segment from its axis-aligned bbox, azimuth and ground area */
function segmentRect(seg) {
  const c = toXY(L.latLng(seg.center.latitude, seg.center.longitude));
  const bb = bboxRing(seg.boundingBox).map(toXY);
  const Wx = Math.abs(bb[1][0] - bb[0][0]), Hy = Math.abs(bb[2][1] - bb[1][1]);
  const th = (seg.azimuthDegrees || 180) * D2R, cs = Math.abs(Math.cos(th)), sn = Math.abs(Math.sin(th));
  const A = (seg.stats && seg.stats.groundAreaMeters2) || Wx * Hy * 0.8;
  let a, b; const den = cs * cs - sn * sn;
  if (Math.abs(den) > 0.25) { a = (Wx * cs - Hy * sn) / den; b = (Hy * cs - Wx * sn) / den; }
  if (!(a > 0.5 && b > 0.5)) { const r = Math.sqrt(A); a = r * Math.sqrt(Wx / Math.max(Hy, 0.1)); b = A / a; }
  const k = Math.sqrt(A / (a * b)); a *= k; b *= k;
  const u = [Math.cos(th), -Math.sin(th)], d = [Math.sin(th), Math.cos(th)];
  const P = [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]].map(([x, y]) => [c[0] + x * u[0] + y * d[0], c[1] + x * u[1] + y * d[1]]);
  return P.map(toLL);
}
function resetGeometry() {
  stopDraw();
  state.faces.forEach((f) => f.layer.pm && f.layer.pm.disable());
  facesLayer.clearLayers(); miscLayer.clearLayers(); state.faces = []; state.obstacles = []; state.selected = null;
}
function applyGoogle(j) {
  const segs = (j.solarPotential.roofSegmentStats || []).map((s, i) => ({ ...s, i }));
  if (!segs.length) throw new Error('Google returned no roof segments for this building');
  resetGeometry();
  const hulls = googleHulls(j);
  const ord = segs.filter((s) => (s.stats?.groundAreaMeters2 || 0) >= 2.5);
  ord.forEach((s, k) => {
    const polys = s.polygonGeojson || s.polygon ? findPolys(s.polygonGeojson || s.polygon) : [];
    const hh = hulls[s.i];
    const ring = polys.length ? polys[0].slice(0, -1).map(([lng, lat]) => L.latLng(lat, lng)) : (hh && hh.ring && hh.n >= 2 ? hh.ring : segmentRect(s));
    const az = Math.round(norm360(s.azimuthDegrees ?? 180)), tilt = s.pitchDegrees ?? 20;
    const q = s.stats && s.stats.sunshineQuantiles; const med = q && q.length ? q[Math.floor(q.length / 2)] : null;
    const f = makeFace(ring, { az, tiltDeg: tilt, name: `Roof ${k + 1} ${compass(az)}`, sunHours: med, src: 'google', mount: tilt < 3 ? 'rack' : 'flush', noLayout: true });
    if (hh && hh.n) f.gScore = hh.kwh / hh.n / (j.solarPotential.panelCapacityWatts || 400) * 1000 / 0.85; // ≈ kWh/m²-ish rank value
    else if (med) f.gScore = med;
    if (isNorthish(f)) f.enabled = false;
  });
  const obs = findPolys(j.solarPotential.obstacles || j.obstacles || j.solarPotential.obstructions || []);
  obs.forEach((r) => addObstacle(r.slice(0, -1).map(([lng, lat]) => L.latLng(lat, lng))));
  return { segs: ord.length, obstacles: obs.length, maxPanels: j.solarPotential.maxArrayPanelsCount, quality: j.imageryQuality, date: j.imageryDate };
}

/* relative clear-sky sun on a plane (kWh/m²/yr, rough) — used to rank roof sections */
const scoreCache = {};
function sunScore(tilt, az, lat, lng) {
  const k = [tilt.toFixed(0), az.toFixed(0), lat.toFixed(1)].join('|'); if (scoreCache[k]) return scoreCache[k];
  const b = tilt * D2R, a = az * D2R; let sum = 0;
  for (let d = 0; d < 365; d += 15) {
    const base = Date.UTC(2026, 0, 1) + d * 864e5;
    for (let hr = 4; hr <= 20; hr += 0.5) {
      const s = sunAt(solarDate(base, hr, lng), lat, lng); if (s.alt <= 1) continue;
      const alt = s.alt * D2R, sa = s.az * D2R, am = 1 / Math.sin(alt);
      const dni = 1000 * Math.pow(0.7, Math.pow(am, 0.678));
      const cosI = Math.sin(alt) * Math.cos(b) + Math.cos(alt) * Math.sin(b) * Math.cos(sa - a);
      sum += (dni * Math.max(0, cosI) + 100 * (1 + Math.cos(b)) / 2) * 0.5;
    }
  }
  return (scoreCache[k] = sum * (365 / 25) / 1000);
}
function faceSun(f) {
  if (f.gScore) return f.gScore;
  const c = toLL(centroid(ringOf(f.layer).map(toXY)));
  return sunScore(faceTilt(f), f.mount === 'rack' ? 180 : f.az, c.lat, c.lng) * (1 - (f.shade || 0) / 100);
}
/* Keep exactly one best usable modeled face, not near-ties. */
function keepSunniest() {
  if (!$('#ac-best').checked || state.faces.length < 2) return 0;
  const withP = state.faces.filter((f) => f.enabled && f.n > 0);
  const pool = withP.length ? withP : state.faces.filter(f=>f.enabled);
  if(!pool.length) return 0;
  const best = [...pool].sort((a,b)=>faceSun(b)-faceSun(a)||Math.abs(180-a.az)-Math.abs(180-b.az)||a.id-b.id)[0];
  const drop = state.faces.filter(f=>f!==best);
  drop.forEach((f) => { f.layer.pm && f.layer.pm.disable(); facesLayer.removeLayer(f.layer); });
  state.faces = state.faces.filter((f) => !drop.includes(f));
  state.faces.forEach((f, i) => { if (state.faces.length === 1) f.name = `Best roof · ${compass(f.az)}`; });
  return drop.length;
}
/* Google segment outline = hull of the panels Google fit on it, padded for setbacks */
function googleHulls(j) {
  const sp = j.solarPotential, out = {};
  const H = sp.panelHeightMeters || 1.879, W = sp.panelWidthMeters || 1.045;
  const segs = sp.roofSegmentStats || [];
  for (const p of sp.solarPanels || []) {
    const s = segs[p.segmentIndex]; if (!s || !p.center) continue;
    const th = (s.azimuthDegrees ?? 180) * D2R, cp = Math.cos((s.pitchDegrees || 0) * D2R);
    const d = [Math.sin(th), Math.cos(th)], u = [Math.cos(th), -Math.sin(th)];
    const [along, across] = p.orientation === 'LANDSCAPE' ? [W * cp, H] : [H * cp, W];
    const c = toXY(L.latLng(p.center.latitude, p.center.longitude));
    const o = out[p.segmentIndex] || (out[p.segmentIndex] = { pts: [], kwh: 0, n: 0 });
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) o.pts.push([c[0] + x * across / 2 * u[0] + y * along / 2 * d[0], c[1] + x * across / 2 * u[1] + y * along / 2 * d[1]]);
    o.kwh += p.yearlyEnergyDcKwh || 0; o.n++;
  }
  // clean 4-corner outline aligned with the roof plane: bounding box of Google's panels in the slope frame, padded for setbacks
  for (const k of Object.keys(out)) {
    const o = out[k], s = segs[k]; const th = (s.azimuthDegrees ?? 180) * D2R;
    const u = [Math.cos(th), -Math.sin(th)], d = [Math.sin(th), Math.cos(th)];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of o.pts) { const x = p[0] * u[0] + p[1] * u[1], y = p[0] * d[0] + p[1] * d[1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const pad = 0.7; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    o.ring = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => toLL([x * u[0] + y * d[0], x * u[1] + y * d[1]]));
  }
  return out;
}

/* ---------- SNAP OUTLINE TO IMAGERY ----------
   Public building outlines are often shifted a few feet from the aerial photo. Read the loaded imagery tiles,
   find strong edges (roof vs. lawn/pavement), and slide/scale the outline to the position where its sides
   sit on the strongest edges. Works with the Maryland 6-inch and Esri layers (Google tiles can't be read). */
async function waitTiles(layer, ms) {
  if (!layer || !layer.isLoading || !layer.isLoading()) return;
  await new Promise((r) => { const t = setTimeout(r, ms); layer.once('load', () => { clearTimeout(t); r(); }); });
}
function tileImage(layer) {
  const tiles = layer && layer._tiles ? Object.values(layer._tiles).filter((t) => t.current && t.el) : [];
  if (!tiles.length) return null;
  const z = tiles[0].coords.z, ts = 256;
  const xs = tiles.map((t) => t.coords.x), ys = tiles.map((t) => t.coords.y);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), W = (Math.max(...xs) - x0 + 1) * ts, H = (Math.max(...ys) - y0 + 1) * ts;
  if (W * H > 6000 * 6000) return null;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d', { willReadFrequently: true });
  for (const t of tiles) { if (t.coords.z !== z) continue; try { ctx.drawImage(t.el, (t.coords.x - x0) * ts, (t.coords.y - y0) * ts, ts, ts); } catch (e) { /* tile not ready */ } }
  let data; try { data = ctx.getImageData(0, 0, W, H).data; } catch (e) { return null; } // cross-origin tiles
  const has = new Uint8Array(W * H);
  for (let i = 0, j = 3; i < has.length; i++, j += 4) has[i] = data[j] > 0 ? 1 : 0;
  const px = (ll) => { const p = map.project(ll, z); return [p.x - x0 * ts, p.y - y0 * ts]; };
  return { W, H, data, has, px, z };
}
async function snapToImagery(ringLL, refLL) {
  try {
    await waitTiles(baseLayer, 4000);
    const img = tileImage(baseLayer); if (!img) return { ring: ringLL, moved: 0 };
    const P = ringLL.map((ll) => img.px(L.latLng(ll.lat, ll.lng)));
    const mpp = (ringLL[0].distanceTo(ringLL[1]) || 1) / (Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) || 1); // meters per pixel
    const area = P.reduce((A, p, i) => { const q = P[(i + 1) % P.length]; return A + p[0] * q[1] - q[0] * p[1]; }, 0);
    const sg = area > 0 ? 1 : -1; // pixel y points down; pick the outward normal
    const S = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], L0 = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L0 * mpp < 1) continue;
      const nx = sg * (b[1] - a[1]) / L0, ny = -sg * (b[0] - a[0]) / L0, step = Math.max(1, 0.4 / mpp);
      for (let t = step / 2; t < L0; t += step) S.push([a[0] + (b[0] - a[0]) * t / L0, a[1] + (b[1] - a[1]) * t / L0, nx, ny]);
    }
    if (S.length < 20) return { ring: ringLL, moved: 0 };
    const c = P.reduce((m, p) => [m[0] + p[0] / P.length, m[1] + p[1] / P.length], [0, 0]);
    // reference roof colour: median of pixels within ~2.5 m of the outline centre
    const D = img.data, W = img.W, rr = Math.round(2 / mpp), cr = [], cg = [], cb = [];
    // the rooftop address point is the most reliable "this is roof" sample; fall back to the outline centre
    const q = refLL ? img.px(L.latLng(refLL.lat, refLL.lng)) : null;
    if (q && pointIn(q, P)) {
      for (let y = -rr; y <= rr; y += 2) for (let x = -rr; x <= rr; x += 2) {
        const X = Math.round(q[0] + x), Y = Math.round(q[1] + y); if (X < 0 || Y < 0 || X >= W || Y >= img.H || x * x + y * y > rr * rr) continue;
        const i = (Y * W + X) * 4; if (!D[i + 3]) continue; cr.push(D[i]); cg.push(D[i + 1]); cb.push(D[i + 2]);
      }
    } else { // address point is off the roof (common for businesses): use the core of the outline (shrunk to 50%)
      const core = P.map(([x, y]) => [c[0] + (x - c[0]) * 0.5, c[1] + (y - c[1]) * 0.5]);
      const xs = core.map((p) => p[0]), ys = core.map((p) => p[1]), stp = Math.max(2, Math.round(0.5 / mpp));
      for (let Y = Math.floor(Math.min(...ys)); Y <= Math.max(...ys); Y += stp) for (let X = Math.floor(Math.min(...xs)); X <= Math.max(...xs); X += stp) {
        if (X < 0 || Y < 0 || X >= W || Y >= img.H || !pointIn([X, Y], core)) continue;
        const i = (Y * W + X) * 4; if (!D[i + 3]) continue; cr.push(D[i]); cg.push(D[i + 1]); cb.push(D[i + 2]);
      }
    }
    if (cr.length < 10) return { ring: ringLL, moved: 0 };
    const med = (v) => v.sort((p, q) => p - q)[v.length >> 1]; const R0 = med(cr), G0 = med(cg), B0 = med(cb);
    const roofy = (X, Y) => {
      X = Math.round(X); Y = Math.round(Y); if (X < 0 || Y < 0 || X >= W || Y >= img.H) return -1;
      const i = (Y * W + X) * 4; if (!D[i + 3]) return -1;
      const d2 = (D[i] - R0) ** 2 + (D[i + 1] - G0) ** 2 + (D[i + 2] - B0) ** 2;
      return Math.exp(-d2 / (2 * 28 * 28));
    };
    const bands = [0.4, 0.9, 1.5].map((m) => m / mpp);
    // region score: roof-coloured just inside every edge, not roof-coloured just outside
    const score = (dx, dy, k) => {
      let s = 0, n = 0;
      for (const [x, y, nx, ny] of S) {
        const X = c[0] + (x - c[0]) * k + dx, Y = c[1] + (y - c[1]) * k + dy;
        for (const d of bands) {
          const a = roofy(X - nx * d, Y - ny * d), b = roofy(X + nx * d, Y + ny * d);
          if (a < 0 || b < 0) continue; s += a - b; n++;
        }
      }
      return n > S.length * bands.length * 0.6 ? s / n - 0.006 * Math.hypot(dx, dy) * mpp - 0.15 * Math.abs(1 - k) : -1;
    };
    const base = score(0, 0, 1), R = 6 / mpp; // search ±7 m, ±12% size
    let best = { s: base, dx: 0, dy: 0, k: 1 };
    const st = Math.max(1, 0.5 / mpp);
    for (const k of [0.82, 0.88, 0.94, 1, 1.06]) for (let dx = -R; dx <= R; dx += st) for (let dy = -R; dy <= R; dy += st) {
      const v = score(dx, dy, k); if (v > best.s) best = { s: v, dx, dy, k };
    }
    const fine = Math.max(0.5, 0.15 / mpp);
    for (const k of [best.k - 0.03, best.k, best.k + 0.03]) for (let dx = best.dx - st; dx <= best.dx + st; dx += fine) for (let dy = best.dy - st; dy <= best.dy + st; dy += fine) {
      const v = score(dx, dy, k); if (v > best.s) best = { s: v, dx, dy, k };
    }
    if (!(best.s > base + 0.05)) return { ring: ringLL, moved: 0 };
    const off = map.project(ringLL[0], img.z); const p0 = P[0];
    const fix = P.map(([x, y]) => map.unproject([off.x - p0[0] + c[0] + (x - c[0]) * best.k + best.dx, off.y - p0[1] + c[1] + (y - c[1]) * best.k + best.dy], img.z));
    return { ring: fix, moved: Math.hypot(best.dx, best.dy) * mpp, scale: best.k };
  } catch (e) { return { ring: ringLL, moved: 0 }; }
}

/* ---------- FREE-MODE ROOF GENERATION ---------- */
function minRect(pts) {
  let best = null;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.3) continue;
    const e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-e[1], e[0]];
    const a = pts.map((v) => v[0] * e[0] + v[1] * e[1]), b = pts.map((v) => v[0] * n[0] + v[1] * n[1]);
    const A = (Math.max(...a) - Math.min(...a)) * (Math.max(...b) - Math.min(...b));
    if (!best || A < best.A) best = { A, e, n, a0: Math.min(...a), a1: Math.max(...a), b0: Math.min(...b), b1: Math.max(...b) };
  }
  if (best.a1 - best.a0 < best.b1 - best.b0) { const t = best; best = { A: t.A, e: t.n, n: [-t.e[0], -t.e[1]], a0: -t.b1, a1: -t.b0, b0: t.a0, b1: t.a1 }; }
  return best;
}
function clipTo(ringXY, outlineXY) {
  const toG = (P) => { const r = P.map((p) => { const ll = toLL(p); return [ll.lng, ll.lat]; }); r.push(r[0]); return turf.polygon([r]); };
  try {
    const g = turf.intersect(turf.featureCollection([toG(outlineXY), toG(ringXY)]));
    if (!g) return null;
    const polys = g.geometry.type === 'Polygon' ? [g.geometry.coordinates] : g.geometry.coordinates;
    return polys.sort((a, b) => b[0].length - a[0].length)[0][0].slice(0, -1).map(([lng, lat]) => L.latLng(lat, lng));
  } catch (e) { return ringXY.map(toLL); }
}
function hipFaces(ringLL) {
  const P = ringLL.map(toXY); const r = minRect(P);
  const L0 = r.a1 - r.a0, W0 = r.b1 - r.b0, am = (r.a0 + r.a1) / 2, bm = (r.b0 + r.b1) / 2, h = Math.max(0, (L0 - W0) / 2);
  const at = (a, b) => [a * r.e[0] + b * r.n[0], a * r.e[1] + b * r.n[1]];
  const c1 = at(r.a0, r.b0), c2 = at(r.a1, r.b0), c3 = at(r.a1, r.b1), c4 = at(r.a0, r.b1), k1 = at(am - h, bm), k2 = at(am + h, bm);
  const azOf = (v) => Math.round(norm360(Math.atan2(v[0], v[1]) * R2D));
  const nb = [-r.n[0], -r.n[1]], ne = [-r.e[0], -r.e[1]];
  const parts = [
    { ring: h > 0.2 ? [c1, c2, k2, k1] : [c1, c2, k1], az: azOf(nb) },
    { ring: h > 0.2 ? [c3, c4, k1, k2] : [c3, c4, k1], az: azOf(r.n) },
    { ring: [c4, c1, k1], az: azOf(ne) },
    { ring: [c2, c3, k2], az: azOf(r.e) },
  ];
  return parts.map((p) => ({ ring: clipTo(p.ring, P), az: p.az })).filter((p) => p.ring && p.ring.length >= 3);
}
function pickNearest(rings, c) {
  ensureOrigin();
  const pt = toXY(L.latLng(c.lat, c.lng));
  let pick = null, bestD = Infinity;
  for (const ring of rings) {
    if (ring.length < 3) continue;
    const P = ring.map(toXY);
    const d = pointIn(pt, P) ? -1 / Math.abs(polyArea(P)) : Math.hypot(...centroid(P).map((v, i) => v - pt[i]));
    if (d < bestD) { bestD = d; pick = ring; }
  }
  return pick;
}
/* FEMA USA Structures (nationwide building footprints, public ArcGIS service) */
async function fetchFEMAOutline(c) {
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 12000);
    const r = await fetch(`https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/USA_Structures_View/FeatureServer/0/query?f=geojson&geometry=${c.lng},${c.lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&distance=30&units=esriSRUnit_Meter&outSR=4326&outFields=OCC_CLS&returnGeometry=true`, { signal: ctl.signal });
    clearTimeout(t);
    const j = await r.json();
    const rings = (j.features || []).flatMap((f) => findPolys(f.geometry)).map((ring) => ring.slice(0, -1).map(([lng, lat]) => L.latLng(lat, lng)));
    return pickNearest(rings, c);
  } catch (e) { return null; }
}
async function fetchOutline(c) { return (await fetchFEMAOutline(c)) || (await fetchOSMOutline(c)); }
async function fetchOSMOutline(c) {
  const q = `[out:json][timeout:15];way["building"](around:40,${c.lat},${c.lng});out geom;`;
  const mirrors = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
  let data = null;
  for (const m of mirrors) {
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 12000);
      const r = await fetch(m, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl.signal });
      clearTimeout(t);
      if (r.ok) { data = await r.json(); break; }
    } catch (e) { /* next mirror */ }
  }
  if (!data || !data.elements) return null;
  ensureOrigin();
  const pt = toXY(L.latLng(c.lat, c.lng));
  let pick = null, bestD = Infinity;
  for (const el of data.elements) {
    if (!el.geometry || el.geometry.length < 4) continue;
    const ring = el.geometry.slice(0, -1).map((g) => L.latLng(g.lat, g.lon));
    const P = ring.map(toXY);
    const d = pointIn(pt, P) ? -1 : Math.hypot(...centroid(P).map((v, i) => v - pt[i]));
    if (d < bestD) { bestD = d; pick = ring; }
  }
  return pick;
}

/* ---------- AUTO-CONFIGURE ---------- */
async function autoConfigure() {
  const btn = $('#btn-autoconf');
  const c = state.origin && map.getBounds().contains([state.origin.lat, state.origin.lng]) ? state.origin : map.getCenter();
  if (map.getZoom() < 16) { toast('Enter an address or zoom in on the house first.'); return; }
  $('#p-code').value = 'irc'; $('#p-code').dispatchEvent(new Event('change'));
  btn.disabled = true; const label = btn.textContent;
  try {
    const type = $('#ac-rooftype').value, pitch = +$('#ac-pitch').value;
    let outline = null;
    const userFaces = state.faces.filter((f) => f.src !== 'auto');
    const edited=state.faces.filter(f=>f.manuallyEdited);
    if(edited.length){
      relayoutAll();keepSunniest();relayoutAll();
      finishAuto('Kept your manually adjusted plane. Auto did not replace your corners.');
      return;
    }
    if (userFaces.length === 1) outline = (userFaces[0].fullPlane||ringOf(userFaces[0].layer)).map((ll) => L.latLng(ll.lat, ll.lng));
    else if (userFaces.length > 1) {
      // keep the user's traced faces; just apply code layout + orientation check
      userFaces.forEach((f) => { if (isNorthish(f)) f.enabled = false; });
      relayoutAll(); keepSunniest(); relayoutAll();
      finishAuto('Applied modeled spacing to your traced faces and kept the best usable face when selected.');
      return;
    }
    let snapMsg = '';
    if (!outline) {
      btn.textContent = 'Finding building outline…'; outline = await fetchOutline(c);
      if (outline) snapMsg = 'Public outline used without automatic image alignment. Check and drag every corner onto the actual roof.';
    }
    if (!outline) { toast('No mapped outline here. Trace the roof outline once, then press Auto-configure again.'); return; }
    resetGeometry();
    let parts;
    if (type === 'hip') parts = hipFaces(outline);
    else if (type === 'gable') parts = gableHalves(outline);
    if (!parts) {
      const tmp = { layer: L.polygon(outline) };
      parts = [{ ring: outline, az: type === 'flat' ? 180 : guessAzimuth(tmp) }];
    }
    parts.forEach((p, k) => {
      const f = makeFace(p.ring, { az: p.az, name: parts.length > 1 ? `Roof ${k + 1} ${compass(p.az)}` : 'Roof', src: 'auto', mount: type === 'flat' ? 'rack' : 'flush', noLayout: true });
      f.pitch = type === 'flat' ? 0 : pitch;
      if (isNorthish(f)) f.enabled = false;
    });
    relayoutAll(); const dropped = keepSunniest(); if (dropped) relayoutAll();
    finishAuto(`Assumed ${type} geometry; ranked the modeled planes by clear-sky exposure. ${snapMsg} Check pitch and mark obstructions manually.`);
  } catch (err) {
    toast('Auto-configure: ' + err.message);
  } finally { btn.disabled = false; btn.textContent = label; }
}
function finishAuto(msg) {
  const used = state.faces.filter((f) => f.enabled && f.n > 0).sort((a, b) => b.kw - a.kw);
  const pick = used[0] || state.faces[0];
  if (pick) selectFace(pick.id);
  if (pick) map.fitBounds(pick.layer.getBounds(), { maxZoom: 21, padding: [50, 50] });
  scheduleEnergy();
  toast('Layout ready. Check the public outline and drag corners onto the actual roof.');
  $('#ac-mode').dataset.last = msg;
  $('#ac-mode').textContent = pick ? `${$('#ac-best').checked?'Framed sunniest modeled roof face':'Framed selected roof face'} (${compass(pick.az)}, ${pick.az}°). ${pick.manuallyEdited?'Manual corners retained.':'Drag four corners to adjust.'}` : 'No usable roof face. Adjust your assumptions.';
  $('#auto-detail').textContent=msg+' Approximate footprint and assumed aspect; pitch, ridges, obstructions and actual shading are not detected. An irregular plane may be reduced to a conservative inscribed frame.';
}
$('#btn-autoconf').addEventListener('click', autoConfigure);

/* ---------- AUTO OUTLINE (OpenStreetMap buildings) ---------- */
$('#btn-auto').addEventListener('click', async () => {
  const c = state.origin && map.getBounds().contains([state.origin.lat, state.origin.lng]) ? state.origin : map.getCenter();
  if (map.getZoom() < 16) { toast('Enter an address or zoom in on the house first.'); return; }
  const btn = $('#btn-auto'); btn.disabled = true; btn.textContent = 'Searching…';
  let pick = await fetchOutline(c);
  
  btn.disabled = false; btn.textContent = 'Find outline';
  if (!pick) { toast('No mapped outline found here — trace the roof by hand.'); return; }
  const f = makeFace(pick, { name: 'Building outline' });
  selectFace(f.id); scheduleEnergy();
  map.fitBounds(f.layer.getBounds(), { maxZoom: 21, padding: [40, 40] });
  toast('Outline added. Press Auto-configure to build roof planes, or split/trace faces yourself.');
});

/* ---------- SUN ---------- */
function sunDateBase() {
  const y = new Date().getUTCFullYear();
  if (state.sunDate === 'today') { const t = new Date(); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); }
  const [m, d] = state.sunDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}
function solarDate(base, hourSolar, lng) { return new Date(base + (hourSolar - lng / 15) * 3600e3); }
function sunAt(date, lat, lng) { const p = SunCalc.getPosition(date, lat, lng); return { az: norm360(p.azimuth * R2D + 180), alt: p.altitude * R2D }; }
const hhmm = (h) => { const H = Math.floor(h), M = Math.round((h - H) * 60); const hh = M === 60 ? H + 1 : H; return `${String(hh).padStart(2, '0')}:${String(M === 60 ? 0 : M).padStart(2, '0')}`; };

function sunCenter() {
  const f = state.faces.find((x) => x.id === state.selected);
  if (f) return f.layer.getBounds().getCenter();
  if (state.origin) return L.latLng(state.origin.lat, state.origin.lng);
  return map.getCenter();
}
function drawSun() {
  sunLayer.clearLayers();
  const c = sunCenter(); const lat = c.lat, lng = c.lng;
  const base = sunDateBase();
  const now = sunAt(solarDate(base, state.sunHour, lng), lat, lng);
  const times = SunCalc.getTimes(new Date(base + 12 * 3600e3 - lng / 15 * 3600e3), lat, lng);
  const toSolarH = (d) => (isNaN(d) ? null : ((d.getTime() - base) / 3600e3 + lng / 15 + 48) % 24);
  const sr = toSolarH(times.sunrise), ss = toSolarH(times.sunset);
  const noon = sunAt(solarDate(base, 12, lng), lat, lng);
  $('#sun-readout').innerHTML = `
    <div><span>Sun direction</span><b>${now.alt > 0 ? compass(now.az) + ' ' + now.az.toFixed(0) + '°' : 'below horizon'}</b></div>
    <div><span>Sun height</span><b>${now.alt.toFixed(1)}°</b></div>
    <div><span>Sunrise / sunset</span><b>${sr != null ? hhmm(sr) : '—'} / ${ss != null ? hhmm(ss) : '—'}</b></div>
    <div><span>Daylight</span><b>${sr != null && ss != null ? (ss - sr).toFixed(1) + ' h' : '—'}</b></div>
    <div><span>Noon sun height</span><b>${noon.alt.toFixed(1)}°</b></div>
    <div><span>Shadow length ×</span><b>${now.alt > 1 ? (1 / Math.tan(now.alt * D2R)).toFixed(2) + '× height' : '—'}</b></div>`;
  $('#sun-time-label').textContent = hhmm(state.sunHour);
  if (!state.sunShow || map.getZoom() < 16) return;
  // polar sun-path projected around the house: radius ∝ zenith angle
  const zoom = map.getZoom();
  const R = Math.max(14, Math.min(60, 22 * Math.pow(2, 20 - zoom))); // meters
  const o = ensureOrigin(); void o;
  const cxy = toXY(c);
  const at = (az, alt) => { const r = R * (90 - Math.max(0, alt)) / 90; return toLL([cxy[0] + r * Math.sin(az * D2R), cxy[1] + r * Math.cos(az * D2R)]); };
  // horizon ring + altitude rings
  [0, 30, 60].forEach((alt) => {
    const ring = []; for (let a = 0; a <= 360; a += 6) ring.push(at(a, alt));
    L.polyline(ring, { color: '#fff', weight: alt === 0 ? 1.5 : 1, opacity: alt === 0 ? 0.7 : 0.35, dashArray: alt === 0 ? null : '3 5', interactive: false, pmIgnore: true }).addTo(sunLayer);
  });
  [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(([t, a]) => L.marker(at(a, -8), { interactive: false, pmIgnore: true, icon: L.divIcon({ className: '', html: `<span class="sun-label">${t}</span>`, iconSize: [0, 0] }) }).addTo(sunLayer));
  // seasonal paths
  const y = new Date().getUTCFullYear();
  const paths = [['06-21', '#fde047', 'Jun 21'], ['03-20', '#fb923c', 'Mar/Sep'], ['12-21', '#60a5fa', 'Dec 21']];
  for (const [md, col, lab] of paths) {
    const [m, d] = md.split('-').map(Number); const b = Date.UTC(y, m - 1, d);
    const pts = []; let peak = null;
    for (let h = 0; h <= 24; h += 0.25) { const s = sunAt(solarDate(b, h, lng), lat, lng); if (s.alt > 0) { pts.push(at(s.az, s.alt)); if (!peak || s.alt > peak.alt) peak = s; } }
    if (pts.length > 1) {
      L.polyline(pts, { color: col, weight: 3, opacity: 0.95, interactive: false, pmIgnore: true }).addTo(sunLayer);
      for (let h = 6; h <= 18; h += 2) { const s = sunAt(solarDate(b, h, lng), lat, lng); if (s.alt > 0) L.circleMarker(at(s.az, s.alt), { radius: 2.5, color: col, fillColor: col, fillOpacity: 1, weight: 0, interactive: false, pmIgnore: true }).addTo(sunLayer); }
      if (peak) L.marker(at(peak.az, peak.alt), { interactive: false, pmIgnore: true, icon: L.divIcon({ className: '', html: `<span class="sun-label" style="color:${col}">${lab}</span>`, iconSize: [0, 0] }) }).addTo(sunLayer);
    }
  }
  // current sun + shadow direction
  if (now.alt > 0) {
    const sp = at(now.az, now.alt);
    L.polyline([c, sp], { color: '#fde047', weight: 1.5, opacity: 0.8, dashArray: '2 4', interactive: false, pmIgnore: true }).addTo(sunLayer);
    L.circleMarker(sp, { radius: 9, color: '#fff', weight: 2, fillColor: '#facc15', fillOpacity: 1, interactive: false, pmIgnore: true }).addTo(sunLayer);
    const shLen = Math.min(R * 0.9, 6 / Math.tan(Math.max(3, now.alt) * D2R)); // shadow of a 6 m (≈20 ft) object
    const sh = toLL([cxy[0] - shLen * Math.sin(now.az * D2R), cxy[1] - shLen * Math.cos(now.az * D2R)]);
    L.polyline([c, sh], { color: '#0b0b0b', weight: 6, opacity: 0.55, interactive: false, pmIgnore: true }).addTo(sunLayer);
    L.marker(sh, { interactive: false, pmIgnore: true, icon: L.divIcon({ className: '', html: '<span class="sun-label">shadow</span>', iconSize: [0, 0] }) }).addTo(sunLayer);
  }
}
document.querySelectorAll('#sun-dates button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('#sun-dates button').forEach((x) => x.classList.toggle('on', x === b));
  state.sunDate = b.dataset.d; drawSun();
}));
$('#sun-hour').addEventListener('input', (e) => { state.sunHour = +e.target.value; drawSun(); });
$('#sun-show').addEventListener('change', (e) => setSunShow(e.target.checked));
map.on('zoomend', drawSun);

/* Slim planner production and need estimates. No credentials or persisted inputs. */
const bounded=(id,min,max,fallback)=>{const raw=$(id).value.trim(),n=Number(raw);return raw!==''&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;};
function usageAnnual(){
 if($('#usage-mode').value==='kwh')return bounded('#monthly-kwh',0,1e6,0)*12;
 return bounded('#bill',0,1e6,0)*12/bounded('#rate',.01,5,.18);
}
function scheduleEnergy(){
 clearTimeout(state.energyTimer);
 ++state.energySeq;
 state.energy=null;
 renderEnergy();
 $('#energy-src').textContent='Updating the production estimate…';
 state.energyTimer=setTimeout(runEnergy,700);
}
async function pvwatts(lat,lng,tilt,az,losses){
 const ck=[lat.toFixed(4),lng.toFixed(4),tilt.toFixed(1),az.toFixed(1),losses.toFixed(1),panelSpec().type].join('|');
 if(state.pvCache[ck])return state.pvCache[ck];
 const url=`https://developer.nlr.gov/api/pvwatts/v8.json?api_key=DEMO_KEY&system_capacity=1&module_type=${panelSpec().type==='perc'?0:1}&losses=${losses.toFixed(1)}&array_type=1&tilt=${tilt.toFixed(1)}&azimuth=${az.toFixed(1)}&lat=${lat.toFixed(5)}&lon=${lng.toFixed(5)}`;
 const r=await fetch(url,{signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('Production lookup unavailable (HTTP '+r.status+')');
 const j=await r.json(),m=j.outputs?.ac_monthly;
 if(!Array.isArray(m)||m.length!==12||m.some(x=>!Number.isFinite(x)||x<0))throw Error('Invalid production response');
 return state.pvCache[ck]={monthly:m,annual:m.reduce((a,b)=>a+b,0)};
}
async function runEnergy(){
 const seq=++state.energySeq,faces=state.faces.filter(f=>f.enabled&&f.n>0);
 if(!faces.length){state.energy=null;renderEnergy();$('#energy-src').textContent='No panels in the layout. Find a roof, trace a face or review spacing.';return;}
 const c=sunCenter(),baseLoss=bounded('#losses',0,50,14);
 const manual=$('#energy-method').value==='manual';
 let source=manual?'manual':'pvwatts',perFace=[],monthly=Array(12).fill(0),reason='';
 $('#energy-src').textContent=manual?'Applying your assumed yield…':'Looking up typical-year production with PVWatts…';
 if(!manual){
   try{
     for(const f of faces){
       const losses=Math.min(99,100-(100-baseLoss)*(1-f.shade/100));
       const r=await pvwatts(c.lat,c.lng,faceTilt(f),f.az,losses);
       if(seq!==state.energySeq)return;
       r.monthly.forEach((x,i)=>monthly[i]+=x*f.kw);
       perFace.push({f,annual:r.annual*f.kw,specific:r.annual});
     }
   }catch(e){source='fallback';reason=e.message;}
 }
 if(source!=='pvwatts'){
   // Recalculate every face consistently; never mix weather and fallback models.
   perFace=[];monthly=Array(12).fill(0);
   const yieldPerKW=bounded('#annual-yield',1,4000,1300);
   for(const f of faces){
     const specific=yieldPerKW*(1-f.shade/100),annual=specific*f.kw;
     perFace.push({f,annual,specific});
     monthly=monthly.map(x=>x+annual/12);
   }
 }
 if(seq!==state.energySeq)return;
 state.energy={source,reason,monthly,perFace,annual:monthly.reduce((a,b)=>a+b,0)};
 $('#energy-src').textContent=source==='pvwatts'
 ? 'PVWatts v8 typical-year model. Includes entered system losses and face shading. This is an estimate, not measured generation.'
 : (source==='fallback'?'PVWatts unavailable. ':'')+'ASSUMPTION-BASED ESTIMATE: '+bounded('#annual-yield',1,4000,1300)+' kWh/kW/year, adjusted for entered shading. No weather, pitch, direction or seasonal model; monthly bars are an even allocation.';
 renderFaceList();renderEnergy();
}
let chart=null;
function renderEnergy(){
 const e=state.energy,usage=usageAnnual(),target=bounded('#target',1,100,100);
 const n=state.faces.reduce((a,f)=>a+f.n,0),kw=state.faces.reduce((a,f)=>a+f.kw,0);
 const perPanel=e&&n?e.annual/n:0,need=perPanel>0?Math.ceil(usage*target/100/perPanel):null;
 $('#k-panels').textContent=String(n);$('#k-kw').textContent=kw.toFixed(2)+' kW';
 $('#k-panel-w').textContent=panelSpec().w+' W per panel';
 $('#k-kwh').textContent=e?fmt(e.annual):'Not estimated';
 $('#k-need').textContent=fmt(usage)+' kWh';
 $('#k-need-note').textContent=$('#usage-mode').value==='kwh'?'From monthly kWh input':'Estimated from bill / rate';
 $('#k-offset').textContent=e&&usage>0?Math.round(e.annual/usage*100)+'%':'Not estimated';
 $('#k-target').textContent=need!==null?String(need):'Not estimated';
 $('#k-target-note').textContent='For '+target+'% of annual use';
 $('#fit-note').textContent=need===null?'Configure a layout to compare its capacity with your target.':
 need>n?`Estimated need: ${need} panels; this layout has ${n}. About ${need-n} more at the same yield would be needed, but fit and exposure are not guaranteed.`:
 `This ${n}-panel layout could meet your ${target}% annual-energy target under the displayed assumptions. Actual bill savings and hourly coverage differ.`;
 const solar=e?e.monthly.map(Math.round):Array(12).fill(0),use=Array(12).fill(Math.round(usage/12));
 if(!chart)chart=new Chart($('#chart'),{type:'bar',data:{labels:MONTHS,datasets:[
 {label:'Modeled solar kWh',data:solar,backgroundColor:'#e6ac31',borderRadius:2},
 {label:'Average use kWh',data:use,type:'line',borderColor:'#082b59',borderWidth:2,pointRadius:0,borderDash:[5,4]}]},
 options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{labels:{font:{size:12}}}},scales:{y:{beginAtZero:true}}}});
 else{chart.data.datasets[0].data=solar;chart.data.datasets[1].data=use;chart.update();}
}
['#monthly-kwh','#bill','#rate','#target'].forEach(id=>$(id).addEventListener('input',renderEnergy));
$('#usage-mode').addEventListener('change',()=>{
 const bill=$('#usage-mode').value==='bill';
 $('#bill-inputs').hidden=!bill;$('#usage-kwh-wrap').hidden=bill;renderEnergy();
});
['#energy-method','#annual-yield','#losses'].forEach(id=>$(id).addEventListener('change',scheduleEnergy));
$('#btn-recalculate').addEventListener('click',()=>{clearTimeout(state.energyTimer);runEnergy();});
function summaryText(){
 const e=state.energy,n=state.faces.reduce((a,f)=>a+f.n,0),kw=state.faces.reduce((a,f)=>a+f.kw,0),u=usageAnnual();
 const lines=['TRANSCENDENT SOLAR | SIMPLE SOLAR ESTIMATION TOOL',
 new Date().toISOString().slice(0,10),'',
 'PRELIMINARY ESTIMATE. Not surveyed, engineered or permit-approved.',
 'Address: '+(state.address||'Map location'),
 `Panel specification: ${panelSpec().w} W; ${(panelSpec().L/IN).toFixed(1)} x ${(panelSpec().W/IN).toFixed(1)} in`,
 `Layout: ${n} panels; ${kw.toFixed(2)} kW DC`,
 `Energy need: ${fmt(u)} kWh/year; input method: ${$('#usage-mode').value}`,
 `Target: ${bounded('#target',1,100,100)}%; panels for target: ${$('#k-target').textContent}`,
 `Annual AC production: ${e?fmt(e.annual)+' kWh':'Not estimated'}`,
 $('#energy-src').textContent,$('#fit-note').textContent,'',
 'Roof layout assumptions: public outline or manual trace; roof pitch, type, shading and obstructions require verification.'];
 for(const f of state.faces)lines.push(`${f.name}: ${f.n} panels, ${faceTilt(f).toFixed(1)} degree tilt, ${f.az} degree azimuth, ${f.shade}% entered shade.`);
 lines.push($('#code-check').textContent,'','Inputs remain in page memory only. Energy coverage does not establish bill savings or grid approval.');
 return lines.join('\n');
}
$('#btn-download').addEventListener('click',()=>{
 const url=URL.createObjectURL(new Blob([summaryText()],{type:'text/plain'}));
 const a=document.createElement('a');a.href=url;a.download='transcendent-solar-estimate.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
});
$('#btn-copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(summaryText());toast('Estimate copied.');}
 catch{toast('Clipboard unavailable. Use Download estimate instead.');}
});

/* ---------- UTIL ---------- */
let toastT = null;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }

/* ---------- INIT ---------- */
initPresets(); render(); renderEnergy(); setSunShow(false); document.querySelector('.app').removeAttribute('inert'); document.querySelector('#boot-status').hidden=true;
window.__planner = { goTo, national, setBase, tileImage, snapToImagery, fetchOutline, state, map, makeFace, selectFace, runEnergy, summaryText, applyGoogle, relayoutAll, autoConfigure, layers: { esri, mdSix }, getBase: () => baseLayer };
})();
