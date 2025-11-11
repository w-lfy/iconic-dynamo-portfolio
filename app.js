\
/* Iconic Dynamo Portfolio — upgraded
  - Uses local SVG icons (icons/*.svg)
  - Windows support minimize, maximize, resize, close
  - Icon positions + window states persist in localStorage
  - Pointer events for drag (mouse + touch)
*/

/* CONFIG */
const STORAGE_ICONS = 'idp_icons_v1';
const STORAGE_WINDOWS = 'idp_windows_v1';
const DOUBLE_CLICK_MS = 350;

/* Project data: edit/add projects here */
const projects = [
  {
    id: 'proj-1',
    title: 'Branding — Aurora',
    icon: 'icons/image.svg',
    type: 'image',
    content: { src: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1400&auto=format&fit=crop' }
  },
  {
    id: 'proj-2',
    title: 'Motion Reel',
    icon: 'icons/video.svg',
    type: 'video',
    content: { src: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4' }
  },
  {
    id: 'proj-3',
    title: 'Case Study — Website UX',
    icon: 'icons/web.svg',
    type: 'iframe',
    content: { src: 'https://example.com' }
  },
  {
    id: 'proj-4',
    title: 'Prototype Animation',
    icon: 'icons/anim.svg',
    type: 'html',
    content: { html: '<h3 style="margin-top:0">Tiny prototype</h3><div style="height:200px;border-radius:10px;background:linear-gradient(90deg,#f97316,#8b5cf6);animation:spin 6s linear infinite"></div><style>@keyframes spin{0%{filter:hue-rotate(0)}50%{filter:hue-rotate(60deg)}100%{filter:hue-rotate(0)}}</style>' }
  }
];

/* State */
const desktop = document.getElementById('desktop');
let iconPositions = {};
let windowsState = {}; // { windowId: { open:bool, x,y,w,h, state:'normal'|'minimized'|'maximized' } }
let lastClickAt = {};
let currentZ = 20;

/* load storage */
try { iconPositions = JSON.parse(localStorage.getItem(STORAGE_ICONS)) || {}; } catch(e){ iconPositions = {}; }
try { windowsState = JSON.parse(localStorage.getItem(STORAGE_WINDOWS)) || {}; } catch(e){ windowsState = {}; }

/* helpers */
function saveIconPositions(){ localStorage.setItem(STORAGE_ICONS, JSON.stringify(iconPositions)); }
function saveWindowsState(){ localStorage.setItem(STORAGE_WINDOWS, JSON.stringify(windowsState)); }
function clampToDesktop(x,y,el){
  const pad = 8;
  const rect = desktop.getBoundingClientRect();
  const w = el.offsetWidth, h = el.offsetHeight;
  x = Math.max(pad, Math.min(x, rect.width - w - pad));
  y = Math.max(pad, Math.min(y, rect.height - h - pad));
  return {x,y};
}

/* Build icons */
projects.forEach((p, i) => {
  const el = document.createElement('div');
  el.className = 'icon';
  el.dataset.id = p.id;
  el.tabIndex = 0;

  const defaultX = 20 + ((i % 4) * (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--icon-size')) + 24));
  const defaultY = 24 + (Math.floor(i / 4) * 120);
  const pos = iconPositions[p.id];
  const x = pos ? pos.x : defaultX;
  const y = pos ? pos.y : defaultY;
  el.style.transform = `translate3d(${x}px, ${y}px, 0)`;

  el.innerHTML = `
    <div class="thumb"><img src="${p.icon}" alt="${p.title} icon"></div>
    <div class="label">${p.title}</div>
  `;
  desktop.appendChild(el);

  /* pointer drag for icon */
  (function setupDrag(node){
    let dragging=false, startX=0, startY=0, originX=0, originY=0;

    node.addEventListener('pointerdown', e=>{
      node.setPointerCapture(e.pointerId);
      dragging = true;
      node.style.zIndex = ++currentZ;
      startX = e.clientX; startY = e.clientY;
      const match = node.style.transform.match(/translate3d\(([-0-9.]+)px,\s*([-0-9.]+)px/);
      originX = match ? parseFloat(match[1]) : 0;
      originY = match ? parseFloat(match[2]) : 0;
    });

    node.addEventListener('pointermove', e=>{
      if(!dragging) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      let nx = originX + dx, ny = originY + dy;
      const c = clampToDesktop(nx, ny, node);
      node.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
    });

    node.addEventListener('pointerup', e=>{
      if(!dragging) return;
      dragging=false;
      node.releasePointerCapture(e.pointerId);
      const match = node.style.transform.match(/translate3d\(([-0-9.]+)px,\s*([-0-9.]+)px/);
      const nx = match ? parseFloat(match[1]) : 0;
      const ny = match ? parseFloat(match[2]) : 0;
      iconPositions[node.dataset.id] = { x: nx, y: ny };
      saveIconPositions();
    });

    /* double-click detection */
    node.addEventListener('click', e=>{
      const id = node.dataset.id;
      const now = Date.now();
      const last = lastClickAt[id] || 0;
      if(now - last <= DOUBLE_CLICK_MS){
        openProjectWindow(id);
      }
      lastClickAt[id] = now;
    });

    /* keyboard open */
    node.addEventListener('keydown', ev=>{
      if(ev.key === 'Enter') openProjectWindow(node.dataset.id);
    });

  })(el);
});

/* Window creation & management */

function openProjectWindow(projectId){
  const p = projects.find(x=>x.id===projectId);
  if(!p) return;

  // if window already open, bring to front
  const existing = document.querySelector(`.window[data-for="${projectId}"]`);
  if(existing){
    existing.style.zIndex = ++currentZ;
    // restore if minimized
    existing.classList.remove('minimized');
    existing.querySelector('.content').style.display = '';
    return;
  }

  const tpl = document.getElementById('window-template');
  const node = tpl.content.firstElementChild.cloneNode(true);
  const titleEl = node.querySelector('.title');
  const contentEl = node.querySelector('.content');

  node.dataset.for = projectId;
  titleEl.textContent = p.title;
  node.style.zIndex = ++currentZ;

  // populate content
  if(p.type === 'image'){
    const img = document.createElement('img');
    img.src = p.content.src;
    img.style.maxWidth = '100%';
    img.style.borderRadius = '8px';
    contentEl.appendChild(img);
  } else if(p.type === 'video'){
    const vid = document.createElement('video');
    vid.src = p.content.src;
    vid.controls = true;
    vid.style.maxWidth = '100%';
    vid.style.borderRadius = '8px';
    contentEl.appendChild(vid);
  } else if(p.type === 'iframe'){
    const iframe = document.createElement('iframe');
    iframe.src = p.content.src;
    iframe.style.border = '0';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    contentEl.style.padding = '0';
    contentEl.appendChild(iframe);
  } else if(p.type === 'html'){
    contentEl.innerHTML = p.content.html;
  } else {
    contentEl.textContent = 'Unsupported content type';
  }

  desktop.appendChild(node);

  // initial placement: try restore saved window state
  const ws = windowsState[projectId];
  if(ws && ws.open){
    // apply saved geometry
    if(ws.state === 'maximized'){
      maximizeWindow(node, true);
    } else {
      node.style.left = (ws.x || 80) + 'px';
      node.style.top = (ws.y || 80) + 'px';
      node.style.width = (ws.w || node.offsetWidth) + 'px';
      node.style.height = (ws.h || node.offsetHeight) + 'px';
      if(ws.state === 'minimized') minimizeWindow(node, true);
    }
  } else {
    // default center-ish with slight random offset
    const left = Math.max(40, 100 + (Math.random()*120));
    const top = Math.max(40, 80 + (Math.random()*80));
    node.style.left = left + 'px';
    node.style.top = top + 'px';
  }

  // save state as open
  windowsState[projectId] = windowsState[projectId] || {};
  windowsState[projectId].open = true;
  saveWindowsState();

  // wire controls
  const btnClose = node.querySelector('.close');
  const btnMin = node.querySelector('.minimize');
  const btnMax = node.querySelector('.maximize');
  const titlebar = node.querySelector('.titlebar');
  const resizeHandle = node.querySelector('.resize-handle');

  btnClose.addEventListener('click', ()=>{
    node.remove();
    windowsState[projectId] = {...(windowsState[projectId]||{}), open:false};
    saveWindowsState();
  });

  btnMin.addEventListener('click', ()=> minimizeWindow(node));
  btnMax.addEventListener('click', ()=> toggleMaximize(node));

  // bring to front on down
  node.addEventListener('pointerdown', ()=> node.style.zIndex = ++currentZ);

  /* make draggable by titlebar */
  (function makeTitlebarDraggable(container){
    let dragging=false, sx=0, sy=0, ox=0, oy=0;
    titlebar.addEventListener('pointerdown', e=>{
      titlebar.setPointerCapture(e.pointerId);
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      const rect = container.getBoundingClientRect();
      ox = rect.left;
      oy = rect.top;
      container.style.zIndex = ++currentZ;
    });
    titlebar.addEventListener('pointermove', e=>{
      if(!dragging) return;
      const nx = ox + (e.clientX - sx);
      const ny = oy + (e.clientY - sy);
      const c = clampToDesktop(nx, ny, container);
      container.style.left = c.x + 'px';
      container.style.top = c.y + 'px';
    });
    titlebar.addEventListener('pointerup', e=>{
      if(!dragging) return;
      dragging=false;
      titlebar.releasePointerCapture(e.pointerId);
      // save
      saveGeometry(container);
    });
    // keyboard: Enter to focus content
    titlebar.addEventListener('keydown', ev=>{
      if(ev.key === 'Enter') container.querySelector('.content').focus();
    });
  })(node);

  /* resize via handle */
  (function makeResizable(container){
    let resizing=false, sx=0, sy=0, ow=0, oh=0;
    resizeHandle.addEventListener('pointerdown', e=>{
      resizeHandle.setPointerCapture(e.pointerId);
      resizing = true;
      sx = e.clientX; sy = e.clientY;
      const rect = container.getBoundingClientRect();
      ow = rect.width; oh = rect.height;
      container.style.zIndex = ++currentZ;
    });
    resizeHandle.addEventListener('pointermove', e=>{
      if(!resizing) return;
      const nw = Math.max(320, ow + (e.clientX - sx));
      const nh = Math.max(180, oh + (e.clientY - sy));
      container.style.width = nw + 'px';
      container.style.height = nh + 'px';
    });
    resizeHandle.addEventListener('pointerup', e=>{
      if(!resizing) return;
      resizing=false;
      resizeHandle.releasePointerCapture(e.pointerId);
      saveGeometry(container);
    });
  })(node);

  // save geometry helper
  function saveGeometry(container){
    const rect = container.getBoundingClientRect();
    windowsState[projectId] = {...(windowsState[projectId]||{}), open:true, x: Math.round(rect.left), y: Math.round(rect.top), w: Math.round(rect.width), h: Math.round(rect.height), state: container.classList.contains('minimized') ? 'minimized' : (container.dataset.max === '1' ? 'maximized' : 'normal')};
    saveWindowsState();
  }

  // minimize & maximize helpers
  function minimizeWindow(container, initial=false){
    container.classList.add('minimized');
    container.querySelector('.content').style.display = 'none';
    container.dataset.max = '0';
    windowsState[projectId] = {...(windowsState[projectId]||{}), open:true, state:'minimized'};
    if(!initial) saveWindowsState();
  }

  function maximizeWindow(container, initial=false){
    // store previous geometry
    const rect = container.getBoundingClientRect();
    if(!container.dataset.prev){
      container.dataset.prev = JSON.stringify({x: rect.left, y: rect.top, w: rect.width, h: rect.height});
    }
    container.style.left = '6px';
    container.style.top = '6px';
    container.style.width = (desktop.clientWidth - 12) + 'px';
    container.style.height = (desktop.clientHeight - 12) + 'px';
    container.dataset.max = '1';
    container.classList.remove('minimized');
    container.querySelector('.content').style.display = '';
    windowsState[projectId] = {...(windowsState[projectId]||{}), open:true, state:'maximized', x:6, y:6, w: desktop.clientWidth - 12, h: desktop.clientHeight - 12};
    if(!initial) saveWindowsState();
  }

  function restoreWindow(container){
    const prev = container.dataset.prev ? JSON.parse(container.dataset.prev) : null;
    if(prev){
      container.style.left = prev.x + 'px';
      container.style.top = prev.y + 'px';
      container.style.width = prev.w + 'px';
      container.style.height = prev.h + 'px';
    }
    container.dataset.max = '0';
    container.classList.remove('minimized');
    container.querySelector('.content').style.display = '';
    saveGeometry(container);
  }

  function toggleMaximize(container){
    if(container.dataset.max === '1'){
      // restore
      restoreWindow(container);
    } else {
      maximizeWindow(container);
    }
  }

}

/* On load, restore windows that were open */
Object.keys(windowsState).forEach(k=>{
  const ws = windowsState[k];
  if(ws && ws.open){
    // small timeout so icons render first
    setTimeout(()=> openProjectWindow(k), 120);
  }
});

/* Utility controls */
document.getElementById('reset-layout').addEventListener('click', ()=>{
  if(confirm('Reset icon positions and window states to default?')){
    localStorage.removeItem(STORAGE_ICONS);
    localStorage.removeItem(STORAGE_WINDOWS);
    location.reload();
  }
});
document.getElementById('clear-windows').addEventListener('click', ()=>{
  // close all windows in DOM and clear state
  document.querySelectorAll('.window').forEach(w=>w.remove());
  Object.keys(windowsState).forEach(k=> windowsState[k].open = false);
  saveWindowsState();
});

/* small accessibility: allow ESC to close top window */
window.addEventListener('keydown', ev=>{
  if(ev.key === 'Escape'){
    const wins = [...document.querySelectorAll('.window')].sort((a,b)=> (parseInt(b.style.zIndex||0) - parseInt(a.style.zIndex||0)));
    if(wins.length) {
      wins[0].remove();
      const pid = wins[0].dataset.for;
      if(pid) { (windowsState[pid] = windowsState[pid] || {}).open = false; saveWindowsState(); }
    }
  }
});
