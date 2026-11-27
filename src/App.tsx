import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowsClockwise,
  ChartBar,
  CurrencyGbp,
  Disc,
  GlobeHemisphereWest,
  Headphones,
  Megaphone,
  MusicNote,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  SpeakerHigh,
  Users,
  VinylRecord,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  CAMPAIGNS,
  FOLLOWERS,
  GENRES,
  GEOGRAPHY,
  GRADIENTS,
  MERCH,
  MONTHLY,
  RELEASES,
  TRACKS,
  type Campaign,
  type CampaignStatus,
  type Release,
} from './data/music'

const LANG_KEY = 'music-promo-lang'
const CAMPAIGNS_KEY = 'music-promo-campaigns'
const RELEASES_KEY = 'music-promo-releases'

function loadCampaignOverrides(): Record<string, CampaignStatus> {
  try {
    const raw = localStorage.getItem(CAMPAIGNS_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Record<string, CampaignStatus> = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v === 'active' || v === 'paused' || v === 'ended') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

function loadAddedReleases(): Release[] {
  try {
    const raw = localStorage.getItem(RELEASES_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (r): r is Release =>
        !!r && typeof r === 'object' &&
        typeof (r as Release).id === 'string' &&
        typeof (r as Release).title === 'string' &&
        typeof (r as Release).artist === 'string' &&
        typeof (r as Release).date === 'string' &&
        typeof (r as Release).genre === 'string' &&
        typeof (r as Release).streams === 'number' &&
        typeof (r as Release).revenuePence === 'number',
    )
  } catch {
    return []
  }
}

const STATUS_STYLE: Record<CampaignStatus, string> = {
  active: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30',
  paused: 'bg-amber-400/15 text-amber-300 ring-amber-400/30',
  ended: 'bg-zinc-500/20 text-zinc-300 ring-zinc-500/40',
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [campaignOverrides, setCampaignOverrides] = useState<Record<string, CampaignStatus>>(loadCampaignOverrides)
  const [addedReleases, setAddedReleases] = useState<Release[]>(loadAddedReleases)
  const [selectedId, setSelectedId] = useState<string>(RELEASES[0].id)
  const [activeNav, setActiveNav] = useState('dashboard')

  const [newTitle, setNewTitle] = useState('')
  const [newArtist, setNewArtist] = useState('')
  const [newDate, setNewDate] = useState('2026-11-27')
  const [newGenre, setNewGenre] = useState(GENRES[0])

  // Visual demo player (no audio files)
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [volume, setVolume] = useState(70)
  const progressRef = useRef(0)
  progressRef.current = progress

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(campaignOverrides))
    } catch {
      // storage unavailable
    }
  }, [campaignOverrides])

  useEffect(() => {
    try {
      localStorage.setItem(RELEASES_KEY, JSON.stringify(addedReleases))
    } catch {
      // storage unavailable
    }
  }, [addedReleases])

  const releases = useMemo(() => [...RELEASES, ...addedReleases], [addedReleases])
  const campaigns: Campaign[] = useMemo(
    () => CAMPAIGNS.map((c) => (campaignOverrides[c.id] ? { ...c, status: campaignOverrides[c.id] } : c)),
    [campaignOverrides],
  )
  const selected = releases.find((r) => r.id === selectedId) ?? releases[0]

  const fmtMoney = (pence: number) =>
    new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(pence / 100)

  const fmtNum = (n: number) => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-GB').format(n)

  // ---- Live-computed figures (nothing headline is hard-coded) ----
  const streamsRevenue = useMemo(() => releases.reduce((s, r) => s + r.revenuePence, 0), [releases])
  const merchRevenue = useMemo(() => MERCH.reduce((s, m) => s + m.revenuePence, 0), [])
  const revenuePence = streamsRevenue + merchRevenue
  const totalStreams = useMemo(() => releases.reduce((s, r) => s + r.streams, 0), [releases])
  const activeCampaigns = campaigns.filter((c) => c.status === 'active').length
  const totalBudget = campaigns.reduce((s, c) => s + c.budgetPence, 0)
  const totalSpend = campaigns.reduce((s, c) => s + c.spendPence, 0)
  const chartMax = Math.max(...MONTHLY.map((m) => m.totalPence), 1)
  const geoTotal = GEOGRAPHY.reduce((s, g) => s + g.share, 0)

  // Player timer
  const currentTrack = TRACKS.find((tr) => tr.id === currentTrackId) ?? null
  const currentIndex = currentTrack ? TRACKS.findIndex((tr) => tr.id === currentTrack.id) : -1

  const playTrack = (id: string) => {
    setCurrentTrackId(id)
    setProgress(0)
    setPlaying(true)
  }
  const nextTrack = () => {
    if (TRACKS.length === 0) return
    const next = TRACKS[(currentIndex + 1) % TRACKS.length]
    setCurrentTrackId(next.id)
    setProgress(0)
    setPlaying(true)
  }
  const prevTrack = () => {
    if (TRACKS.length === 0) return
    const prev = TRACKS[(currentIndex - 1 + TRACKS.length) % TRACKS.length]
    setCurrentTrackId(prev.id)
    setProgress(0)
    setPlaying(true)
  }

  useEffect(() => {
    if (!playing || !currentTrack) return
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p + 1 >= currentTrack.durationSec) {
          window.clearInterval(id)
          return currentTrack.durationSec
        }
        return p + 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [playing, currentTrack])

  // Auto-advance when a track finishes
  useEffect(() => {
    if (currentTrack && progress >= currentTrack.durationSec) nextTrack()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, currentTrack])

  const toggleCampaign = (id: string) => {
    setCampaignOverrides((prev) => {
      const cur = prev[id] ?? CAMPAIGNS.find((c) => c.id === id)?.status ?? 'active'
      if (cur === 'ended') return prev
      return { ...prev, [id]: cur === 'active' ? 'paused' : 'active' }
    })
  }

  const addRelease = () => {
    const title = newTitle.trim()
    const artist = newArtist.trim()
    if (!title || !artist || !newDate) return
    const id = `REL-${String(RELEASES.length + addedReleases.length + 1).padStart(2, '0')}`
    const initials = title.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || 'NR'
    const release: Release = {
      id,
      title,
      artist,
      date: newDate,
      genre: newGenre,
      streams: 0,
      revenuePence: 0,
      gradient: GRADIENTS[(RELEASES.length + addedReleases.length) % GRADIENTS.length],
      initials,
    }
    setAddedReleases((prev) => [...prev, release])
    setSelectedId(id)
    setNewTitle('')
    setNewArtist('')
  }

  const resetDemo = () => {
    setCampaignOverrides({})
    setAddedReleases([])
    setSelectedId(RELEASES[0].id)
    setCurrentTrackId(null)
    setPlaying(false)
    setProgress(0)
    try {
      localStorage.removeItem(CAMPAIGNS_KEY)
      localStorage.removeItem(RELEASES_KEY)
    } catch {
      // storage unavailable
    }
  }

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: Disc, href: '#top' },
    { id: 'releases', label: t('nav.releases'), icon: VinylRecord, href: '#releases' },
    { id: 'tracks', label: t('nav.tracks'), icon: MusicNote, href: '#tracks' },
    { id: 'campaigns', label: t('nav.campaigns'), icon: Megaphone, href: '#campaigns' },
  ]

  return (
    <div id="top" className="min-h-screen bg-zinc-950 pb-28 text-zinc-100">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Sidebar */}
        <aside className="sticky top-6 hidden h-fit w-60 shrink-0 flex-col gap-1 rounded-2xl bg-zinc-900 p-4 ring-1 ring-zinc-800 md:flex">
          <div className="mb-4 flex items-center gap-3 px-2 pt-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500">
              <Disc size={22} weight="bold" />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-tight">{t('app.name')}</p>
              <p className="text-xs text-fuchsia-300">{t('app.store')}</p>
            </div>
          </div>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setActiveNav(item.id)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                activeNav === item.id ? 'bg-violet-600 text-white' : 'text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </a>
          ))}
          <div className="mt-6 rounded-xl bg-zinc-800 p-4 ring-1 ring-zinc-700">
            <p className="text-xs font-semibold uppercase tracking-wide text-fuchsia-300">{t('stats.revenue')}</p>
            <p className="mt-1 text-2xl font-extrabold">{fmtMoney(revenuePence)}</p>
            <p className="mt-1 text-xs text-zinc-400">{t('stats.revenueSub')}</p>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-fuchsia-300">
                {t('header.greeting')}, {t('app.store')}
              </p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{t('header.title')}</h1>
              <p className="mt-1 text-sm text-zinc-400">{t('header.subtitle')}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-sm font-bold ring-1 ring-zinc-700 hover:bg-zinc-800"
              >
                <GlobeHemisphereWest size={18} />
                {lang === 'en' ? 'العربية' : 'English'}
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-sm font-bold ring-1 ring-zinc-700 hover:bg-zinc-800"
              >
                <ArrowsClockwise size={18} />
                {t('actions.reset')}
              </button>
            </div>
          </header>

          {/* Stats */}
          <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-5 shadow-sm">
              <div className="flex items-center gap-2 text-violet-100">
                <CurrencyGbp size={18} />
                <p className="text-sm font-semibold">{t('stats.revenue')}</p>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{fmtMoney(revenuePence)}</p>
              <p className="mt-1 text-xs text-violet-100">{t('stats.revenueSub')}</p>
            </div>
            <div className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
              <div className="flex items-center gap-2 text-zinc-400">
                <Headphones size={18} />
                <p className="text-sm font-semibold">{t('stats.streams')}</p>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{fmtNum(totalStreams)}</p>
              <p className="mt-1 text-xs text-zinc-400">{t('stats.streamsSub')}</p>
            </div>
            <div className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
              <div className="flex items-center gap-2 text-zinc-400">
                <Users size={18} />
                <p className="text-sm font-semibold">{t('stats.followers')}</p>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{fmtNum(FOLLOWERS)}</p>
              <p className="mt-1 text-xs text-zinc-400">{t('stats.followersSub')}</p>
            </div>
            <div className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800">
              <div className="flex items-center gap-2 text-zinc-400">
                <Megaphone size={18} />
                <p className="text-sm font-semibold">{t('stats.activeCampaigns')}</p>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{activeCampaigns}</p>
              <p className="mt-1 text-xs text-zinc-400">{t('stats.activeCampaignsSub')}</p>
            </div>
          </section>

          {/* Chart + Geography */}
          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <section className="rounded-2xl bg-zinc-900 p-6 ring-1 ring-zinc-800 lg:col-span-3">
              <div className="flex items-center gap-2">
                <ChartBar size={20} className="text-fuchsia-400" />
                <h2 className="text-lg font-extrabold">{t('chart.title')}</h2>
              </div>
              <p className="mt-1 text-sm text-zinc-400">{t('chart.subtitle')}</p>
              <svg viewBox="0 0 560 220" className="mt-6 w-full" role="img" aria-label={t('chart.title')}>
                {[0.25, 0.5, 0.75, 1].map((f) => (
                  <line key={f} x1="0" x2="560" y1={190 - f * 160} y2={190 - f * 160} stroke="#27272a" strokeWidth="1" />
                ))}
                {MONTHLY.map((m, i) => {
                  const h = (m.totalPence / chartMax) * 160
                  const x = 20 + i * 90
                  return (
                    <g key={m.month}>
                      <rect x={x} y={190 - h} width="56" height={h} rx="8" fill="url(#barGrad)" />
                      <text x={x + 28} y={180 - h} textAnchor="middle" fontSize="12" fontWeight="700" fill="#e4d4f5">
                        {fmtMoney(m.totalPence)}
                      </text>
                      <text x={x + 28} y={210} textAnchor="middle" fontSize="13" fill="#a1a1aa">
                        {m.month}
                      </text>
                    </g>
                  )
                })}
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#d946ef" />
                  </linearGradient>
                </defs>
              </svg>
            </section>

            <section className="rounded-2xl bg-zinc-900 p-6 ring-1 ring-zinc-800 lg:col-span-2">
              <div className="flex items-center gap-2">
                <GlobeHemisphereWest size={20} className="text-fuchsia-400" />
                <h2 className="text-lg font-extrabold">{t('geo.title')}</h2>
              </div>
              <p className="mt-1 text-sm text-zinc-400">{t('geo.subtitle')}</p>
              <ul className="mt-5 space-y-4">
                {GEOGRAPHY.map((g) => (
                  <li key={g.code}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-bold">
                        <span className="me-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/20 text-xs font-extrabold text-fuchsia-300">
                          {g.code}
                        </span>
                        {g.country}
                      </p>
                      <p className="text-sm font-extrabold">{g.share}%</p>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-800">
                      <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${g.share}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      {g.share}% {t('geo.listeners')}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-zinc-500">
                {t('geo.title')}: {geoTotal}%
              </p>
            </section>
          </div>

          {/* Releases */}
          <section id="releases" className="mt-6 scroll-mt-6 rounded-2xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
            <div className="flex items-center gap-2">
              <VinylRecord size={20} className="text-fuchsia-400" />
              <h2 className="text-lg font-extrabold">{t('releases.title')}</h2>
              <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-bold text-fuchsia-300">
                {releases.length} {t('releases.releasesCount')}
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-400">{t('releases.subtitle')}</p>

            <div className="mt-5 grid gap-6 lg:grid-cols-5">
              <ul className="space-y-3 lg:col-span-3">
                {releases.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(r.id)}
                      className={`flex w-full items-center gap-3 rounded-xl p-3 text-start ring-1 transition-colors ${
                        selected?.id === r.id ? 'bg-violet-600/20 ring-violet-500' : 'bg-zinc-800/60 ring-zinc-700 hover:bg-zinc-800'
                      }`}
                    >
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-sm font-extrabold text-white ${r.gradient}`}>
                        {r.initials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{r.title}</span>
                        <span className="block text-xs text-zinc-400">
                          {r.artist} · {r.genre} · {r.date}
                        </span>
                      </span>
                      <span className="shrink-0 text-end">
                        <span className="block text-sm font-extrabold">{fmtMoney(r.revenuePence)}</span>
                        <span className="block text-xs text-zinc-400">
                          {fmtNum(r.streams)} {t('releases.streams')}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {/* Selected release detail */}
              <div className="rounded-xl bg-zinc-800/60 p-5 ring-1 ring-zinc-700 lg:col-span-2">
                {selected ? (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wide text-fuchsia-300">{t('releases.detailTitle')}</p>
                    <div className={`mt-3 flex h-24 items-center justify-center rounded-xl bg-gradient-to-br text-3xl font-extrabold text-white ${selected.gradient}`}>
                      {selected.initials}
                    </div>
                    <h3 className="mt-3 text-xl font-extrabold">{selected.title}</h3>
                    <p className="text-sm text-zinc-400">{selected.artist}</p>
                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-zinc-400">{t('releases.genre')}</dt>
                        <dd className="font-bold">{selected.genre}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-zinc-400">{t('releases.date')}</dt>
                        <dd className="font-bold">{selected.date}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-zinc-400">{t('releases.detailStreams')}</dt>
                        <dd className="font-bold">{fmtNum(selected.streams)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-zinc-400">{t('releases.revenue')}</dt>
                        <dd className="font-extrabold text-fuchsia-300">{fmtMoney(selected.revenuePence)}</dd>
                      </div>
                    </dl>
                  </>
                ) : (
                  <p className="text-sm text-zinc-400">{t('releases.selectHint')}</p>
                )}
                <div className="mt-4 rounded-lg bg-zinc-900 p-3 text-xs text-zinc-400 ring-1 ring-zinc-700">
                  <p>
                    {t('releases.streamsRevenue')}: {fmtMoney(streamsRevenue)}
                  </p>
                  <p className="mt-1">
                    {t('releases.merchNote')}: {fmtMoney(merchRevenue)}
                  </p>
                  <p className="mt-1 font-bold text-zinc-200">
                    {t('stats.revenue')}: {fmtMoney(revenuePence)}
                  </p>
                </div>
              </div>
            </div>

            {/* Add release */}
            <div className="mt-6 rounded-xl bg-zinc-800/60 p-4 ring-1 ring-zinc-700">
              <h3 className="text-sm font-extrabold">{t('add.title')}</h3>
              <p className="mt-0.5 text-xs text-zinc-400">{t('add.subtitle')}</p>
              <div className="mt-3 flex flex-wrap items-end gap-3">
                <label className="min-w-44 flex-1">
                  <span className="mb-1 block text-xs font-bold text-zinc-400">{t('add.titleLabel')}</span>
                  <input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={t('add.titlePlaceholder')}
                    className="w-full rounded-lg bg-zinc-900 px-3 py-2 text-sm ring-1 ring-zinc-700 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                  />
                </label>
                <label className="min-w-40 flex-1">
                  <span className="mb-1 block text-xs font-bold text-zinc-400">{t('add.artistLabel')}</span>
                  <input
                    value={newArtist}
                    onChange={(e) => setNewArtist(e.target.value)}
                    placeholder={t('add.artistPlaceholder')}
                    className="w-full rounded-lg bg-zinc-900 px-3 py-2 text-sm ring-1 ring-zinc-700 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                  />
                </label>
                <label>
                  <span className="mb-1 block text-xs font-bold text-zinc-400">{t('add.dateLabel')}</span>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="rounded-lg bg-zinc-900 px-3 py-2 text-sm ring-1 ring-zinc-700 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                  />
                </label>
                <label>
                  <span className="mb-1 block text-xs font-bold text-zinc-400">{t('add.genreLabel')}</span>
                  <select
                    value={newGenre}
                    onChange={(e) => setNewGenre(e.target.value)}
                    className="rounded-lg bg-zinc-900 px-3 py-2 text-sm ring-1 ring-zinc-700 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={addRelease}
                  disabled={!newTitle.trim() || !newArtist.trim()}
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-bold text-white hover:opacity-90 disabled:opacity-40"
                >
                  <Plus size={16} weight="bold" />
                  {t('add.button')}
                </button>
              </div>
            </div>
          </section>

          {/* Top tracks */}
          <section id="tracks" className="mt-6 scroll-mt-6 rounded-2xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
            <div className="flex items-center gap-2">
              <MusicNote size={20} className="text-fuchsia-400" />
              <h2 className="text-lg font-extrabold">{t('tracks.title')}</h2>
            </div>
            <p className="mt-1 text-sm text-zinc-400">{t('tracks.subtitle')}</p>
            <ol className="mt-5 space-y-2">
              {[...TRACKS].sort((a, b) => b.streams - a.streams).map((tr, i) => {
                const isCurrent = currentTrackId === tr.id
                return (
                  <li key={tr.id} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ${isCurrent ? 'bg-violet-600/20 ring-violet-500' : 'bg-zinc-800/60 ring-zinc-700'}`}>
                    <span className="w-6 text-center text-sm font-extrabold text-zinc-400">{i + 1}</span>
                    <button
                      type="button"
                      onClick={() => (isCurrent && playing ? setPlaying(false) : playTrack(tr.id))}
                      aria-label={`${t('tracks.play')} ${tr.title}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white hover:opacity-90"
                    >
                      {isCurrent && playing ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {tr.title}
                        {isCurrent && <span className="ms-2 text-xs font-bold text-fuchsia-300">{t('tracks.playing')}</span>}
                      </p>
                      <p className="text-xs text-zinc-400">{tr.artist}</p>
                    </div>
                    <span className="hidden text-xs text-zinc-400 sm:block">
                      {fmtNum(tr.streams)} {t('tracks.streams')}
                    </span>
                    <span className="text-sm font-bold tabular-nums">{fmtTime(tr.durationSec)}</span>
                  </li>
                )
              })}
            </ol>
          </section>

          {/* Campaigns */}
          <section id="campaigns" className="mt-6 scroll-mt-6 rounded-2xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              <Megaphone size={20} className="text-fuchsia-400" />
              <h2 className="text-lg font-extrabold">{t('campaigns.title')}</h2>
              <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-bold text-fuchsia-300">
                {activeCampaigns} {t('campaigns.activeCampaigns')}
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-400">{t('campaigns.subtitle')}</p>
            <p className="mt-2 text-sm text-zinc-300">
              {t('campaigns.spend')}: {fmtMoney(totalSpend)} {t('campaigns.spentOf')} {fmtMoney(totalBudget)} {t('campaigns.budget').toLowerCase()}
            </p>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {campaigns.map((c) => {
                const pct = c.budgetPence > 0 ? Math.min(100, Math.round((c.spendPence / c.budgetPence) * 100)) : 0
                return (
                  <li key={c.id} className="rounded-xl bg-zinc-800/60 p-4 ring-1 ring-zinc-700">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold">{c.name}</p>
                        <p className="text-xs text-zinc-400">{c.channel}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${STATUS_STYLE[c.status]}`}>
                        {t(`campaigns.${c.status}`)}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-700">
                      <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-sm">
                      <p className="text-zinc-300">
                        {fmtMoney(c.spendPence)} / {fmtMoney(c.budgetPence)} · {pct}%
                      </p>
                      {c.status !== 'ended' && (
                        <button
                          type="button"
                          onClick={() => toggleCampaign(c.id)}
                          className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-bold ring-1 ring-zinc-600 hover:bg-zinc-700"
                        >
                          {c.status === 'active' ? <Pause size={14} /> : <Play size={14} />}
                          {c.status === 'active' ? t('campaigns.pause') : t('campaigns.resume')}
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <footer className="mt-8 border-t border-zinc-800 pt-4 pb-2 text-center text-xs text-zinc-500">
            <p>{t('footer.demo')}</p>
            <p className="mt-1">{t('footer.playerNote')}</p>
            <p className="mt-1">{t('footer.madeWith')}</p>
          </footer>
        </main>
      </div>

      {/* Bottom demo player bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-800 bg-zinc-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={prevTrack}
            disabled={!currentTrack}
            aria-label={t('player.previous')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 ring-1 ring-zinc-700 hover:bg-zinc-700 disabled:opacity-40"
          >
            <SkipBack size={16} weight="fill" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!currentTrack) playTrack(TRACKS[0].id)
              else setPlaying((p) => !p)
            }}
            aria-label={playing ? t('player.pause') : t('player.play')}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white hover:opacity-90"
          >
            {playing ? <Pause size={20} weight="fill" /> : <Play size={20} weight="fill" />}
          </button>
          <button
            type="button"
            onClick={nextTrack}
            disabled={!currentTrack}
            aria-label={t('player.next')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 ring-1 ring-zinc-700 hover:bg-zinc-700 disabled:opacity-40"
          >
            <SkipForward size={16} weight="fill" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">
              {currentTrack ? `${currentTrack.title} — ${currentTrack.artist}` : t('tracks.title')}
            </p>
            <p className="text-xs text-zinc-400">{t('player.demoNote')}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-xs tabular-nums text-zinc-400">{fmtTime(progress)}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                  style={{ width: currentTrack ? `${(progress / currentTrack.durationSec) * 100}%` : '0%' }}
                />
              </div>
              <span className="text-xs tabular-nums text-zinc-400">{currentTrack ? fmtTime(currentTrack.durationSec) : '0:00'}</span>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-zinc-400">
            <SpeakerHigh size={18} />
            <span className="sr-only">{t('player.volume')}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label={t('player.volume')}
              className="w-24 accent-fuchsia-500"
            />
            <span className="w-9 text-end tabular-nums">{volume}%</span>
          </label>
        </div>
      </div>
    </div>
  )
}
