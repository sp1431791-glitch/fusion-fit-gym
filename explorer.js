// Explorer UI: zone chips, hotspots, info panel, and the isometric plan view.
// The 3D scene module is imported lazily so the first paint never waits for it.

import { ZONES, HOTSPOTS, EQUIPMENT, PLAN_SIZE, HALL, VIEWS } from './data.js';

const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export function initExplorer(root) {
  const stage = root.querySelector('#explore-stage');
  const canvas = root.querySelector('#gym-canvas');
  const planHost = root.querySelector('#gym-plan');
  const chipsHost = root.querySelector('#zone-chips');
  const hotspotsHost = root.querySelector('#hotspots');
  const panel = root.querySelector('#hs-panel');
  const panelBody = root.querySelector('#hs-body');
  const panelKicker = root.querySelector('#hs-kicker');
  const panelClose = root.querySelector('#hs-close');
  const loading = root.querySelector('#stage-loading');
  const toggle3d = root.querySelector('#toggle-3d');
  const togglePlan = root.querySelector('#toggle-plan');
  const note = root.querySelector('#stage-note');
  const strip = root.querySelector('#zone-strip');

  let scene = null;
  let mode = '3d';
  let activeZone = 'overview';
  let activeHotspot = null;
  let hotspotEls = [];
  let planBuilt = false;

  // ---------- chips ----------
  const chipButtons = [];
  function addChip(id, label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.zone = id;
    b.textContent = label;
    b.addEventListener('click', () => selectZone(id));
    chipsHost.appendChild(b);
    chipButtons.push(b);
  }
  addChip('overview', 'Overview');
  ZONES.forEach((z) => addChip(z.id, z.name));

  // ---------- zone strip ----------
  ZONES.forEach((z) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'zone-card';
    card.dataset.zone = z.id;
    card.innerHTML = `<span class="zone-card-kicker">${z.kicker}</span><span class="zone-card-name">${z.name}</span><span class="zone-card-blurb">${z.blurb}</span>`;
    card.addEventListener('click', () => {
      selectZone(z.id);
      stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    strip.appendChild(card);
  });

  // ---------- hotspots ----------
  HOTSPOTS.forEach((h) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hotspot';
    b.dataset.id = h.id;
    b.setAttribute('aria-label', h.label + ' — show detail');
    b.innerHTML = `<span class="hotspot-dot" aria-hidden="true"></span><span class="hotspot-label">${h.label}</span>`;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      openHotspot(h);
    });
    hotspotsHost.appendChild(b);
    hotspotEls.push({ el: b, hs: h });
  });

  function openHotspot(h) {
    activeHotspot = h.id;
    panelKicker.textContent = ZONE_BY_ID[h.zone] ? ZONE_BY_ID[h.zone].name : 'Concept detail';
    panelBody.innerHTML = `<h3>${h.label}</h3><p>${h.note}</p><p class="panel-demo">Concept layout — the gym’s actual equipment is confirmed by the owner.</p>`;
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    hotspotEls.forEach(({ el, hs }) => {
      el.classList.toggle('is-active', hs.id === h.id);
      if (hs.id === h.id) el.classList.add('is-label');
    });
  }

  function openZone(z) {
    activeHotspot = null;
    panelKicker.textContent = z.kicker;
    const list = HOTSPOTS.filter((h) => h.zone === z.id);
    panelBody.innerHTML =
      `<h3>${z.name}</h3><p>${z.blurb}</p>` +
      (list.length
        ? `<div class="panel-list">${list.map((h) => `<button type="button" class="panel-link" data-open="${h.id}">${h.label}</button>`).join('')}</div>`
        : '') +
      `<p class="panel-demo">Concept layout — generated for this proposal, not a survey of the gym.</p>`;
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    panelBody.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const h = HOTSPOTS.find((x) => x.id === btn.dataset.open);
        if (h) openHotspot(h);
      });
    });
  }

  function closePanel() {
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    activeHotspot = null;
    hotspotEls.forEach(({ el }) => el.classList.remove('is-active'));
  }
  panelClose.addEventListener('click', closePanel);

  function selectZone(id) {
    activeZone = id;
    chipButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.zone === id));
    document.querySelectorAll('.zone-card').forEach((c) => c.classList.toggle('is-active', c.dataset.zone === id));
    hotspotEls.forEach(({ el, hs }) => el.classList.toggle('is-label', hs.zone === id));
    if (id !== 'overview' && ZONE_BY_ID[id]) {
      openZone(ZONE_BY_ID[id]);
    } else {
      closePanel();
    }
    if (mode === '3d' && scene) {
      scene.setView(id);
    } else {
      highlightPlan(id);
    }
    // on a phone the stage can be taller than the space under the header:
    // bring the whole stage into view so the detail sheet is never cut off
    if (window.innerWidth <= 820) {
      stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // ---------- plan view ----------
  function buildPlan() {
    if (planBuilt) return;
    planBuilt = true;
    const S = 24;
    const HZ = 0.42;
    const cos = Math.cos(Math.PI / 6), sin = Math.sin(Math.PI / 6);
    const iso = (x, y, z) => [(x - z) * cos * S, (x + z) * sin * S - y * S * HZ];

    const blocks = [];
    for (const item of EQUIPMENT) {
      const size = PLAN_SIZE[item.kind];
      if (!size) continue;
      blocks.push({
        x: item.x, z: item.z, w: size.w, d: size.d, h: Math.max(size.h, 0.05),
        tone: size.tone, rot: item.rot || 0, zone: item.zone
      });
    }
    // rotate footprints so the plan matches the 3D placement
    blocks.forEach((b) => {
      const quarter = Math.round((b.rot / (Math.PI / 2)) % 4);
      if (quarter === 1 || quarter === 3) { const t = b.w; b.w = b.d; b.d = t; }
    });
    blocks.sort((a, b) => (a.x + a.z) - (b.x + b.z));

    const TONE = { steel: '#7f93a8', iron: '#4c5a68', glass: '#3d6f9e', turf: '#22392e' };
    const TONE_TOP = { steel: '#a9bccd', iron: '#69798a', glass: '#6fa8d8', turf: '#33544a' };

    const poly = (pts, fill, stroke, extra = '') =>
      `<polygon points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="0.8"` : ''} ${extra}/>`;

    let svg = '';
    // hall floor
    const c = [iso(-HALL.w / 2, 0, -HALL.d / 2), iso(HALL.w / 2, 0, -HALL.d / 2), iso(HALL.w / 2, 0, HALL.d / 2), iso(-HALL.w / 2, 0, HALL.d / 2)];
    svg += poly(c, 'url(#floorGrad)', 'rgba(120,170,230,0.45)');

    // zone floors
    for (const z of ZONES) {
      const r = z.rect;
      const x0 = r.x, z0 = r.z, x1 = r.x + r.w, z1 = r.z + r.d;
      const pts = [iso(x0, 0.01, z0), iso(x1, 0.01, z0), iso(x1, 0.01, z1), iso(x0, 0.01, z1)];
      svg += `<g class="plan-zone" data-zone="${z.id}">` +
        poly(pts, 'rgba(90,150,255,0.055)', 'rgba(120,180,255,0.28)') +
        `</g>`;
    }

    // blocks with extruded faces
    for (const b of blocks) {
      const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2;
      const top = [iso(x0, b.h, z0), iso(x1, b.h, z0), iso(x1, b.h, z1), iso(x0, b.h, z1)];
      const front = [iso(x0, 0, z1), iso(x1, 0, z1), iso(x1, b.h, z1), iso(x0, b.h, z1)];
      const right = [iso(x1, 0, z0), iso(x1, 0, z1), iso(x1, b.h, z1), iso(x1, b.h, z0)];
      svg += `<g class="plan-block">` +
        poly(right, TONE[b.tone] || TONE.iron, 'rgba(0,0,0,0.25)') +
        poly(front, TONE[b.tone] || TONE.iron, 'rgba(0,0,0,0.25)') +
        poly(top, TONE_TOP[b.tone] || TONE_TOP.iron, 'rgba(180,215,255,0.35)') +
        `</g>`;
    }

    // perimeter wall, low extrusion for context
    const wallH = 1.0;
    const wallSeg = (ax, az, bx, bz) => {
      const t = 0.18;
      const x0 = Math.min(ax, bx) - t, x1 = Math.max(ax, bx) + t;
      const z0 = Math.min(az, bz) - t, z1 = Math.max(az, bz) + t;
      const top = [iso(x0, wallH, z0), iso(x1, wallH, z0), iso(x1, wallH, z1), iso(x0, wallH, z1)];
      const front = [iso(x0, 0, z1), iso(x1, 0, z1), iso(x1, wallH, z1), iso(x0, wallH, z1)];
      const right = [iso(x1, 0, z0), iso(x1, 0, z1), iso(x1, wallH, z1), iso(x1, wallH, z0)];
      return `<g class="plan-wall">${poly(right, '#2a3646', 'rgba(0,0,0,0.3)')}${poly(front, '#2a3646', 'rgba(0,0,0,0.3)')}${poly(top, '#3d4b5d', 'rgba(150,200,255,0.4)')}</g>`;
    };
    const hw = HALL.w / 2, hd = HALL.d / 2;
    svg += wallSeg(-hw, -hd, hw, -hd) + wallSeg(-hw, hd, hw, hd) + wallSeg(-hw, -hd, -hw, hd) + wallSeg(hw, -hd, hw, hd);

    // labels last so nothing covers them
    for (const z of ZONES) {
      const r = z.rect;
      const c = iso(r.x + r.w / 2, 0, r.z + r.d / 2);
      svg += `<text class="plan-label" x="${c[0].toFixed(1)}" y="${c[1].toFixed(1)}">${z.name.toUpperCase()}</text>`;
    }

    // entry marker
    const door = iso(-7.8, 0.05, HALL.d / 2);
    svg += `<g class="plan-entry"><circle cx="${door[0].toFixed(1)}" cy="${door[1].toFixed(1)}" r="3.4"/><text x="${(door[0]).toFixed(1)}" y="${(door[1] + 16).toFixed(1)}">ENTRY</text></g>`;

    const xs = [];
    const ys = [];
    for (const p of [iso(-HALL.w / 2, 0, -HALL.d / 2), iso(HALL.w / 2, 0, -HALL.d / 2), iso(HALL.w / 2, 0, HALL.d / 2), iso(-HALL.w / 2, 0, HALL.d / 2), iso(HALL.w / 2, 3, -HALL.d / 2)]) {
      xs.push(p[0]); ys.push(p[1]);
    }
    const pad = 26;
    const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad;
    const w = Math.max(...xs) - minX + pad, h = Math.max(...ys) - minY + pad;

    planHost.innerHTML = `<svg viewBox="${minX.toFixed(0)} ${minY.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}" role="img" aria-label="Isometric concept plan of a single-level gym layout">
      <defs><linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d1622"/><stop offset="1" stop-color="#070b11"/>
      </linearGradient></defs>
      <g class="plan-shift">${svg}</g>
    </svg>`;

    planHost.querySelectorAll('.plan-zone').forEach((g) => {
      g.addEventListener('click', () => selectZone(g.dataset.zone));
    });
  }

  function highlightPlan(id) {
    planHost.querySelectorAll('.plan-zone').forEach((g) => {
      g.classList.toggle('is-active', g.dataset.zone === id);
    });
  }

  // ---------- mode ----------
  function setMode(next) {
    mode = next;
    const is3d = next === '3d';
    stage.classList.toggle('is-plan', !is3d);
    toggle3d.classList.toggle('is-active', is3d);
    togglePlan.classList.toggle('is-active', !is3d);
    if (!is3d) {
      buildPlan();
      highlightPlan(activeZone);
      hotspotsHost.classList.add('is-hidden');
    } else if (scene) {
      hotspotsHost.classList.remove('is-hidden');
    }
  }
  const zoomIn = root.querySelector('#zoom-in');
  const zoomOut = root.querySelector('#zoom-out');
  if (zoomIn) zoomIn.addEventListener('click', () => scene && scene.zoomBy(0.82));
  if (zoomOut) zoomOut.addEventListener('click', () => scene && scene.zoomBy(1.22));

  toggle3d.addEventListener('click', () => setMode('3d'));
  togglePlan.addEventListener('click', () => setMode('plan'));

  // ---------- 3D boot ----------
  let booted = false;
  async function boot() {
    if (booted) return;
    booted = true;
    try {
      const mod = await import('./scene3d.js');
      if (!mod.webglAvailable()) {
        setMode('plan');
        note.textContent = 'This browser cannot render 3D, so the plan view is showing instead.';
        loading.remove();
        return;
      }
      const s = mod.createScene({
        canvas,
        onFrame(project) {
          if (mode !== '3d') return;
          for (const { el, hs } of hotspotEls) {
            const p = project(hs.pos);
            const on = p.visible && p.x > 8 && p.x < canvas.clientWidth - 8 && p.y > 8 && p.y < canvas.clientHeight - 8;
            el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
            el.classList.toggle('is-off', !on);
          }
        },
        onQuality(q) {
          stage.dataset.quality = q.tier;
        },
        onError() {
          setMode('plan');
          note.textContent = '3D could not start on this device, so the plan view is showing instead.';
        }
      });
      if (!s) {
        setMode('plan');
        loading.remove();
        return;
      }
      scene = s;
      scene.setView(activeZone === 'overview' ? 'overview' : activeZone, { animate: false });
      loading.classList.add('is-done');
      setTimeout(() => loading.remove(), 500);
      stage.classList.add('is-live');
    } catch (err) {
      setMode('plan');
      note.textContent = '3D could not start on this device, so the plan view is showing instead.';
      if (loading) loading.remove();
    }
  }

  // start the scene when the stage is close to the viewport
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          boot();
          io.disconnect();
        }
      }
    }, { rootMargin: '400px 0px' });
    io.observe(stage);
  } else {
    boot();
  }

  setMode('3d');
  chipButtons[0].classList.add('is-active');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.classList.add('reduce-motion');
  }
  return { selectZone, boot };
}
