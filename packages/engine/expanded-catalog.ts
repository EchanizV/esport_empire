/** Additional documented team names, season 2026. No claim of verified rosters. */
const emea = 'https://www.rft.gg/event/emea-masters-2026-summer';
const vct = 'https://valorantesports.com/en-US/season/115571062868511862/handbook';
const cs = 'https://blast.tv/cs/tournaments/iem-cologne-major-2026';
export const expandedLeagueTeams: Record<string, { source: string; teams: string[] }> = {
    prime: {
        source: 'https://lolesports.com/en-US/results/116713163971248266/stage/116713163971641483',
        teams: ['Berlin International Gaming', 'Unicorns of Love Sexy Edition', 'G2 NORD', 'E Wie Einfach E-Sports', 'Rossmann Centaurs', 'Kaufland Hangry Knights', 'Eintracht Spandau', 'TeamOrangeGaming', 'VfB Stuttgart', 'Eintracht Frankfurt']
    },
    nlc: { source: 'https://riftwise.gg/tournament/nlc-2026-summer', teams: ['Ruddy Corporation', 'Verdant', 'Arctic Pandas', 'Deer Gaming', 'Bulldog Esports', 'DMG Esports', 'B2U', 'Volda E-Sport', 'Lundqvist Lightside', 'Lund Esports Organization', 'Brod n Friends', 'Absolved', 'Epic Avalanche', 'Rich Gang (Norwegian Team)', '2 Massive', 'Sørby eSport'] },
    rol: { source: emea, teams: ['Frites Esports Club', 'Senshi eSports', 'mCon esports'] },
    ebl: { source: emea, teams: ['MAGAZA Esports', 'The Secret Club', 'Only The Family'] },
    hm: { source: emea, teams: ['NightBirds', 'eSuba', 'CITA Kaizen'] },
    rift: { source: emea, teams: ['Bomba Team', 'Forsaken', 'LODIS'] },
    superliga: { source: emea, teams: ['Movistar KOI Fénix', 'Los Heretics', 'Barça eSports', 'UCAM Esports Club'] },
    lit: { source: emea, teams: ['HMBLE', 'Colossal Gaming', 'Team Aqua ASD'] },
    lplol: { source: emea, teams: ['White Dragons', 'The Otter Side', 'BUBLIKI'] },
    hll: { source: emea, teams: ['Valerion Esports', 'Team Phantasma', 'Gamespace E-Sports'] },
    arabian: { source: emea, teams: ['JSK Esports', 'Pyramid IV Esports'] },
    tcl: { source: emea, teams: ['Bushido Wildcats', 'PCIFIC Esports', 'SU Esports'] },
    'vct-AM': { source: vct, teams: ['ENVY', 'Evil Geniuses', 'LOUD', 'Cloud9', 'KRÜ Esports', 'FURIA', '100 Thieves', 'Leviatán', 'NRG', 'MIBR', 'Sentinels', 'G2 Esports'] },
    'vct-EMEA': { source: vct, teams: ['Natus Vincere', 'Karmine Corp', 'FUT Esports', 'Gentle Mates', 'PCIFIC Esports', 'BBL Esports', 'ULF Esports', 'Team Vitality', 'Team Heretics', 'GIANTX', 'Fnatic', 'Team Liquid'] },
    'vct-PAC': { source: vct, teams: ['DetonatioN FocusMe', 'KIWOOM DRX', 'FULL SENSE', 'Gen.G', 'Global Esports', 'Nongshim RedForce', 'Paper Rex', 'Rex Regum Qeon', 'T1', 'Team Secret', 'ZETA DIVISION', 'VARREL'] },
    'vct-CN': { source: vct, teams: ['Trace Esports', 'Wolves Esports', 'FunPlus Phoenix', 'TYLOO', 'All Gamers', 'Nova Esports', 'JD Gaming', 'Titan Esports Club', 'Xi Lai Gaming', 'EDward Gaming', 'Bilibili Gaming', 'Dragon Ranger Gaming'] },
    // These are participants in the 2026 Major, assigned to the game's modelled VRS circuit.
    'cs-ranked-EU': { source: cs, teams: ['Team Vitality', 'Natus Vincere', 'PARIVISION', 'Aurora', 'Team Falcons', 'MOUZ', 'Team Spirit', 'Astralis', 'G2 Esports', 'FUT Esports', 'Monte', 'GamerLegion', 'BIG', 'BetBoom Team', 'B8', 'HEROIC', 'SINNERS Esports'] },
    'cs-ranked-AM': { source: cs, teams: ['FURIA', '9z Team', 'paiN Gaming', 'Legacy', 'M80', 'NRG', 'DENDELE', 'MIBR', 'Team Liquid'] },
    'cs-ranked-AS': { source: cs, teams: ['The MongolZ', 'TYLOO', 'Lynn Vision', 'THUNDER dOWNUNDER', 'FlyQuest'] }
};
