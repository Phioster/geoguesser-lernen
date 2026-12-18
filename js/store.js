// Alle Spielerdaten im localStorage (oder einem injizierten Speicher).
const KEY = "geolernen.v1";
const VERSION = 1;
const empty = () => ({ version: VERSION, guesses: [], lehrbuch: [], hintReports: [], read: [] });

function valid(d) {
  return d && d.version === VERSION && Array.isArray(d.guesses) && Array.isArray(d.lehrbuch) && Array.isArray(d.hintReports);
}

export function createStore(storage = globalThis.localStorage) {
  let data;
  try {
    data = JSON.parse(storage.getItem(KEY));
  } catch {
    data = null;
  }
  if (!valid(data)) data = empty();
  if (!Array.isArray(data.read)) data.read = [];
  const save = () => storage.setItem(KEY, JSON.stringify(data));

  function statsFrom(list) {
    const played = list.length;
    const missedList = list.filter((g) => g.guessCountry !== g.country);
    const conf = {};
    for (const g of missedList) if (g.guessCountry) conf[g.guessCountry] = (conf[g.guessCountry] || 0) + 1;
    return {
      played,
      missed: missedList.length,
      avgScore: played ? Math.round(list.reduce((s, g) => s + g.score, 0) / played) : 0,
      confusions: Object.entries(conf)
        .map(([code, count]) => ({ code, count }))
        .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code)),
    };
  }

  return {
    recordGuess(g) {
      data.guesses.push(g);
      save();
    },
    countryStats(code) {
      return statsFrom(data.guesses.filter((g) => g.country === code));
    },
    allCountryStats() {
      const by = {};
      for (const g of data.guesses) (by[g.country] ||= []).push(g);
      return Object.fromEntries(Object.entries(by).map(([c, l]) => [c, statsFrom(l)]));
    },
    topGuesses(n = 10) {
      return [...data.guesses]
        .sort((a, b) => a.distanceKm - b.distanceKm || a.at.localeCompare(b.at))
        .slice(0, n);
    },
    addLehrbuch(e) {
      data.lehrbuch = data.lehrbuch.filter((x) => !(x.pano === e.pano && x.category === e.category));
      data.lehrbuch.push(e);
      save();
    },
    removeLehrbuch(pano, category) {
      data.lehrbuch = data.lehrbuch.filter((x) => !(x.pano === pano && x.category === category));
      save();
    },
    lehrbuch() {
      return [...data.lehrbuch];
    },
    toggleHintReport(country, hintId) {
      const i = data.hintReports.findIndex((r) => r.country === country && r.hintId === hintId);
      if (i >= 0) data.hintReports.splice(i, 1);
      else data.hintReports.push({ country, hintId, at: new Date().toISOString() });
      save();
      return i < 0;
    },
    isHintReported(country, hintId) {
      return data.hintReports.some((r) => r.country === country && r.hintId === hintId);
    },
    hintReports() {
      return [...data.hintReports];
    },
    setChapterRead(id, read) {
      data.read = data.read.filter((x) => x !== id);
      if (read) data.read.push(id);
      save();
    },
    isChapterRead(id) {
      return data.read.includes(id);
    },
    exportJson() {
      return JSON.stringify(data, null, 1);
    },
    importJson(text) {
      let d;
      try {
        d = JSON.parse(text);
      } catch {
        return { ok: false, error: "Die Datei ist keine gültige Sicherung." };
      }
      if (!valid(d)) return { ok: false, error: "Die Datei passt nicht zu dieser Version der Seite." };
      data = d;
      if (!Array.isArray(data.read)) data.read = [];
      save();
      return { ok: true };
    },
  };
}
