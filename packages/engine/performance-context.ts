// Bounded contextual modifier; attributes and base rating still dominate.
export function performanceContext(game: string, p: {
    morale: number
}, fatigue: number, style: string, phase: number) {
    const mood = Math.max(-2.5, Math.min(2.5, (p.morale - 50) / 20));
    const tired = Math.max(0, Math.min(100, fatigue));
    const late = Math.max(0, Math.min(1, phase));
    const intensity = /aggress|rush|tempo|press/i.test(style) ? 1.35 : 1;
    const resistance = game === '27' || game === '29' || game === '30' ? 1.2 : 1;
    return mood - tired / 100 * late * 3 * intensity * resistance;
}
