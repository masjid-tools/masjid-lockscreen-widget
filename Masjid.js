// Masjid Al-Iman (BCMA Victoria) — next prayer, lock screen widget for Scriptable
// Times come from the masjid's own Mawaqit page. If anything looks wrong, it shows a warning instead of a time.
// Prayer times: MAWAQIT (https://mawaqit.net), used with permission. Unofficial and free; not for sale.
const URL = "https://mawaqit.net/en/m/victoria-bcma-masjid"   // your masjid's MAWAQIT page (keep the /m/)
const LON = -123.3586                     // your masjid's longitude (used for the sun check)
const NAMES = ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"]
const PRAYERS = [0, 2, 3, 4, 5]           // skip sunrise
const MAX_CACHE_HOURS = 48
const GRACE_MIN = 3                       // keep showing a prayer for 3 min after it starts

const fm = FileManager.local()
const cachePath = fm.joinPath(fm.documentsDirectory(), "masjid-iman.json")

function extractConf(html) {
  const i = html.indexOf("confData")
  if (i < 0) return null
  const start = html.indexOf("{", i)
  if (start < 0) return null
  let depth = 0, inStr = false, esc = false
  for (let j = start; j < html.length; j++) {
    const c = html[j]
    if (inStr) {
      if (esc) esc = false
      else if (c === "\\") esc = true
      else if (c === '"') inStr = false
    } else if (c === '"') inStr = true
    else if (c === "{") depth++
    else if (c === "}") {
      depth--
      if (depth === 0) return JSON.parse(html.slice(start, j + 1))
    }
  }
  return null
}

async function fetchCalendar() {
  try {
    const req = new Request(URL)
    req.headers = { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" }
    req.timeoutInterval = 20
    const conf = extractConf(await req.loadString())
    if (!conf || !Array.isArray(conf.calendar) || conf.calendar.length !== 12) return null
    const data = { fetched: Date.now(), calendar: conf.calendar }
    fm.writeString(cachePath, JSON.stringify(data))
    return data
  } catch (e) { return null }
}

function loadCache() {
  if (!fm.fileExists(cachePath)) return null
  try {
    const d = JSON.parse(fm.readString(cachePath))
    if (Date.now() - d.fetched > MAX_CACHE_HOURS * 3600e3) return null
    return d
  } catch (e) { return null }
}

// True solar noon for this date, in the phone's local clock time
function solarNoon(date) {
  const start = new Date(date.getFullYear(), 0, 0)
  const N = Math.floor((date - start) / 864e5)
  const B = 2 * Math.PI * (N - 81) / 365
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B)
  const d = new Date(date); d.setHours(0, 0, 0, 0)
  return new Date(d.getTime() + (720 - 4 * LON - eot - d.getTimezoneOffset()) * 60e3)
}

// The day's 6 times as Dates, or null if anything looks wrong
function dayTimes(cal, date) {
  const t = cal[date.getMonth()]?.[String(date.getDate())]
  if (!Array.isArray(t) || t.length < 6) return null
  const out = []
  for (let k = 0; k < 6; k++) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(t[k])
    if (!m) return null
    const d = new Date(date)
    d.setHours(+m[1], +m[2], 0, 0)
    if (k > 0 && d <= out[k - 1]) return null      // must be in order
    out.push(d)
  }
  // Sun check: Dhuhr must sit near true noon. Mawaqit stores some months in
  // standard time, so allow exactly a 1-hour shift; anything else = refuse.
  const diff = (solarNoon(date) - out[2]) / 60e3
  let shift
  if (Math.abs(diff) <= 15) shift = 0
  else if (Math.abs(diff - 60) <= 15) shift = 60
  else return null
  return out.map(d => new Date(d.getTime() + shift * 60e3))
}

function fmt(d) {
  const h = d.getHours() % 12 || 12
  return `${h}:${String(d.getMinutes()).padStart(2, "0")}`
}

const data = (await fetchCalendar()) || loadCache()
const now = new Date()
let text = "⚠️ لا توجد مواقيت — راجع المسجد"
let refresh = new Date(now.getTime() + 30 * 60e3)

if (data) {
  const today = dayTimes(data.calendar, now)
  const tmr = new Date(now); tmr.setDate(now.getDate() + 1)
  const tomorrow = dayTimes(data.calendar, tmr)
  if (today) {
    const k = PRAYERS.find(p => today[p].getTime() + GRACE_MIN * 60e3 > now)
    if (k !== undefined) {
      text = `${NAMES[k]} ${fmt(today[k])}`
      refresh = new Date(today[k].getTime() + GRACE_MIN * 60e3)
    } else if (tomorrow) {
      text = `${NAMES[0]} ${fmt(tomorrow[0])}`
      refresh = new Date(tomorrow[0].getTime() + GRACE_MIN * 60e3)
    }
  }
}

const w = new ListWidget()
w.addText(text)
w.refreshAfterDate = refresh

if (config.runsInWidget) {
  Script.setWidget(w)
} else {
  const a = new Alert()
  a.title = "Masjid Al-Iman"
  a.message = text
  a.addAction("OK")
  await a.present()
}
Script.complete()
