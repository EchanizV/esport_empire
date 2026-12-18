import { realClubs } from './real-data';

// Exact associations only. Do not infer ownership from a name fragment or a generated club.
const academyParents: Record<string, Record<string, string>> = {
    lckcl: {
        'T1 Esports Academy': 'T1',
        'Nongshim Esports Academy': 'Nongshim RedForce',
        'KT Rolster Challengers': 'KT Rolster',
        'Dplus Kia Challengers': 'Dplus KIA',
        'Kiwoom DRX Challengers': 'KIWOOM DRX',
        'BNK FEARX Youth': 'BNK FEARX',
        'DN SOOPers Challengers': 'DN SOOPers',
        'Hanwha Life Esports Challengers': 'Hanwha Life Esports',
        'HANJIN BRION Challengers': 'HANJIN BRION',
        'Gen.G Global Academy': 'Gen.G'
    },
    lfl: { 'Karmine Corp Blue': 'Karmine Corp', 'Vitality.Bee': 'Team Vitality' },
    'lfl-2': { 'Karmine Corp Blue Stars': 'Karmine Corp', 'Galions Sharks': 'Galions' },
    cd: { 'Vivo Keyd Stars Academy': 'Vivo Keyd Stars', 'paiN Gaming Academy': 'paiN Gaming', 'RED Academy': 'RED Canids' },
    prime: { 'G2 NORD': 'G2 Esports', 'Unicorns of Love Sexy Edition': 'Unicorns of Love' },
    superliga: { 'Movistar KOI Fénix': 'Movistar KOI', 'Los Heretics': 'Team Heretics' }
};

export function organizationForTeam(name: string, game: string, league: string): string | null {
    if (game === '0') {
        const parent = academyParents[league]?.[name];
        if (typeof parent === 'string') return parent;
    }
    const organization = realClubs.find(club => club.teams.some(team => team.name === name && team.game === game && team.league === league));
    return organization && organization.name !== name ? organization.name : null;
}
