import { catalogueOpponent } from './club-catalog';
import { calendarProfile } from './next-generation';
import { scheduleInterest, type Schedule } from './club-experience';
import { publicAge } from './biography';
import { visaEligible, languageFit } from './world';
import { relationBonus } from './recruitment';
import { belongs, talentProfile } from './talent';
import type { State, Player, Division } from './engine';
export const countries = [
    ['FR', 'France', 'EMEA', 'EU', 'EMEA', 'EU', 1],
    ['DE', 'Allemagne', 'EMEA', 'EU', 'EMEA', 'EU', 1.18],
    ['ES', 'Espagne', 'EMEA', 'EU', 'EMEA', 'EU', .85],
    ['GB', 'Royaume-Uni', 'EMEA', 'EU', 'EMEA', 'EU', 1.2],
    ['BE', 'Belgique', 'EMEA', 'EU', 'EMEA', 'EU', 1.05],
    ['NL', 'Pays-Bas', 'EMEA', 'EU', 'EMEA', 'EU', 1.1],
    ['PL', 'Pologne', 'EMEA', 'EU', 'EMEA', 'EU', .65],
    ['SE', 'Suède', 'EMEA', 'EU', 'EMEA', 'EU', 1.15],
    ['DK', 'Danemark', 'EMEA', 'EU', 'EMEA', 'EU', 1.2],
    ['IT', 'Italie', 'EMEA', 'EU', 'EMEA', 'EU', .9],
    ['PT', 'Portugal', 'EMEA', 'EU', 'EMEA', 'EU', .7],
    ['GR', 'Grèce', 'EMEA', 'EU', 'EMEA', 'EU', .7],
    ['CZ', 'Tchéquie', 'EMEA', 'EU', 'EMEA', 'EU', .7],
    ['RS', 'Serbie', 'EMEA', 'EU', 'EMEA', 'EU', .55],
    ['TR', 'Turquie', 'EMEA', 'EU', 'EMEA', 'EU', .55],
    ['SA', 'Arabie saoudite', 'EMEA', 'AS', 'EMEA', 'MENA', .9],
    ['MA', 'Maroc', 'EMEA', 'EU', 'EMEA', 'MENA', .45],
    ['RU', 'Russie', 'EMEA', 'EU', 'EMEA', 'EU', .65],
    ['KR', 'Corée du Sud', 'KR', 'AS', 'PAC', 'APAC', 1.05],
    ['CN', 'Chine', 'CN', 'AS', 'CN', 'APAC', .85],
    ['JP', 'Japon', 'APAC', 'AS', 'PAC', 'APAC', 1.1],
    ['TW', 'Taïwan', 'APAC', 'AS', 'PAC', 'APAC', .8],
    ['VN', 'Vietnam', 'APAC', 'AS', 'PAC', 'APAC', .4],
    ['TH', 'Thaïlande', 'APAC', 'AS', 'PAC', 'APAC', .5],
    ['PH', 'Philippines', 'APAC', 'AS', 'PAC', 'APAC', .45],
    ['SG', 'Singapour', 'APAC', 'AS', 'PAC', 'APAC', 1.4],
    ['AU', 'Australie', 'APAC', 'AS', 'PAC', 'OCE', 1.3],
    ['US', 'États-Unis', 'AM', 'AM', 'AM', 'NA', 1.4],
    ['CA', 'Canada', 'AM', 'AM', 'AM', 'NA', 1.2],
    ['MX', 'Mexique', 'AM', 'AM', 'AM', 'NA', .5],
    ['BR', 'Brésil', 'AM', 'AM', 'AM', 'SAM', .55],
    ['AR', 'Argentine', 'AM', 'AM', 'AM', 'SAM', .5],
    ['CL', 'Chili', 'AM', 'AM', 'AM', 'SAM', .55],
    ['ZA', 'Afrique du Sud', 'EMEA', 'EU', 'EMEA', 'SSA', .55],
    ['IN', 'Inde', 'APAC', 'AS', 'PAC', 'APAC', .45],
    ['FI', 'Finlande', 'EMEA', 'EU', 'EMEA', 'EU', 1.1],
    ['NO', 'Norvège', 'EMEA', 'EU', 'EMEA', 'EU', 1.3],
    ['IE', 'Irlande', 'EMEA', 'EU', 'EMEA', 'EU', 1.2],
    ['CH', 'Suisse', 'EMEA', 'EU', 'EMEA', 'EU', 1.5],
    ['AT', 'Autriche', 'EMEA', 'EU', 'EMEA', 'EU', 1.1],
    ['RO', 'Roumanie', 'EMEA', 'EU', 'EMEA', 'EU', .6],
    ['HU', 'Hongrie', 'EMEA', 'EU', 'EMEA', 'EU', .65],
    ['SK', 'Slovaquie', 'EMEA', 'EU', 'EMEA', 'EU', .65],
    ['LT', 'Lituanie', 'EMEA', 'EU', 'EMEA', 'EU', .65],
    ['EG', 'Égypte', 'EMEA', 'EU', 'EMEA', 'MENA', .4],
    ['ID', 'Indonésie', 'APAC', 'AS', 'PAC', 'APAC', .45],
    ['NZ', 'Nouvelle-Zélande', 'APAC', 'AS', 'PAC', 'OCE', 1.2],
    ['UA', 'Ukraine', 'EMEA', 'EU', 'EMEA', 'EU', .55],
    ['HR', 'Croatie', 'EMEA', 'EU', 'EMEA', 'EU', .7],
    ['SI', 'Slovénie', 'EMEA', 'EU', 'EMEA', 'EU', .85],
    ['TN', 'Tunisie', 'EMEA', 'EU', 'EMEA', 'MENA', .45],
    ['KZ', 'Kazakhstan', 'EMEA', 'AS', 'EMEA', 'APAC', .65],
    ['IL', 'Israël', 'EMEA', 'EU', 'EMEA', 'EU', 1.1],
    ['EE', 'Estonie', 'EMEA', 'EU', 'EMEA', 'EU', .9],
    ['BA', 'Bosnie-Herzégovine', 'EMEA', 'EU', 'EMEA', 'EU', .55],
    ['AE', 'Émirats arabes unis', 'EMEA', 'AS', 'EMEA', 'MENA', 1.25],
    ['MY', 'Malaisie', 'APAC', 'AS', 'PAC', 'APAC', .55],
    ['MN', 'Mongolie', 'APAC', 'AS', 'PAC', 'APAC', .5],
    ['BY', 'Biélorussie', 'EMEA', 'EU', 'EMEA', 'EU', .55]
].map(([id, name, lol, cs, val, rl, cost]) => ({
    id: String(id),
    name: String(name),
    lol: String(lol),
    cs: String(cs),
    val: String(val),
    rl: String(rl),
    cost: Number(cost)
}));
export type League = {
    id: string;
    game: string;
    name: string;
    region: string;
    countries: string[];
    tier: number;
    access: 'open' | 'promotion' | 'partner' | 'guest' | 'ranking';
    strength: number;
    minLocal: number;
    age: number;
    fee: number;
    slotPrice: number;
    next?: string;
    event?: string;
    note: string;
    status: 'documented' | 'model'
};
export const leagues: League[] = [];
export const country = (id: string) => countries.find(c => c.id === id);
export function region(game: string, id: string) {
    const c = country(id);
    if (!c) return 'UNKNOWN';
    return game === '0' ? c.lol : game === '6' ? c.cs : game === '7' ? c.val : game === '21' ? c.rl : game === '8' ? (c.lol === 'AM' ? (c.rl === 'SAM' ? 'SAL' : 'NAL') : c.lol === 'EMEA' ? 'EML' : c.rl === 'OCE' ? 'OCE' : 'APL') : game === '10' ? (c.lol === 'AM' ? 'NA' : c.lol === 'EMEA' ? 'EMEA' : c.lol === 'CN' ? 'CN' : c.id === 'KR' ? 'KR' : c.id === 'JP' ? 'JP' : 'PAC') : game === '16' ? (c.lol === 'AM' ? 'AM' : c.lol === 'EMEA' ? 'EMEA' : ['KR', 'JP', 'CN', 'TW'].includes(c.id) ? 'APAC-N' : 'APAC-S') : game === '15' ? (c.rl === 'NA' ? 'NAC' : c.rl === 'SAM' ? 'BR' : c.rl === 'MENA' ? 'ME' : c.rl === 'OCE' ? 'OCE' : c.rl === 'APAC' ? 'ASIA' : 'EU') : c.lol;
}
const add = (id: string, game: string, name: string, r: string, tier: number, access: League['access'], strength: number, minLocal: number, age: number, opts: Partial<League> = {}) => leagues.push({
    id,
    game,
    name,
    region: r,
    countries: countries.filter(c => region(game, c.id) === r).map(c => c.id),
    tier,
    access,
    strength,
    minLocal,
    age: Math.max(16, age),
    fee: tier === 1 ? 0 : tier === 2 ? 2500 : 500,
    slotPrice: 0,
    note: 'Format sportif et montants simulés.',
    status: 'model',
    ...opts
});
const majors = [
    ['lec', 'LEC', 'EMEA', 83, 25000000],
    ['lck', 'LCK', 'KR', 94, 12000000],
    ['lpl', 'LPL', 'CN', 91, 12000000],
    ['lcs', 'LCS', 'AM', 82, 8000000],
    ['cblol', 'CBLOL', 'AM', 76, 4000000],
    ['lcp', 'LCP', 'APAC', 79, 4000000]
] as const;
for (const [id, n, r, p, v] of majors) add(id, '0', n, r, 1, 'partner', p, 3, 17, {
    slotPrice: v,
    status: 'documented',
    note: 'Accès permanent sur accord du partenaire et de la ligue ; prix fictif.',
    ...(id === 'lcs' ? { countries: ['US', 'CA', 'MX'] } : id === 'cblol' ? { countries: ['BR', 'AR', 'CL'] } : {})
});
for (const id of ['lcs', 'cblol', 'lcp']) {
    const l = leagues.find(x => x.id === id)!;
    add(id + '-guest', '0', l.name + ' — place invitée', l.region, 1, 'guest', l.strength, 3, 17, { countries: l.countries, status: 'documented', note: 'Place sportive temporaire, tournoi de maintien simplifié.' });
}
const erls = [
    ['lfl', 'LFL', ['FR']],
    ['prime', 'Prime League', ['DE', 'AT', 'CH']],
    ['nlc', 'NLC', ['GB', 'IE', 'SE', 'DK', 'FI', 'NO']],
    ['rol', 'Road of Legends', ['BE', 'NL']],
    ['ebl', 'Esports Balkan League', ['RS', 'RO', 'HU']],
    ['hm', 'Hitpoint Masters', ['CZ', 'SK']],
    ['rift', 'Rift Legends', ['PL', 'LT']],
    ['superliga', 'Superliga', ['ES']],
    ['lit', 'LoL Italian Tournament', ['IT']],
    ['lplol', 'LPLOL', ['PT']],
    ['hll', 'Hellenic Legends League', ['GR']],
    ['arabian', 'Arabian League', ['SA', 'MA', 'EG', 'AE', 'TN']],
    ['tcl', 'Turkish Championship League', ['TR']],
    ['lcl', 'LoL Continental League', ['RU']]
] as const;
for (const [id, n, cc] of erls) {
    add(id, '0', n, 'EMEA', 2, 'promotion', 72, 3, 16, {
        countries: [...cc],
        event: 'EMEA Masters',
        note: 'ERL : qualification vers EMEA Masters, jamais promotion automatique en LEC. Critères locaux spécifiques non audités.'
    });
    add(id + '-2', '0', id === 'lfl' ? 'Nexus League (ex-Division 2)' : n + ' — niveau 2', 'EMEA', 3, 'promotion', 61, 3, 16, { countries: [...cc], next: id, note: 'Niveau inférieur représenté par un modèle de promotion simplifié.' });
    add(id + '-open', '0', n + ' — qualifications amateurs', 'EMEA', 4, 'open', 49, 3, 16, { countries: [...cc], next: id + '-2' });
}
// Countries without a mapped ERL get a clearly marked generic local entry.
for (const [id, n, r, cc, next] of [
    ['lckcl', 'LCK Challengers League', 'KR', ['KR'], undefined],
    ['ldl', 'LDL', 'CN', ['CN'], undefined],
    ['nacl', 'NACL (ex-LCS Academy)', 'AM', ['US', 'CA'], 'lcs-guest'],
    ['lrn', 'Liga Regional Norte', 'AM', ['MX'], 'lcs-guest'],
    ['cd', 'Circuito Desafiante (ex-CBLOL Academy)', 'AM', ['BR'], 'cblol-guest'],
    ['lrs', 'Liga Regional Sur', 'AM', ['AR', 'CL'], 'cblol-guest'],
    ['pcs', 'PCS', 'APAC', ['TW', 'SG', 'PH'], 'lcp-guest'],
    ['vcs', 'VCS', 'APAC', ['VN'], 'lcp-guest'],
    ['ljl', 'LJL', 'APAC', ['JP'], 'lcp-guest'],
    ['fls', 'LCP domestic / FLS', 'APAC', ['AU', 'NZ', 'TH', 'ID'], 'lcp-guest']
] as [string, string, string, string[], string | undefined][]) {
    add(id, '0', n, r, 2, ['lckcl', 'ldl'].includes(id) ? 'partner' : 'promotion', 75, 3, 16, {
        countries: cc,
        next,
        status: ['lckcl', 'nacl', 'cd'].includes(id) ? 'documented' : 'model',
        note: ['lckcl', 'ldl'].includes(id) ? 'Circuit de développement ; pas de promotion automatique vers la ligue majeure. Accès non simulé.' : 'Qualification sportive simplifiée.'
    });
    add(id + '-open', '0', n + ' — circuit amateur', r, 3, 'open', 55, 3, 16, { countries: cc, next: ['lckcl', 'ldl'].includes(id) ? undefined : id });
}
for (const r of ['EMEA', 'KR', 'CN', 'APAC', 'AM']) add('lol-open-' + r, '0', 'Circuit amateur local (modèle)', r, 4, 'open', 48, 3, 16, { note: 'Entrée générique pour les pays non couverts.' });
for (const r of ['EMEA', 'AM', 'PAC', 'CN']) {
    add('vct-' + r, '7', 'VCT ' + r, r, 1, 'partner', 85, 4, 18, { note: 'Partenariats ; recrutement de partenaires non simulé. Quota VCT modélisé.' });
    add('chall-' + r, '7', 'Challengers ' + r, r, 2, 'promotion', 71, 3, r === 'CN' ? 18 : 16, { event: 'Path to Champions', note: 'Accès aux playoffs internationaux 2026, pas de place partenaire permanente.' });
    add('premier-' + r, '7', 'Premier ' + r, r, 3, 'open', 54, 3, r === 'CN' ? 18 : 16, { next: 'chall-' + r });
}
for (const r of ['EU', 'AM', 'AS']) {
    add('cs-open-' + r, '6', 'CS2 — qualifications ouvertes ' + r, r, 3, 'open', 57, 0, 16, { next: 'cs-ranked-' + r, note: 'Circuit ouvert, aucun slot franchisé.' });
    add('cs-ranked-' + r, '6', 'CS2 — circuit classé VRS ' + r, r, 2, 'ranking', 76, 3, 16, { next: 'cs-major-' + r, note: 'Classement VRS approximé par points de résultats.' });
    add('cs-major-' + r, '6', 'CS2 — circuit Major ' + r, r, 1, 'ranking', 90, 3, 16, { note: 'Invitation selon classement et région majoritaire ; simulation simplifiée.' });
}
for (const r of ['EU', 'NA', 'SAM', 'MENA', 'OCE', 'APAC', 'SSA']) {
    add('rl-open-' + r, '21', 'RLCS Open ' + r, r, 2, 'open', 68, 2, 15, {
        next: 'rl-main-' + r,
        status: 'documented',
        note: 'Deux joueurs sur trois citoyens ou résidents permanents de la région.'
    });
    add('rl-main-' + r, '21', 'RLCS circuit principal ' + r, r, 1, 'ranking', 85, 2, 15, { event: 'RLCS Major / Worlds', status: 'documented', note: 'Qualifications et points RLCS modélisés.' });
}
// More 2026 circuit names; rules beyond the verified access structure are not asserted.
for (const [id, n, cc] of [
    ['fr', 'France Revolution', ['FR']],
    ['dach', 'DACH Evolution', ['DE', 'AT', 'CH']],
    ['es', 'Spain Rising', ['ES']],
    ['tr', 'Türkiye Birlik', ['TR']],
    [
        'ne',
        'NORTH//EAST',
        ['GB', 'IE', 'SE', 'DK', 'FI', 'NO', 'PL', 'LT', 'CZ', 'SK', 'BE', 'NL', 'IT', 'PT', 'GR', 'RS', 'RO', 'HU', 'RU']
    ],
    ['mena', 'MENA Resilience', ['SA', 'MA', 'EG', 'AE', 'TN']]
] as [string, string, string[]][]) {
    add('val-' + id, '7', 'Challengers ' + n, 'EMEA', 3, 'promotion', 65, 3, 16, { countries: cc, next: 'chall-EMEA', note: 'Qualification EMEA modélisée ; critères locaux non audités.' });
    add('val-' + id + '-open', '7', 'Premier — ' + n, 'EMEA', 4, 'open', 53, 3, 16, { countries: cc, next: 'val-' + id });
}
for (const r of ['EML', 'NAL', 'SAL', 'APL', 'OCE']) {
    add('r6-open-' + r, '8', 'R6 Challenger Circuit ' + r, r, 3, 'open', 56, 0, 18, { next: 'r6-finals-' + r, note: 'Quota régional non modélisé.' });
    add('r6-finals-' + r, '8', 'R6 Challenger Finals ' + r, r, 2, 'promotion', 70, 0, 18, { next: 'r6-pro-' + r });
    add('r6-pro-' + r, '8', 'BLAST R6 ' + r, r, 1, 'promotion', 83, 0, 18, { event: 'Six Invitational / Major', note: 'Places partenaires / affiliées simplifiées.' });
}
for (const r of ['NA', 'EMEA', 'CN', 'KR', 'JP', 'PAC']) {
    add('ow-open-' + r, '10', 'OWCS Open Qualifiers ' + r, r, 3, 'open', 54, 0, 17, { next: 'ow-tier2-' + r, note: 'Quota et âge exacts non audités.' });
    add('ow-tier2-' + r, '10', 'OWCS qualifications / promotion ' + r, r, 2, 'promotion', 69, 0, 17, { next: 'ow-pro-' + r });
    add('ow-pro-' + r, '10', 'OWCS ' + r, r, 1, 'promotion', 85, 0, 17, { event: 'OWCS international', note: 'Partenariats et maintien simplifiés.' });
}
for (const r of ['AM', 'EMEA', 'APAC-N', 'APAC-S']) {
    add('algs-open-' + r, '16', 'ALGS Challenger Circuit ' + r, r, 3, 'open', 55, 0, 16, { next: 'algs-qual-' + r, note: 'Éligibilité régionale détaillée non auditée.' });
    add('algs-qual-' + r, '16', 'ALGS Pro League Qualifier ' + r, r, 2, 'promotion', 71, 0, 16, { next: 'algs-pro-' + r });
    add('algs-pro-' + r, '16', 'ALGS Pro League ' + r, r, 1, 'promotion', 85, 0, 16, { event: 'ALGS Playoffs / Championship', note: 'Classement Battle Royale approximé par séries de matchs.' });
}
for (const r of ['EU', 'NAC', 'NAW', 'BR', 'ME', 'OCE', 'ASIA']) for (let i = 5; i >= 1; i--)add('fncs-' + r + '-' + i, '15', 'FNCS ' + r + ' — Division ' + i, r, i, i === 5 ? 'open' : 'promotion', 55 + (5 - i) * 7, 0, 13, {
    next: i > 1 ? 'fncs-' + r + '-' + (i - 1) : undefined,
    event: i === 1 ? 'FNCS Major / Global Championship' : undefined,
    note: 'Cinq divisions ; progression et verrouillage régional simplifiés. NAW accessible via pays nord-américains.',
    ...(r === 'NAW' ? { countries: ['US', 'CA', 'MX'] } : {})
});
export function availableLeagues(game: string, cc: string) {
    const found = leagues.filter(l => l.game === game && l.countries.includes(cc));
    return found.length ? found : [];
}
export function genericLeague(game: string, cc: string): League {
    return {
        id: 'generic-' + game + '-' + cc,
        game,
        name: 'Circuit ouvert — ' + (country(cc)?.name ?? cc),
        region: region(game, cc),
        countries: [cc],
        tier: 3,
        access: 'open',
        strength: 60,
        minLocal: 0,
        age: 16,
        fee: 0,
        slotPrice: 0,
        note: 'Règles génériques, règlement spécifique non vérifié.',
        status: 'model'
    };
}
export function options(game: string, cc: string) {
    const ls = availableLeagues(game, cc);
    if (ls.length) return ls;
    const base = genericLeague(game, cc);
    return [
        { ...base, next: base.id + '-2' },
        {
            ...base,
            id: base.id + '-2',
            name: 'Circuit national — ' + (country(cc)?.name ?? cc),
            tier: 2,
            access: 'promotion' as const,
            strength: 73,
            next: base.id + '-1'
        },
        {
            ...base,
            id: base.id + '-1',
            name: 'Circuit élite — ' + (country(cc)?.name ?? cc),
            tier: 1,
            access: 'promotion' as const,
            strength: 86
        }
    ];
}
export function findLeague(id: string, game: string, cc: string) {
    return leagues.find(l => l.id === id) || options(game, cc).find(l => l.id === id);
}
export function leagueOf(d: Division) {
    const l = findLeague(d.league, d.game, d.country) || genericLeague(d.game, d.country);
    return d.customRules?.league === d.league ? {
        ...l,
        name: d.customRules.name,
        age: Math.max(16, d.customRules.age),
        minLocal: d.customRules.minLocal,
        status: 'model' as const
    } : l;
}
export function entry(game: string, cc: string) {
    const ls = options(game, cc).filter(l => l.access === 'open');
    return ls.find(l => l.id.startsWith('val-') && l.id.endsWith('-open')) ?? ls.find(l => !l.id.startsWith('lol-open-')) ?? ls[0] ?? genericLeague(game, cc);
}
export function opponentName(l: League, i: number) {
    return catalogueOpponent(l, i, leagues);
}
export type Standing = {
    lobbyPoints?: number;
    name: string;
    rating: number;
    wins: number;
    losses: number
};
export function leagueSize(id: string) {
    return id === 'lpl' || id.startsWith('vct-') ? 12 : id === 'lcs' || id === 'cblol' || id === 'lcp' ? 8 : 10;
}
export function configure(d: Division, l: League, day: number) {
    d.league = l.id;
    delete d.opponentIds;
    d.splitStart = day;
    d.splitWins = 0;
    d.splitLosses = 0;
    d.points = 0;
    d.lobbyPoints = 0;
    d.played = 0;
    d.opponents = Array.from({ length: leagueSize(l.id) - 1 }, (_, i) => ({ name: opponentName(l, i), rating: l.strength - 5 + i, wins: 0, losses: 0 }));
    d.guest = l.access === 'guest';
    d.qualified = '';
    d.lastRank = 0;
}
export function isLocal(p: Player, l: League) {
    return l.game === '0' ? p.residence === l.region : region(l.game, p.nationality) === l.region;
}
export function officialReadiness(s: State, d: Division, size: number) {
    const l = leagueOf(d), players = s.players.filter(p => belongs(s, p, d));
    const rows = players.map(p => {
        const permit = s.world?.permits.find(v => v.playerId === p.id && v.country === d.country);
        const reasons: string[] = [];
        if (p.academySquad || p.reserveSquad) reasons.push('Réserve ou académie');
        if (p.until <= s.day) reasons.push('Contrat expiré');
        if (age(s, p) < l.age) reasons.push('Âge minimum : ' + l.age + ' ans');
        if (!visaEligible(s, p, d)) reasons.push(permit?.status === 'pending' ? 'Permis de travail en attente' : permit?.status === 'refused' ? 'Permis refusé ou expiré' : 'Permis de travail requis');
        return {
            id: p.id,
            name: p.name,
            role: p.role,
            local: isLocal(p, l),
            reasons,
            permit: permit && !visaEligible(s, p, d) ? permit : undefined
        };
    });
    const pool = players.filter(p => rows.some(r => r.id === p.id && !r.reasons.length));
    const local = pool.filter(p => isLocal(p, l)).length;
    const ids = s.world?.tactics[d.id]?.lineup ?? [];
    const chosen = ids.map(id => pool.find(p => p.id === id)).filter((p): p is Player => !!p);
    const manualValid = ids.length === size && chosen.length === size && new Set(ids).size === size && chosen.filter(p => isLocal(p, l)).length >= l.minLocal;
    const selected = manualValid ? chosen : selectEligibleLineup(pool, l, d.game, size);
    return {
        rows,
        selected,
        count: pool.length,
        required: size,
        local,
        minLocal: l.minLocal,
        ready: selected.length === size,
        manualFallback: ids.length > 0 && !manualValid
    };
}
export function lineup(s: State, d: Division, size: number) {
    return officialReadiness(s, d, size).selected;
}
// Online private training is not a registered league match. Residency quotas and
// work permits still apply to official lineup(), not to a remote practice session.
export function scrimLineup(s: State, d: Division, size: number) {
    const l = leagueOf(d), pool = s.players.filter(p => belongs(s, p, d) && p.until > s.day && !p.academySquad && !p.reserveSquad && age(s, p) >= 16);
    const ids = s.world?.tactics[d.id]?.lineup ?? [];
    const chosen = ids.map(id => pool.find(p => p.id === id)).filter((p): p is Player => !!p);
    if (chosen.length === size && new Set(chosen.map(p => p.id)).size === size) return chosen;
    return selectEligibleLineup(pool, { ...l, minLocal: 0 }, d.game, size);
}
export function scrimReadiness(s: State, d: Division, size: number) {
    const players = s.players.filter(p => belongs(s, p, d)), pool = players.filter(p => p.until > s.day && !p.academySquad && !p.reserveSquad && age(s, p) >= 16);
    const local = pool.filter(p => isLocal(p, leagueOf(d))).length;
    const official = lineup(s, d, size).length === size;
    const ids = s.world?.tactics[d.id]?.lineup ?? [];
    return {
        ready: pool.length >= size,
        count: pool.length,
        required: size,
        official,
        local,
        minLocal: leagueOf(d).minLocal,
        reserve: players.filter(p => p.academySquad || p.reserveSquad).length,
        unavailable: players.filter(p => p.until <= s.day || age(s, p) < 16).length,
        manualFallback: ids.length > 0 && (ids.length !== size || new Set(ids).size !== size || ids.some(id => !pool.some(p => p.id === id)))
    };
}
// Shared selection for player-managed and autonomous teams.
export function selectEligibleLineup(eligible: Player[], l: League, game: string, size: number) {
    const pool = eligible.slice().sort((a, b) => b.rating - a.rating);
    if (pool.length < size || pool.filter(p => isLocal(p, l)).length < l.minLocal) return [];
    const selected: Player[] = [];
    const desired = talentProfile(game).roles.slice(0, size);
    const pick = (onlyLocal: boolean) => {
        const count = (r: string | undefined, ps: Player[]) => ps.filter(x => x.role === r).length;
        const value = (p: Player) => p.rating + (p.role && desired.filter(r => r === p.role).length > count(p.role, selected) ? 12 : 0);
        const candidates = pool.filter(p => !selected.includes(p) && (!onlyLocal || isLocal(p, l))).sort((a, b) => value(b) - value(a));
        if (candidates.length) selected.push(candidates[0]);
    };
    for (let i = 0; i < l.minLocal; i++)pick(true);
    while (selected.length < size) pick(false);
    return selected;
}
export function age(s: State, p: Player) {
    return publicAge(s, p) ?? (p.age + Math.floor((s.day - 1 + (p.birthday ?? 0)) / 365));
}
export function splitWindow(s: State, d: Division) {
    return s.day - d.splitStart < 7 || s.day - d.splitStart >= calendarProfile(d).duration;
}
import { projectFactors, type ProjectTerms } from './project-terms';
export function interest(s: State, p: Player, d: Division, offer: {
    salary: number;
    signing: number;
    promise: string;
    project?: ProjectTerms;
    schedule?: Schedule
}) {
    const target = leagueOf(d), home = region(d.game, p.nationality), current = findLeague(p.currentLeague, p.game, p.nationality), source = current?.strength ?? (p.rookie ? Math.min(45, p.rating) : Math.max(45, p.rating - 5)), reputation = Math.min(100, 30 + Math.log10(Math.max(100, s.fans) / 100) * 18 + d.wins * .4), elite = p.rating >= 88;
    const factors = [
        { label: 'Salaire', value: Math.max(-45, Math.min(55, (offer.salary / Math.max(1, p.salary) - 1) * 45)) },
        { label: 'Prime de signature', value: Math.min(12, offer.signing / Math.max(1, p.salary) * 2) },
        { label: 'Niveau du projet', value: (target.strength - source) * .9 },
        { label: 'Réputation du club', value: (reputation - 55) * .32 },
        { label: 'Changement de région', value: home === target.region ? 8 : -(elite ? 27 : 13) * p.loyalty / 50 },
        {
            label: 'Promesse sportive',
            value: offer.promise === 'title' ? (target.tier === 1 ? 12 : -12) : offer.promise === 'starter' ? 9 : 0
        },
        { label: 'Infrastructures', value: s.rooms[0] * 2 + s.rooms[1] },
        { label: 'Ambition personnelle', value: elite && target.tier > 1 ? -24 : 0 }
    ];
    if (p.nationality !== d.country) factors.push({ label: 'Langue et adaptation', value: (languageFit(p, d) - 100) / 20 });
    factors.push(...projectFactors(s, p, d, offer.project));
    if (offer.schedule && offer.schedule !== 'full') factors.push({ label: 'Flexibilité des horaires', value: scheduleInterest(p, offer.schedule) });
    const relation = relationBonus(s, p, d);
    if (relation) factors.push({ label: 'Relation et intégration', value: relation });
    const score = Math.round(Math.max(0, Math.min(100, 50 + factors.reduce((a, f) => a + f.value, 0))));
    return { score, accepted: score >= 50, factors };
}

export function cleanOpponentName(name: string) {
    return name.replace(/^(Aegis|Northstar|Kestrel|Zenith|Vanguard|Riftborn|Solstice|Ember|Monarch|Atlas) (?:[A-Z0-9-]+) · .+$/, '$1');
}

// Registration windows are a fictional shared calendar, not a reproduction of official rules.
export function transferWindow(s: State, d: Division) {
    const l = leagueOf(d), restricted = l.tier === 1 && (l.access === 'partner' || l.access === 'guest');
    const elapsed = s.day - d.splitStart;
    return {
        restricted,
        open: !restricted || elapsed < 14 || elapsed >= 77,
        next: restricted && elapsed >= 14 && elapsed < 77 ? d.splitStart + 77 : s.day
    };
}
