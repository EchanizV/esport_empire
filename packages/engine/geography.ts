// Geographic UI and fictional fixed exchange rates. All accounting and API amounts remain EUR.
export const geographicRegions = [
    { id: 'EMEA', name: 'EMEA — Europe, Moyen-Orient et Afrique' },
    { id: 'AMERICAS', name: 'Amériques' },
    { id: 'APAC', name: 'Asie-Pacifique' }
] as const;
export const subregions = [
    {
        id: 'EUW',
        region: 'EMEA',
        name: 'EUW — Europe de l’Ouest',
        countries: ['FR', 'GB', 'IE', 'DE', 'BE', 'NL', 'ES', 'PT', 'IT', 'CH', 'AT']
    },
    {
        id: 'EUNE',
        region: 'EMEA',
        name: 'EUNE — Europe du Nord et de l’Est',
        countries: ['SE', 'DK', 'FI', 'NO', 'PL', 'CZ', 'SK', 'HU', 'RO', 'LT', 'EE', 'GR', 'RS', 'HR', 'SI', 'BA', 'UA']
    },
    { id: 'CIS', region: 'EMEA', name: 'CIS — Europe orientale / Asie centrale', countries: ['RU', 'KZ', 'BY'] },
    {
        id: 'MENA',
        region: 'EMEA',
        name: 'MENA — Moyen-Orient et Afrique du Nord',
        countries: ['SA', 'AE', 'MA', 'EG', 'TN', 'TR', 'IL']
    },
    { id: 'SSA', region: 'EMEA', name: 'SSA — Afrique subsaharienne', countries: ['ZA'] },
    { id: 'NA', region: 'AMERICAS', name: 'NA — Amérique du Nord', countries: ['US', 'CA'] },
    { id: 'LATAM', region: 'AMERICAS', name: 'LATAM — Amérique latine', countries: ['MX', 'AR', 'CL'] },
    { id: 'BR', region: 'AMERICAS', name: 'BR — Brésil', countries: ['BR'] },
    { id: 'KR', region: 'APAC', name: 'KR — Corée du Sud', countries: ['KR'] },
    { id: 'CN', region: 'APAC', name: 'CN — Chine et Mongolie (marché simulé)', countries: ['CN', 'MN'] },
    { id: 'JP', region: 'APAC', name: 'JP — Japon', countries: ['JP'] },
    { id: 'SEA', region: 'APAC', name: 'SEA — Asie du Sud-Est', countries: ['TW', 'VN', 'TH', 'PH', 'SG', 'ID', 'MY'] },
    { id: 'SA-ASIA', region: 'APAC', name: 'SA — Asie du Sud', countries: ['IN'] },
    { id: 'OCE', region: 'APAC', name: 'OCE — Océanie', countries: ['AU', 'NZ'] }
];
export const subregionFor = (cc: string) => subregions.find(x => x.countries.includes(cc));
export const flag = (cc: string) => /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...Array.from(cc, c => 127397 + c.charCodeAt(0))) : '';
// EUR -> local units. Intentionally fixed fictional scenario, not live forex or financial advice.
const currencyTable: Record<string, {
    rate: number;
    digits: number
}> = {
    EUR: { rate: 1, digits: 2 },
    GBP: { rate: .86, digits: 2 },
    CHF: { rate: .94, digits: 2 },
    PLN: { rate: 4.25, digits: 2 },
    SEK: { rate: 11.2, digits: 2 },
    DKK: { rate: 7.46, digits: 2 },
    CZK: { rate: 25, digits: 2 },
    RSD: { rate: 117, digits: 2 },
    TRY: { rate: 48, digits: 2 },
    SAR: { rate: 4.2, digits: 2 },
    MAD: { rate: 10.8, digits: 2 },
    RUB: { rate: 100, digits: 2 },
    KRW: { rate: 1600, digits: 0 },
    CNY: { rate: 8, digits: 2 },
    JPY: { rate: 170, digits: 0 },
    TWD: { rate: 35, digits: 2 },
    VND: { rate: 29000, digits: 0 },
    THB: { rate: 37, digits: 2 },
    PHP: { rate: 65, digits: 2 },
    SGD: { rate: 1.47, digits: 2 },
    AUD: { rate: 1.7, digits: 2 },
    USD: { rate: 1.12, digits: 2 },
    CAD: { rate: 1.55, digits: 2 },
    MXN: { rate: 21, digits: 2 },
    BRL: { rate: 6.2, digits: 2 },
    ARS: { rate: 1600, digits: 2 },
    CLP: { rate: 1050, digits: 0 },
    ZAR: { rate: 21, digits: 2 },
    INR: { rate: 98, digits: 2 },
    NOK: { rate: 11.7, digits: 2 },
    RON: { rate: 5, digits: 2 },
    HUF: { rate: 400, digits: 0 },
    EGP: { rate: 56, digits: 2 },
    IDR: { rate: 18000, digits: 0 },
    NZD: { rate: 1.85, digits: 2 },
    UAH: { rate: 46, digits: 2 },
    TND: { rate: 3.4, digits: 3 },
    KZT: { rate: 580, digits: 2 },
    ILS: { rate: 4, digits: 2 },
    BAM: { rate: 1.95583, digits: 2 },
    AED: { rate: 4.1, digits: 2 },
    MYR: { rate: 4.8, digits: 2 },
    MNT: { rate: 3900, digits: 0 },
    BYN: { rate: 3.5, digits: 2 }
};
const countryCurrency: Record<string, string> = {
    GB: 'GBP',
    CH: 'CHF',
    PL: 'PLN',
    SE: 'SEK',
    DK: 'DKK',
    CZ: 'CZK',
    RS: 'RSD',
    TR: 'TRY',
    SA: 'SAR',
    MA: 'MAD',
    RU: 'RUB',
    KR: 'KRW',
    CN: 'CNY',
    JP: 'JPY',
    TW: 'TWD',
    VN: 'VND',
    TH: 'THB',
    PH: 'PHP',
    SG: 'SGD',
    AU: 'AUD',
    US: 'USD',
    CA: 'CAD',
    MX: 'MXN',
    BR: 'BRL',
    AR: 'ARS',
    CL: 'CLP',
    ZA: 'ZAR',
    IN: 'INR',
    NO: 'NOK',
    RO: 'RON',
    HU: 'HUF',
    EG: 'EGP',
    ID: 'IDR',
    NZ: 'NZD',
    UA: 'UAH',
    TN: 'TND',
    KZ: 'KZT',
    IL: 'ILS',
    BA: 'BAM',
    AE: 'AED',
    MY: 'MYR',
    MN: 'MNT',
    BY: 'BYN'
};
export function currencyFor(cc: string) {
    const code = countryCurrency[cc] ?? 'EUR';
    return { code, ...currencyTable[code] };
}
export function toLocal(euros: number, cc: string) {
    const { rate, digits } = currencyFor(cc), scale = 10 ** digits;
    return Math.round(euros * rate * scale) / scale;
}
export function toEuros(local: number, cc: string) {
    return Math.round(local / currencyFor(cc).rate);
}
export function formatMoney(euros: number, cc = 'FR') {
    if (!Number.isFinite(euros)) return '—';
    const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(euros);
    const { code, digits } = currencyFor(cc);
    if (code === 'EUR') return eur;
    const value = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: code, currencyDisplay: 'symbol', minimumFractionDigits: 0, maximumFractionDigits: digits }).format(toLocal(euros, cc));
    return `${value} (${eur})`;
}
// Preserve persisted message text; convert EUR amounts for display only, not for storage.
export function localizeEuroText(text: string, cc: string) {
    if (currencyFor(cc).code === 'EUR') return text;
    return text.replace(/(-?\d+(?:[ \u00a0\u202f]\d{3})*(?:,\d{1,2})?)\s*€/g, (original, n: string) => {
        const amount = Number(n.replace(/[ \u00a0\u202f]/g, '').replace(',', '.'));
        return Number.isFinite(amount) ? formatMoney(amount, cc) : original;
    });
}
