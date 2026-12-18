// Publicly documented partnerships, snapshot consulted 2026-11-27.
// Amounts, expiration dates, placements (except explicitly stated) are simulation assumptions.
export type RealSponsorSeed = {
    name: string;
    source: string;
    game?: string;
    league?: string;
    kind?: 'naming';
    tier?: 'main' | 'secondary' | 'supplier';
    slot?: 'chest' | 'leftShoulder' | 'rightShoulder'
};
const group = (source: string, names: string, extra: Partial<RealSponsorSeed> = {}): RealSponsorSeed[] => names.split('|').map(name => ({ name, source, ...extra }));
const tl = 'https://teamliquid.com/partners', kc = 'https://www.karminecorp.fr/pages/nos-partenaires', vit = 'https://vitality.gg/en/pages/partners', t1 = 'https://www.t1.gg/partners', g2 = 'https://g2esports.com/pages/partners', fnc = 'https://fnatic.com/news/fnatic-announces-gymbeam-as-official-supplement-partner', prx = 'https://pprx.team/partners', c9 = 'https://cloud9.gg/partners/', navi = 'https://navi.gg/en/company/partners';
export const realSponsors: Record<string, RealSponsorSeed[]> = {
    'Team Liquid': [
        ...group(tl, 'Alienware|Blacklyte|Duelbits|Hypersolid|IMC|Monster Energy|SAP|Zenni'),
        ...group('https://teamliquid.com/news/announcing-team-liquid-alienware', 'Alienware', { game: '0', league: 'lcs', kind: 'naming', tier: 'main' })
    ],
    'Karmine Corp': [...group(kc, 'Orange', { tier: 'main', slot: 'chest' }), ...group(kc, 'Red Bull|CIC|Razer|Charal|Midas')],
    'Team Vitality': [
        ...group(vit, 'E.Leclerc', { tier: 'main' }),
        ...group(vit, 'Skin.Club|Magnum|Fulllife|Crédit Agricole|FYZIO|ASUS ROG|EVNIA'),
        ...group(vit, 'Nescafé Latte|Stade de France|KIOXIA|Blacklyte', { tier: 'supplier' })
    ],
    'T1': [
        ...group(t1, 'Red Sea Global', { tier: 'main' }),
        ...group(t1, 'SK Telecom|ABLY|Spotify|SOOP|Woori Bank|GOALSTUDIO|Red Bull|Samsung Odyssey|SteelSeries|Inspire|KLEVV|Secretlab|Daewoong Pharmaceutical'),
        ...group(t1, 'Pulsar', { game: '7' }),
        ...group(t1, 'Vic Team', { game: '0', league: 'lck' })
    ],
    'G2 Esports': [
        ...group(g2, 'AGON by AOC|Logitech G|McDonald’s|Red Bull|ExpressVPN|Herman Miller Gaming|ESL FACEIT Group'),
        ...group('https://g2esports.com/blogs/news/g2-joins-forces-with-winamax', 'Winamax', { game: '0', league: 'lec' }),
        ...group('https://g2esports.com/blogs/news', 'Skin.Club', { game: '6' })
    ],
    'Fnatic': group(fnc, 'Sony INZONE|Red Bull|Betify|Blacklyte|GymBeam'),
    'Paper Rex': [...group(prx, 'YOU•C1000', { tier: 'main' }), ...group(prx, 'CROCIRIS|Pulsar|ZOWIE|Secretlab', { tier: 'supplier' })],
    'Cloud9': group(c9, 'JetBrains|ASUS ROG|Secretlab|Tempo|Zenni|ATTACK SHARK'),
    'Natus Vincere': group(navi, 'Logitech G|white.market|Red Bull|Napster'),
    'Sentinels': group('https://sentinels.gg/article/sentinels-and-sandisk-meet-sen-city-in-columbus', 'SanDisk', { tier: 'supplier' }),
    'Hanwha Life Esports': group('https://www.riftlens.app/teams/Hanwha%20Life%20Esports', 'Hanwha Life|Monster Energy|WILLBE PLAY|Razer|Brooks Brothers|Rockport', { game: '0' }),
    'KT Rolster': group('https://www.riftlens.app/teams/KT%20Rolster', 'KT|SOOP|KT_Y|Kbank|Jaseng Hospital of Korean Medicine|Logitech G|Whanin Pharmaceutical', { game: '0' }),
    'Dplus KIA': group('https://www.riftlens.app/teams/Dplus%20Kia', 'KIA|Logitech G|flex|Photoism|SOOP|Crocs|New Era|Montbest|Degreve|b.stage', { game: '0' }),
    'Top Esports': group('https://www.riftlens.app/teams/Top%20Esports', 'Audi|FAW Audi|Topsports|Logitech G|FOSS|TGIF|United Family Healthcare', { game: '0' }),
    'GIANTX': [
        ...group('https://giantx.gg/en/pages/partners', 'OPEL'),
        ...group('https://giantx.gg/en/blogs/news/hot-wheels-renueva-su-acuerdo-de-patrocinio-con-giantx-y-refuerza-su-apuesta-por-los-esports', 'Hot Wheels', { game: '0' }),
        ...group('https://giantx.gg/en/blogs/news/giantx-and-utamed-announce-new-partnership-agreement-2026', 'UTAMED', { game: '0' })
    ],
    'SK Gaming': group('https://www.sk-gaming.com/partners', 'REWE|Sony|nhow|SanDisk|Subway|TERRA|Matrix|RECARO|SONAX|amaran|AGON by AOC'),
    'Team Heretics': group('https://lol.fandom.com/wiki/Team_Heretics', 'Logitech G|San Miguel', { game: '0' }),
    'Gen.G': group('https://gengxperience.gg/en/partners_en', 'LG UltraGear|Logitech G|Monster Energy|Ottogi'),
    'FlyQuest': [
        ...group('https://flyquest.gg/blogs/news', 'Logitech G'),
        ...group('https://flyquest.gg/pages/partners', 'TRADEIFY')
    ],
    '100 Thieves': [
        ...group('https://100thieves.com/pages/careers', 'AT&T|Heineken|Lexus'),
        ...group('https://100thieves.com/blogs/all/working-100-thieves-welcomes-philips-norelco', 'Philips Norelco', { game: '7' })
    ],
    'FURIA': group('https://esportsradar.gg/furias-andre-akkari-on-the-organisations-recent-departures/', 'Adidas'),
    'Movistar KOI': group('https://lol.fandom.com/wiki/Movistar_KOI', 'Movistar', { game: '0' }),
    'DN SOOPers': group('https://lol.fandom.com/wiki/DN_SOOPers', 'DN Solutions', { game: '0' }),
    'Edward Gaming': group('https://lol.fandom.com/wiki/EDward_Gaming', 'Hycan', { game: '0' }),
    'Nongshim RedForce': group('https://lol.fandom.com/wiki/Nongshim_RedForce', 'Nongshim', { game: '0' }),
    'BNK FEARX': group('https://lol.fandom.com/wiki/BNK_FEARX', 'BNK Financial Group', { game: '0' }),
    'JD Gaming': group('https://lol.fandom.com/wiki/JD_Gaming', 'JD.com', { game: '0' }),
    'Bilibili Gaming': group('https://lol.fandom.com/wiki/Bilibili_Gaming', 'DreamSmart Group', { game: '0' }),
    'HANJIN BRION': group('https://lol.fandom.com/wiki/HANJIN_BRION', 'HANJIN', { game: '0' }),
    'Invictus Gaming': group('https://lol.fandom.com/wiki/Invictus_Gaming', 'Huya', { game: '0' }),
    'KIWOOM DRX': group('https://lol.fandom.com/wiki/DRX', 'KIWOOM', { game: '0' }),
    'Weibo Gaming': group('https://lol.fandom.com/wiki/Weibo_Gaming', 'Weibo', { game: '0' }),
    'Team WE': group('https://lol.fandom.com/wiki/Team_WE', 'Gigabyte', { game: '0' }),
    "Anyone's Legend": group('https://lol.fandom.com/wiki/Anyone%27s_Legend', 'Ninebot', { game: '0' }),
    'LYON': group('https://lol.fandom.com/wiki/LYON_(2024_American_Team)', 'Cinemex', { game: '0' }),
    'KRÜ Esports': group('https://valorantesports.com/en-US/teams/kru-visa', 'Visa', { game: '7', kind: 'naming', tier: 'main' }),
    'MIBR': group('https://mibr.gg/parceiros/', 'LG'),
    'Rex Regum Qeon': group('https://blog.rrqworld.com/shopeepay-rrq/', 'ShopeePay'),
    'ZETA DIVISION': group('https://zetadivision.com/partners', 'JCB'),
    'Shifters': group('https://shifters.gg/', 'Kappa', { tier: 'supplier' }),
    'Ninjas in Pyjamas': group('https://nip.gl/pages/partners', 'Red Bull'),
    'Dignitas': group('https://dignitas.gg/partners', 'MIKE AND IKE|SteelSeries'),
    'DetonatioN FocusMe': [
        ...group('https://team-detonation.net/news/50781', 'Logitech G'),
        ...group('https://team-detonation.net/news/50824', 'GameWith光'),
        ...group('https://team-detonation.net/news/50234', 'Ashikaga Bank'),
        ...group('https://team-detonation.net/team-sponsors', 'KDDI')
    ],
    'Shopify Rebellion': group('https://pressthegame.com/clubs/shopify-rebellion', 'Razer', { tier: 'supplier' }),
    'ENVY': group('https://linktr.ee/envytv', 'LAMZU|Wooting', { tier: 'supplier' }),
    'VARREL': [
        ...group('https://varrel.jp/news/2026/02/04/3798', 'GALLERIA'),
        ...group('https://varrel.jp/news/2026/07/20/4090', 'BIC CAMERA')
    ],
};
