export function summarize(guesses) {
  const places = guesses.length;
  if (!places) return { places: 0, countriesRight: 0, avgScore: 0 };
  return {
    places,
    countriesRight: guesses.filter((g) => g.guessCountry === g.country).length,
    avgScore: Math.round(guesses.reduce((s, g) => s + g.score, 0) / places),
  };
}
