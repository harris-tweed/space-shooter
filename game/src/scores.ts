const LS_KEY = 'spaceShooterScores';

export function getTopScores(): number[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
}

export function saveScore(score: number): number[] {
  const scores = getTopScores();
  scores.push(score);
  scores.sort((a, b) => b - a);
  scores.splice(5);
  localStorage.setItem(LS_KEY, JSON.stringify(scores));
  return scores;
}
