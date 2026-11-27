export type CampaignStatus = 'active' | 'paused' | 'ended'

export interface Release {
  id: string
  title: string
  artist: string
  date: string // ISO date
  genre: string
  streams: number
  revenuePence: number // integer pence — streaming revenue
  gradient: string // Tailwind gradient classes for the cover tile
  initials: string
}

export interface Track {
  id: string
  title: string
  artist: string
  releaseId: string
  streams: number
  durationSec: number
}

export interface Campaign {
  id: string
  name: string
  channel: string
  budgetPence: number
  spendPence: number
  status: CampaignStatus
}

export interface MerchItem {
  id: string
  name: string
  revenuePence: number
}

export interface MonthlyRevenue {
  month: string // short label, e.g. 'Jun'
  totalPence: number
}

export interface CountryShare {
  country: string
  code: string
  share: number // percent, sums to 100
}

// Demo releases for the fictional label "Sonara".
// Streaming revenue sums to exactly 1,904,295 pence (£19,042.95) — verified by script, see README.
export const RELEASES: Release[] = [
  { id: 'REL-01', title: 'Midnight Echoes', artist: 'Luna Vale', date: '2026-11-06', genre: 'Indie Pop', streams: 1842500, revenuePence: 486210, gradient: 'from-violet-500 to-fuchsia-500', initials: 'ME' },
  { id: 'REL-02', title: 'Golden Hour Drive', artist: 'Milo Hart', date: '2026-10-17', genre: 'Synthwave', streams: 1506200, revenuePence: 398750, gradient: 'from-amber-400 to-rose-500', initials: 'GD' },
  { id: 'REL-03', title: 'Paper Sunsets', artist: 'Iris Chen', date: '2026-09-26', genre: 'Dream Pop', streams: 1184900, revenuePence: 312480, gradient: 'from-sky-400 to-violet-500', initials: 'PS' },
  { id: 'REL-04', title: 'Low Orbit', artist: 'KAIRO', date: '2026-08-21', genre: 'Electronic', streams: 1045300, revenuePence: 275915, gradient: 'from-emerald-400 to-cyan-500', initials: 'LO' },
  { id: 'REL-05', title: 'Honey & Smoke', artist: 'The Marlows', date: '2026-07-11', genre: 'Alt Rock', streams: 912750, revenuePence: 241300, gradient: 'from-orange-400 to-amber-600', initials: 'HS' },
  { id: 'REL-06', title: 'Static Bloom', artist: 'Nova Reyes', date: '2026-06-13', genre: 'R&B', streams: 718400, revenuePence: 189640, gradient: 'from-fuchsia-500 to-purple-700', initials: 'SB' },
]

// Demo merch lines. Merch revenue sums to exactly 405,162 pence (£4,051.62).
// Streams (1,904,295) + merch (405,162) = 2,309,457 pence = £23,094.57.
export const MERCH: MerchItem[] = [
  { id: 'MCH-01', name: 'Echoes Tour T-Shirt', revenuePence: 128400 },
  { id: 'MCH-02', name: 'Midnight Echoes Vinyl LP', revenuePence: 96750 },
  { id: 'MCH-03', name: 'Sonara Hoodie', revenuePence: 84012 },
  { id: 'MCH-04', name: 'Signed Poster Set', revenuePence: 96000 },
]

// Monthly revenue, Jun–Nov 2026. Sums to exactly 2,309,457 pence —
// the same headline total, broken down by month for the chart.
export const MONTHLY: MonthlyRevenue[] = [
  { month: 'Jun', totalPence: 214380 },
  { month: 'Jul', totalPence: 298450 },
  { month: 'Aug', totalPence: 356720 },
  { month: 'Sep', totalPence: 412905 },
  { month: 'Oct', totalPence: 489312 },
  { month: 'Nov', totalPence: 537690 },
]

export const TRACKS: Track[] = [
  { id: 'TRK-01', title: 'Midnight Echoes', artist: 'Luna Vale', releaseId: 'REL-01', streams: 842300, durationSec: 214 },
  { id: 'TRK-02', title: 'Golden Hour Drive', artist: 'Milo Hart', releaseId: 'REL-02', streams: 731900, durationSec: 198 },
  { id: 'TRK-03', title: 'Neon Afterglow', artist: 'Luna Vale', releaseId: 'REL-01', streams: 654100, durationSec: 187 },
  { id: 'TRK-04', title: 'Paper Sunsets', artist: 'Iris Chen', releaseId: 'REL-03', streams: 589400, durationSec: 226 },
  { id: 'TRK-05', title: 'Low Orbit', artist: 'KAIRO', releaseId: 'REL-04', streams: 512800, durationSec: 203 },
]

export const CAMPAIGNS: Campaign[] = [
  { id: 'CMP-01', name: 'Playlist Pitching', channel: 'Spotify editorial & indie playlists', budgetPence: 450000, spendPence: 312400, status: 'active' },
  { id: 'CMP-02', name: 'Social Ads', channel: 'Instagram & TikTok', budgetPence: 380000, spendPence: 298750, status: 'active' },
  { id: 'CMP-03', name: 'Radio & Press', channel: 'College radio & music press', budgetPence: 220000, spendPence: 164200, status: 'paused' },
  { id: 'CMP-04', name: 'Influencer Seeding', channel: 'Creators & reaction channels', budgetPence: 150000, spendPence: 132600, status: 'ended' },
]

export const GEOGRAPHY: CountryShare[] = [
  { country: 'United Kingdom', code: 'UK', share: 34 },
  { country: 'United States', code: 'US', share: 27 },
  { country: 'Germany', code: 'DE', share: 12 },
  { country: 'France', code: 'FR', share: 9 },
  { country: 'Netherlands', code: 'NL', share: 7 },
  { country: 'Brazil', code: 'BR', share: 6 },
  { country: 'Rest of world', code: 'WW', share: 5 },
]

export const FOLLOWERS = 128460

export const GENRES = ['Indie Pop', 'Synthwave', 'Dream Pop', 'Electronic', 'Alt Rock', 'R&B', 'Hip Hop', 'Folk']

export const GRADIENTS = [
  'from-violet-500 to-fuchsia-500',
  'from-amber-400 to-rose-500',
  'from-sky-400 to-violet-500',
  'from-emerald-400 to-cyan-500',
  'from-orange-400 to-amber-600',
  'from-fuchsia-500 to-purple-700',
]
