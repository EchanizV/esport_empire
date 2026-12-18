import { realClubs } from './real-data';
import type { League } from './ecosystem';
import { expandedLeagueTeams } from './expanded-catalog';

// Team names from the 2026 summer season. These entries document names,
// not player identities: missing rosters are generated as fictional players.
export const namedLeagueTeams: Record<string, { source: string; teams: string[] }> = {
    ...expandedLeagueTeams,
    cblol: { source: 'https://liquipedia.net/leagueoflegends/CBLOL/2026/Split_2', teams: ['Fluxo W7M', 'FURIA', 'Vivo Keyd Stars', 'LOUD', 'paiN Gaming', 'RED Canids', 'Leviatán', 'LOS'] },
    lcp: { source: 'https://leggends.lol/competitions/lcp/split-3/', teams: ['Team Secret Whales', 'CTBC Flying Oyster', 'MVK Esports', 'GAM Esports', 'Deep Cross Gaming', 'Ground Zero Gaming', 'DetonatioN FocusMe', 'Fukuoka SoftBank HAWKS gaming'] },
    lckcl: { source: 'https://dpm.lol/esports/events/4590-lck-cl-2026/teams', teams: [
        'T1 Esports Academy', 'Nongshim Esports Academy', 'KT Rolster Challengers',
        'Dplus Kia Challengers', 'Kiwoom DRX Challengers', 'BNK FEARX Youth',
        'DN SOOPers Challengers', 'Hanwha Life Esports Challengers',
        'HANJIN BRION Challengers', 'Gen.G Global Academy'
    ] },
    nacl: { source: 'https://esportswatchguide.com/league-of-legends/events/north-american-challengers-league-2026-summer/', teams: [
        'Cupid eSports', 'Maryville University', 'Winthrop University', 'NRG',
        'CCG Esports', 'Conviction', 'Dorado Gaming', 'University of Mississippi', 'Contingent Esports', 'Blue Otter'
    ] },
    cd: { source: 'https://esportsinsider.com/fr/cote-paris-sportif/lol/circuito-desafiante-split-2-2026', teams: [
        'Estral Esports', 'KaBuM!', 'Ilha das Lendas', 'Vivo Keyd Stars Academy',
        'paiN Gaming Academy', 'Ei Nerd Esports', '7REX', 'RMD Gaming', 'Team Solid', 'RED Academy'
    ] },
    lfl: { source: 'https://riftwise.gg/tournament/lfl-2026-summer/teams', teams: [
        'Karmine Corp Blue', 'Vitality.Bee', 'Esprit Shōnen', 'Galions', 'Ici Japon Corp. Esport',
        'Joblife', 'Skillcamp', 'Solary', 'TLN Pirates', 'ZYB Esport'
    ] },
    'lfl-2': { source: 'https://ematchboard.com/lol/tournament/21470', teams: [
        'Karmine Corp Blue Stars', 'Project Conquerors', 'Ancient Ones', 'Galions Sharks',
        'Team High Ground', 'Caldya Esport', 'Lille Esport', 'Crystal Rose', 'Lausanne-Sport Esports', 'Zephyr Esport'
    ] }
};

export const clubNameKey = (name: string) => name.normalize('NFKC').trim().toLowerCase();
const realNames = new Set([...realClubs.flatMap(c => c.teams.map(t => t.name)), ...Object.values(namedLeagueTeams).flatMap(x => x.teams), 'Aegis'].map(clubNameKey));

export function documentedNames(l: League): string[] {
    const rosterNames = realClubs.flatMap(c => c.teams).filter(t => t.game === l.game && t.league === l.id).map(t => t.name);
    const names = [...rosterNames, ...(namedLeagueTeams[l.id]?.teams ?? [])];
    return [...new Map(names.map(name => [clubNameKey(name), name])).values()];
}

// Injective encoding of league ID + slot, not a random draw from a shared list.
// Local-sounding brand prefix + pronounceable syllables. No geographic suffix
// or numbering is used to disguise duplicates.
const syllables = ['ba','ce','di','fo','gu','ha','je','ki','lo','mu','na','pe','ri','so','tu','va'];
const prefixes: Record<string, string[]> = {
    KR: ['Haneul', 'Mirae', 'Dalbit', 'Baram'], CN: ['Jin', 'Qing', 'Lan', 'Yun'],
    EMEA: ['Aster', 'Cendre', 'Orionis', 'Velours'], EU: ['Aster', 'Cendre', 'Orionis', 'Velours'],
    AM: ['Cobalt', 'Redwood', 'Canyon', 'Harbor'], NA: ['Cobalt', 'Redwood', 'Canyon', 'Harbor'],
    SAM: ['Aurora', 'Brasa', 'Serra', 'Vento'], BR: ['Aurora', 'Brasa', 'Serra', 'Vento'],
    APAC: ['Sora', 'Kumo', 'Hikari', 'Aoi'], PAC: ['Sora', 'Kumo', 'Hikari', 'Aoi']
};
const adjectives = ['Silver','Crimson','Iron','Golden','Wild','Silent','Lunar','Solar','Royal','Frost','Storm','Azure','Ivory','Shadow','Scarlet','Emerald','Jade','Polar','Amber','Violet','Obsidian','Neon','Arctic','Blazing','Rising','Fallen','Crystal','Copper','Verdant','Midnight','Radiant','Swift','Eclipse','Sable','Auburn','Coral','Cobalt','Indigo','Marble','Pearl','Flint','Granite','Velvet','Dawn','Dusk','Twilight','Summit','Glacier','Thunder','Tempest','Mist','Sapphire','Ruby','Titanium','Bronze','Steel','Cinder','Aether','Cosmic','Astral','Phantom','Vivid','Umbral','Prism'];
const animals = ['Wolves','Foxes','Falcons','Lynx','Owls','Vipers','Ravens','Hawks','Bears','Panthers','Tigers','Sharks','Dragons','Stags','Jackals','Lions','Orcas','Cranes','Herons','Swans','Eagles','Cobras','Bisons','Pumas','Badgers','Hornets','Wasps','Bulls','Otters','Kites','Harriers','Ospreys','Wyrms','Griffins','Hydras','Phoenix','Mantises','Scorpions','Marlins','Barracudas','Rays','Condors','Jaguars','Leopards','Raptors','Geckos','Ibis','Ibex','Gazelles','Caracals','Mambas','Ocelots','Stoats','Ferrets','Martens','Peregrines','Cheetahs','Krakens','Lizards','Hounds','Corsairs','Sentinels','Voyagers','Nomads'];
// Compact names for normal catalogue entries, a separate injective fallback
// for generic/custom leagues. The catalogue order is stable within a release.
export function fictionalClubName(l: League, slot: number, catalogue: readonly League[]): string {
    const index = catalogue.findIndex(x => x.id === l.id && x.game === l.game);
    const pool = l.countries.length === 1 && l.countries[0] === 'BR' ? prefixes.BR : prefixes[l.region] ?? ['Vesper', 'Kestrel', 'Cairn', 'Onyx'];
    let code: string;
    if (index >= 0 && slot >= 0 && slot < 64 && index < 256) {
        // Odd multiplier permutes all 16,384 slots; no duplicate combinations.
        const n = ((index * 64 + slot) * 7919) % 16384;
        const name = `${pool[Math.floor(n / 4096)]} ${adjectives[Math.floor(n / 64) % 64]} ${animals[n % 64]}`;
        return realNames.has(clubNameKey(name)) ? name + ' Collective' : name;
    } else {
        const generic = /^generic-(\d+)-([A-Z]{2})(?:-([12]))?$/.exec(l.id);
        if (generic && slot >= 0 && slot < 64) {
            let n = ((Number(generic[1]) * 676 + (generic[2].charCodeAt(0) - 65) * 26 + generic[2].charCodeAt(1) - 65) * 3 + Number(generic[3] ?? 0)) * 64 + slot;
            code = '';
            do { code = syllables[n % 16] + code; n = Math.floor(n / 16); } while (n);
            code = 'z' + code;
        } else {
            const key = JSON.stringify([l.game, l.id, slot]);
            code = 'x' + Array.from(key).map(c => { const n = c.codePointAt(0)!; return [20, 16, 12, 8, 4, 0].map(shift => syllables[(n >> shift) & 15]).join(''); }).join('');
        }
    }
    const prefix = pool[(index + slot + pool.length) % pool.length];
    const name = prefix + ' ' + code.charAt(0).toUpperCase() + code.slice(1);
    return realNames.has(clubNameKey(name)) ? name + ' Collective' : name;
}

export function catalogueOpponent(l: League, slot: number, catalogue: readonly League[], excluded: readonly string[] = []): string {
    const blocked = new Set(excluded.map(clubNameKey));
    const names = documentedNames(l).filter(n => !blocked.has(clubNameKey(n)));
    return names[slot] ?? fictionalClubName(l, slot, catalogue);
}

export function isLegacyClubName(name: string): boolean {
    return /^(Aegis|Northstar|Kestrel|Zenith|Vanguard|Riftborn|Solstice|Ember|Monarch|Atlas)(?: \d+| [A-Z0-9-]+ · .+)?$/i.test(name.trim());
}
