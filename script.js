/* ============================================================
   NORIX LAUNCHER - site interactions
   ============================================================ */

/* ---------------------------------------------------------------
   DOWNLOAD LINK
   Paste your installer / release URL between the quotes below.
   Example: const DOWNLOAD_URL = 'https://example.com/Norix-Launcher-Setup.exe'
   All "Download" buttons on the page will use it automatically.
   --------------------------------------------------------------- */
const DOWNLOAD_URL = 'https://github.com/Neoncorez/Nitrox/releases/latest/download/NorixLauncher.exe'

const $ = (sel, root = document) => root.querySelector(sel)
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel))
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ------------------------------------------------------------ nav --- */
const nav = $('#nav')
const onScroll = () => nav?.classList.toggle('scrolled', window.scrollY > 12)
onScroll()
window.addEventListener('scroll', onScroll, { passive: true })

const menuBtn = $('#menuBtn')
const mobileMenu = $('#mobileMenu')
function closeMenu () {
  if (!mobileMenu || !menuBtn) return
  mobileMenu.classList.remove('open')
  menuBtn.setAttribute('aria-expanded', 'false')
}
menuBtn?.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open')
  menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false')
})
$$('#mobileMenu a').forEach(a => a.addEventListener('click', closeMenu))
document.addEventListener('click', e => {
  if (!mobileMenu?.classList.contains('open')) return
  if (mobileMenu.contains(e.target) || menuBtn?.contains(e.target)) return
  closeMenu()
})

/* --------------------------------------------------------- reveal --- */
const revealEls = $$('.reveal')
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in')
        io.unobserve(entry.target)
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' })
  revealEls.forEach(el => io.observe(el))
} else {
  revealEls.forEach(el => el.classList.add('in'))
}

/* -------------------------------------------------- hero parallax --- */
const scene = $('#scene')
const parallax = $('#parallax')
if (scene && parallax && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  scene.addEventListener('mousemove', e => {
    const r = scene.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5
    parallax.style.setProperty('--tiltY', `${nx * 14}deg`)
    parallax.style.setProperty('--tiltX', `${-ny * 12}deg`)
  })
  scene.addEventListener('mouseleave', () => {
    parallax.style.setProperty('--tiltY', '0deg')
    parallax.style.setProperty('--tiltX', '0deg')
  })
}

/* ------------------------------------------- feature card spotlight --- */
if (!reduceMotion) {
  $$('.feature-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    })
  })
}

/* --------------------------------------------------------- 3D tilt --- */
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  $$('.tilt, [data-tilt]').forEach(el => {
    const strength = el.classList.contains('feature-card') ? 5 : 7
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `perspective(900px) rotateX(${(-y * strength).toFixed(2)}deg) rotateY(${(x * strength).toFixed(2)}deg) translateY(-2px)`
    })
    el.addEventListener('mouseleave', () => {
      el.style.transform = ''
    })
  })
}

/* -------------------------------------------------------- showcase --- */
const shots = [
  { shot: 'home', label: 'Home', caption: 'Home — pick an instance, press Play.' },
  { shot: 'instances', label: 'Instances', caption: 'Instances — create a setup from any version.' },
  { shot: 'manage-instances', label: 'Manage Instances', caption: 'Manage Instances — rename, export, import or delete.' },
  { shot: 'quickmods-mods', label: 'Mods', caption: 'Mods — browse and install in one click.' },
  { shot: 'quickmods-resource-packs', label: 'Resource Packs', caption: 'Resource Packs — refresh your world\u2019s look.' },
  { shot: 'quickmods-shaders', label: 'Shaders', caption: 'Shaders — cinematic lighting, zero hassle.' },
  { shot: 'accounts', label: 'Accounts', caption: 'Accounts — Microsoft and offline profiles.' },
  { shot: 'add-accounts', label: 'Add Account', caption: 'Add Account — sign in with Microsoft or create an offline profile.' },
  { shot: 'skin-manager', label: 'Skins', caption: 'Skins — preview and apply in 3D.' },
  { shot: 'settings', label: 'Settings', caption: 'Settings — memory, Java and performance in one page.' }
]

const shotImage = $('#shotImage')
const shotTitle = $('#shotTitle')
const shotLabel = $('#shotLabel')
const shotCount = $('#shotCount')
const shotCaption = $('#shotCaption')
const shotButton = $('#shotButton')
const shotFrame = $('#shotFrame')
let currentShot = 0

const pad = n => String(n).padStart(2, '0')

function showShot (index, animate = true) {
  if (!shots.length) return
  currentShot = (index + shots.length) % shots.length
  const item = shots[currentShot]
  const src = `assets/${item.shot}.png`

  if (shotTitle) shotTitle.textContent = item.shot.replace(/-/g, ' ')
  if (shotLabel) shotLabel.textContent = item.label
  if (shotCount) shotCount.textContent = `${pad(currentShot + 1)} / ${pad(shots.length)}`
  if (shotCaption) shotCaption.textContent = item.caption
  if (shotImage) shotImage.alt = `Norix Launcher ${item.label} screen`

  if (!shotImage) return
  if (!animate || reduceMotion) {
    shotImage.src = src
    return
  }

  const preload = new Image()
  preload.onload = () => {
    shotFrame?.classList.add('swapping')
    shotImage.src = src
    shotImage.onload = () => {
      shotFrame?.classList.remove('swapping')
      shotImage.onload = null
    }
  }
  preload.onerror = () => {
    shotImage.src = src
    shotFrame?.classList.remove('swapping')
  }
  preload.src = src
}

$('#shotPrev')?.addEventListener('click', () => showShot(currentShot - 1))
$('#shotNext')?.addEventListener('click', () => showShot(currentShot + 1))
showShot(0, false)

/* swipe on the showcase image */
if (shotImage && !reduceMotion) {
  let startX = 0
  let startY = 0
  shotImage.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX
    startY = e.touches[0].clientY
  }, { passive: true })
  shotImage.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX
    const dy = e.changedTouches[0].clientY - startY
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) {
      showShot(currentShot + (dx < 0 ? 1 : -1))
    }
  }, { passive: true })
}

/* -------------------------------------------------------- lightbox --- */
const lightbox = $('#lightbox')
const lbImage = $('#lbImage')
const lbCaption = $('#lbCaption')
let lbIndex = 0

function openLightbox (index) {
  if (!lightbox || !lbImage) return
  lbIndex = (index + shots.length) % shots.length
  const item = shots[lbIndex]
  lbImage.src = `assets/${item.shot}.png`
  lbImage.alt = `Norix Launcher ${item.label} screen`
  if (lbCaption) lbCaption.textContent = item.caption
  lightbox.hidden = false
  document.body.style.overflow = 'hidden'
  $('#lbClose')?.focus()
}

function closeLightbox () {
  if (!lightbox) return
  lightbox.hidden = true
  document.body.style.overflow = ''
}

function stepLightbox (dir) {
  if (!lightbox || lightbox.hidden) return
  openLightbox(lbIndex + dir)
}

shotButton?.addEventListener('click', () => openLightbox(currentShot))
$('#lbClose')?.addEventListener('click', closeLightbox)
$('#lbPrev')?.addEventListener('click', () => stepLightbox(-1))
$('#lbNext')?.addEventListener('click', () => stepLightbox(1))
lightbox?.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox()
})
document.addEventListener('keydown', e => {
  if (!lightbox || lightbox.hidden) return
  if (e.key === 'Escape') closeLightbox()
  if (e.key === 'ArrowLeft') stepLightbox(-1)
  if (e.key === 'ArrowRight') stepLightbox(1)
})

/* lightbox swipe */
if (lightbox && lbImage) {
  let startX = 0
  let startY = 0
  lbImage.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX
    startY = e.touches[0].clientY
  }, { passive: true })
  lbImage.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX
    const dy = e.changedTouches[0].clientY - startY
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx < 0 ? 1 : -1)
  }, { passive: true })
}

/* ------------------------------------------------------------- faq --- */
$$('.faq-item').forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return
    $$('.faq-item').forEach(other => {
      if (other !== item) other.open = false
    })
  })
})

/* ---------------------------------------------------------- toast --- */
const toastEl = $('#toast')
let toastTimer = null
function toast (message) {
  if (!toastEl) return
  toastEl.textContent = message
  toastEl.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600)
}

/* ------------------------------------------------------ download --- */
const downloadReady = /^(https?:\/\/|\/|\.\/|assets\/)/i.test(DOWNLOAD_URL)

$$('[data-download]').forEach(link => {
  if (downloadReady) {
    link.setAttribute('href', DOWNLOAD_URL)
    link.removeAttribute('target')
    link.removeAttribute('rel')
    const isFile = /\.(exe|msi|zip|dmg|appimage)(\?.*)?$/i.test(DOWNLOAD_URL)
    if (isFile && /^https?:/i.test(DOWNLOAD_URL)) {
      link.setAttribute('target', '_blank')
      link.setAttribute('rel', 'noopener')
    }
  }
  link.addEventListener('click', e => {
    if (downloadReady) return
    e.preventDefault()
    toast('Download link coming soon — add it in script.js')
  })
})

/* ------------------------------------------------------------ year --- */
const yearEl = $('#year')
if (yearEl) yearEl.textContent = String(new Date().getFullYear())

