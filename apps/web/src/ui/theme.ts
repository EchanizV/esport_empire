export type Appearance = 'empire' | 'discipline' | 'club';
export const appearanceOptions: ReadonlyArray<{
    id: Appearance;
    label: string
}> = [{ id: 'empire', label: 'Arène' }, { id: 'discipline', label: 'Discipline' }, { id: 'club', label: 'Club' }];
export function readAppearance(value: unknown): Appearance {
    return value === 'club' || value === 'discipline' ? value : 'empire';
}
export function clubAccent(hex: unknown): string {
    if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return '#31d9ff';
    // Mix toward white to ensure legible accents and dark text on filled buttons.
    const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const light = rgb.map(v => Math.round(v * .48 + 255 * .52));
    return '#' + light.map(v => v.toString(16).padStart(2, '0')).join('');
}
export function appearancePalette<T extends {
    accent: string;
    glow: string;
    panel: string
}>(base: T, mode: Appearance, primary?: string): T {
    if (mode === 'discipline') return base;
    if (mode === 'club' && primary && /^#[0-9a-f]{6}$/i.test(primary)) return { ...base, accent: clubAccent(primary), glow: `color-mix(in srgb, ${primary} 24%, #0c1120)`, panel: '#11182a' };
    return { ...base, accent: '#31d9ff', glow: '#182238', panel: '#11182a' };
}
export type LedgerRow = {
    day: number;
    amount: number
};
export function ledgerBuckets(rows: readonly LedgerRow[], day: number) {
    const end = Math.max(1, Math.floor(day));
    const start = end - 29;
    const buckets = Array.from({ length: 6 }, (_, i) => ({ from: start + i * 5, to: start + i * 5 + 4, income: 0, expense: 0 }));
    for (const row of rows) {
        if (!Number.isFinite(row.amount) || !Number.isInteger(row.day) || row.day < Math.max(1, start) || row.day > end) continue;
        const b = buckets[Math.floor((row.day - start) / 5)];
        if (row.amount >= 0) b.income += row.amount;
        else b.expense -= row.amount;
    }
    return buckets;
}
