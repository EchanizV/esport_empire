// Historical roster snapshot, summer 2026. Financial and sporting parameters are simulated.
export type RealTeam = {
    name: string;
    game: string;
    country: string;
    league: string;
    players: string[];
    nationalities: string[];
    coach?: string;
    source: string;
    residents?: string[]
};
export type RealClub = {
    name: string;
    country: string;
    teams: RealTeam[];
    cash: number;
    fans: number
};
const lecSource = 'https://www.strafe.com/news/read/lec-2026-summer-schedule-format-rosters-and-more/';
const kcSource = 'https://fr.wikipedia.org/wiki/Karmine_Corp';
const vitSource = 'https://fr.wikipedia.org/wiki/Team_Vitality';
const lec = (name: string, players: string, nations: string, coach: string): RealTeam => ({
    name,
    game: '0',
    country: 'DE',
    league: 'lec',
    players: players.split('|'),
    nationalities: nations.split('|'),
    coach,
    source: lecSource,
    residents: name === 'Karmine Corp' ? ['Busio'] : []
});
const t = (name: string, game: string, country: string, league: string, players: string, nations: string, source: string, coach?: string): RealTeam => ({ name, game, country, league, players: players.split('|'), nationalities: nations.split('|'), source, coach });
const rows: [string, string, string, string, string][] = [
    ['Fnatic', 'GB', 'Soboro|Razork|Vladi|Upset|Lospa', 'KR|ES|GR|DE|KR', 'GrabbZ'],
    ['G2 Esports', 'DE', 'BrokenBlade|SkewMond|Caps|Hans Sama|Labrov', 'DE|FR|DK|FR|GR', 'Perkz'],
    ['GIANTX', 'ES', 'Oscarinin|Isma|Jackies|Flakked|Jun', 'ES|FR|CZ|ES|KR', 'Guilhoto'],
    ['Karmine Corp', 'FR', 'Canna|Yike|kyeahoo|Caliste|Busio', 'KR|SE|KR|FR|US', 'Reapered'],
    ['Movistar KOI', 'ES', 'Myrwn|Elyoya|Jojopyun|Supa|Alvaro', 'ES|ES|CA|ES|ES', 'Melzhet'],
    ['Natus Vincere', 'UA', 'Maynter|Rhilech|Poby|SamD|Parus', 'UA|TR|KR|KR|TR', 'TheRock'],
    ['Shifters', 'CH', 'Rooster|Boukada|nuc|Paduck|Stend', 'KR|FR|FR|KR|FR', 'Striker'],
    ['SK Gaming', 'DE', 'Wunder|Skeanz|SlowQ|Jopa|Mikyx', 'DK|FR|DE|HR|SI', 'Own3r'],
    ['Team Heretics', 'ES', 'Tracyn|Daglas|Serin|Hype|Way', 'PL|PL|TR|KR|KR', 'Nukeduck'],
    ['Team Vitality', 'FR', 'Naak Nako|Lyncas|FIESTA|Carzzy|Fleshy', 'TR|LT|KR|CZ|TR', 'Pad']
];
export const realClubs: RealClub[] = rows.map(([name, country, players, nations, coach]) => ({ name, country, teams: [lec(name, players, nations, coach)], cash: 3500000, fans: 180000 }));
const kc = realClubs.find(c => c.name === 'Karmine Corp')!;
kc.teams.push(
    t('Karmine Corp Blue', '0', 'FR', 'lfl', 'Tao|Yukino|Kamiloo|Hazel|Prime', 'IT|FR|FR|FR|FR', kcSource),
    t('Karmine Corp Blue Stars', '0', 'FR', 'lfl-2', 'Koala|Oleg|Panda|Looki|Alaric', 'FR|RU|TN|HU|FR', kcSource, 'Wadi'),
    t('Karmine Corp', '21', 'FR', 'rl-main-EU', 'Vatira|Atow.|juicy', 'FR|BE|FR', 'https://www.rocketleague.com/news/karmine-corp-chase-adrenaline-at-the-2026-rocket-league-paris-major', 'Extra'),
    t('Karmine Corp', '7', 'DE', 'vct-EMEA', 'N4RRATE|SUYGETSU|LêwN|dos9|avez', 'US|RU|TR|KZ|EG', kcSource, 'ZE1SH'));
const vit = realClubs.find(c => c.name === 'Team Vitality')!;
vit.teams.push(
    t('Vitality.Bee', '0', 'FR', 'lfl', 'Potent|Dawciu|Czajek|Yakkey|Dekap', 'FR|PL|PL|RO|EG', vitSource, 'Nahovsky'),
    t('Team Vitality', '21', 'FR', 'rl-main-EU', 'stizzy|ExoTiiK|zen', 'ES|FR|FR', vitSource, 'Eversax'),
    t('Team Vitality', '6', 'FR', 'cs-ranked-EU', 'apEX|ZywOo|flameZ|ropz|mezii', 'FR|FR|IL|EE|GB', 'https://www.hltv.org/team/9565/vitality', 'XTQZZZ'));
// Additional packs can use the same schema; no automatic live roster claims.
const g2 = realClubs.find(c => c.name === 'G2 Esports')!;
g2.teams.push(
    t('G2 Esports', '7', 'US', 'vct-AM', 'jawgemo|trent|valyn|leaf|BABYBAY', 'US|US|US|US|US', 'https://www.sheepesports.com/en/articles/valorant-g2-esports-completed-2026-vct-americas-roster/en', 'JoshRT'),
    t('G2 Esports', '6', 'DE', 'cs-ranked-EU', 'huNter-|r1nkle|MATYS|NertZ|HeavyGod', 'BA|UA|SK|IL|IL', 'https://cs2sell.com/esports/teams/g2-esports/roster', 'sAw'));
vit.teams.push(t('Team Vitality', '7', 'DE', 'vct-EMEA', 'Derke|Chronicle|PROFEK|Jamppi|Sayonara', 'FI|RU|PL|FI|RO', 'https://www.vlr.gg/event/2976/vct-2026-emea-stage-2'));

// 2026 competitive-season snapshot, not the unfinished 2027 off-season.
export const realDataEdition = 'Saison 2026 — effectifs datés par source, couverture partielle (extensions VCT Stage 2 et CS2 novembre)';
const lckSource = 'https://www.sheepesports.com/en/all/transfers/lck?year=2026';
const lplSource = 'https://www.sheepesports.com/en/all/transfers/lpl?year=2026';
const lcsSource = 'https://www.sheepesports.com/en/all/transfers/lcs?game=league&tool=transfers&year=2026';
function clubWithLol(name: string, cc: string, league: string, players: string, nations: string, coach: string, source: string) {
    const c: RealClub = {
        name,
        country: cc,
        teams: [t(name, '0', league === 'lcs' ? 'US' : cc, league, players, nations, source, coach)],
        cash: 3500000,
        fans: 180000
    };
    realClubs.push(c);
    return c;
}
for (const [n, p, coach] of [
    ['T1', 'Doran|Oner|Faker|Peyz|Keria', 'Tom'],
    ['Gen.G', 'Kiin|Canyon|Chovy|Ruler|Duro', 'Ryu'],
    ['Hanwha Life Esports', 'Zeus|Kanavi|Zeka|Gumayusi|Delight', 'Homme'],
    ['Dplus KIA', 'Siwoo|Lucid|ShowMaker|Smash|Career', 'cvMax'],
    ['KT Rolster', 'PerfecT|Cuzz|Bdd|Jiwoo|Effort', 'Score'],
    ['KIWOOM DRX', 'Rich|Willer|Ucal|Aiming|Andil', 'Joker'],
    ['BNK FEARX', 'Clear|Raptor|VicLa|Taeyoon|Kellin', 'Edo'],
    ['DN SOOPers', 'DuDu|Pyosik|Clozer|Deokdam|Peter', 'oDin'],
    ['HANJIN BRION', 'Casting|Gideon|Roamer|Teddy|Namgung', 'Ssong'],
    ['Nongshim RedForce', 'Kingen|Sponge|Scout|Diable|Lehends', 'DanDy']
]) clubWithLol(n, 'KR', 'lck', p, 'KR|KR|KR|KR|KR', coach, lckSource);
const t1 = realClubs.find(c => c.name === 'T1')!;
t1.cash = 18000000;
t1.fans = 1500000;
t1.teams.push(
    t('T1 Esports Academy', '0', 'KR', 'lckcl', 'Haetae|Painter|Guti|Eclipse|Cloud', 'KR|KR|KR|KR|KR', 'https://www.sheepesports.com/en/articles/t1-esports-academy-completed-their-roster-for-2027-lck-cl-season/en'),
    t('T1', '7', 'KR', 'vct-PAC', 'stax|BuZz|Munchkin|Meteor|iZu|DH', 'KR|KR|KR|KR|KR|KR', 'https://www.vlr.gg/event/2766/valorant-champions-2026', 'KDG'),
    t('T1', '10', 'KR', 'ow-pro-KR', 'DONGHAK|ZEST|Proud|Bliss|skewed|Jasm1ne', 'KR|KR|KR|KR|KR|KR', 'https://www.owcsasia.com/teams/t1'),
    t('T1', '17', 'KR', 'generic-17-KR-1', 'EEND|Heather|Rain1ng|Type', 'KR|KR|KR|KR', 'https://pubgesports.com/en/teams/35', 'LashK'));
const fnc = realClubs.find(c => c.name === 'Fnatic')!;
fnc.teams.push(
    t('Fnatic', '7', 'DE', 'vct-EMEA', 'Boaster|Alfajer|kaajak|Cloud|crashies', 'GB|TR|PL|RU|US', 'https://www.vlr.gg/729677/giantx-vs-fnatic-vct-2026-emea-stage-2-lr1'),
    t('Fnatic', '6', 'GB', 'cs-ranked-EU', 'fEAR|jambo|jackasmo|cairne|mazay', 'UA|UA|UA|UA|UA', 'https://www.hltv.org/team/4991/fnatic'));
for (const [n, p, nat, coach] of [
    ["Anyone's Legend", 'Breathe|Tarzan|Shanks|Hope|Kael', 'CN|KR|CN|CN|KR', 'BigWei'],
    ['Bilibili Gaming', 'Bin|Xun|Knight|Viper|ON', 'CN|CN|CN|KR|CN', 'Daeny'],
    ['Edward Gaming', 'Zdz|Jiejie|BuLLDoG|Leave|Parukia', 'CN|CN|KR|CN|CN', 'Maokai'],
    ['Invictus Gaming', 'TheShy|Wei|Rookie|Assum|Meiko', 'KR|CN|KR|CN|CN', 'Helper'],
    ['JD Gaming', 'Xiaoxu|JunJia|HongQ|GALA|Vampire', 'CN|TW|TW|CN|CN', 'Tabe'],
    ['LGD Gaming', 'Burdol|Heng|Tangyuan|Shaoye|Crisp', 'KR|CN|CN|CN|CN', '1874'],
    ['LNG Esports', 'Sheer|Weiwei|Nia|1xn|MISSING', 'CN|CN|KR|CN|CN', 'LvMao'],
    ['Ninjas in Pyjamas', 'HOYA|Guwon|Care|Photic|fengyue', 'KR|KR|CN|CN|CN', 'Maizijian'],
    ['Team WE', 'Cube|Monki|Karis|About|Erha', 'CN|CN|KR|KR|CN', 'JinJin'],
    ['ThunderTalk Gaming', 'Keshi|Junhao|Heru|Ahn|Feather', 'CN|CN|CN|CN|CN', 'Noname'],
    ['Top Esports', '369|Tian|Creme|JackeyLove|Zhuo', 'CN|CN|CN|CN|CN', 'poppy'],
    ['Weibo Gaming', 'Zika|Xiaohao|Xiaohu|Elk|Jwei', 'CN|CN|CN|CN|CN', 'Clearlove']
]) clubWithLol(n, n === 'Ninjas in Pyjamas' ? 'SE' : 'CN', 'lpl', p, nat, coach, lplSource).teams[0].country = 'CN';
for (const [n, cc, p, nat, coach] of [
    ['Cloud9', 'US', 'Thanatos|Blaber|APA|Zven|Vulcan', 'KR|US|US|DK|CA', 'IWDominate'],
    ['Dignitas', 'US', 'Denathor|Dardoch|Palafox|FBI|Ignar', 'US|US|US|AU|KR', 'Swiffer'],
    ['Disguised', 'US', 'Srtty|KryRa|Callme|Sajed|Lyonz', 'US|US|KR|US|CA', 'ido'],
    ['FlyQuest', 'US', 'Gakgos|Gryffinn|Quad|Massu|Cryogen', 'TR|US|KR|CA|US', 'Thinkcard'],
    ['LYON', 'MX', 'Dhokla|Inspired|Saint|Berserker|Isles', 'US|PL|KR|KR|AU', 'Reignover'],
    ['Sentinels', 'US', 'Impact|HamBak|DARKWINGS|Rahel|Huhi', 'KR|KR|US|KR|FR', 'Goldenglue'],
    ['Shopify Rebellion', 'CA', 'Fudge|Contractz|Zinie|Bvoy|Zeyzal', 'AU|US|KR|KR|US', 'Reven']
]) {
    const c = clubWithLol(n, cc, 'lcs', p, nat, coach, lcsSource);
    c.teams[0].residents = c.teams[0].players.slice();
}
// Documented additional T1 activities not loaded until the roster and competition are audited.
export const additionalRealActivities: Record<string, {
    name: string;
    source: string;
    reason: string
}[]> = {
    T1: [
        ...['Teamfight Tactics', 'Jeux de combat', 'Fortnite', 'Warzone', 'StarCraft II'].map(name => ({ name, source: 'https://www.t1.gg/teams', reason: 'Division officielle ; effectif ou circuit à vérifier' })),
        ...['FC Online', 'Pokémon Unite', 'Riftbound'].map(name => ({ name, source: 'https://www.t1.gg/teams', reason: 'Discipline hors catalogue actif' }))
    ]
};
const tl = clubWithLol('Team Liquid', 'NL', 'lcs', 'Morgan|Josedeodo|Quid|Yeon|CoreJJ', 'KR|AR|KR|US|KR', 'Spawn', lcsSource);
tl.teams[0].name = 'Team Liquid Alienware';
tl.teams[0].residents = tl.teams[0].players.slice();
tl.teams.push(t('Team Liquid', '7', 'DE', 'vct-EMEA', 'nAts|purp0|trexx|Kicks|kamo', 'RU|RU|RU|EE|PL', 'https://www.vlr.gg/event/2976/vct-2026-emea-stage-2'));

// Supplemental documented 2026 rosters; mixed snapshot dates are intentional.
const pac26 = 'https://www.vlr.gg/679438/2026-pacific-stage-2-groups-drawn/';
const am26 = 'https://www.vlr.gg/684521/2026-vct-americas-stage-2-groups-drawn/?view=linear';
function addDocumented(name: string, hq: string, team: RealTeam) {
    const c = realClubs.find(c => c.name === name);
    if (c) c.teams.push(team);
    else realClubs.push({ name, country: hq, teams: [team], cash: 1500000, fans: 90000 });
}
addDocumented('Gen.G', 'KR', t('Gen.G', '7', 'KR', 'vct-PAC', 'Xiesta|Ash|Karon|t3xture|Efina|Raxcal', 'KR|KR|KR|KR|KR|KR', pac26));
addDocumented('KIWOOM DRX', 'KR', t('KIWOOM DRX', '7', 'KR', 'vct-PAC', 'MaKo|free1ng|HYUNMIN|Flicker|BeYN', 'KR|KR|KR|KR|KR', pac26));
addDocumented('Nongshim RedForce', 'KR', t('Nongshim RedForce', '7', 'KR', 'vct-PAC', 'WoohyuN|Xross|Rb|Francis|Dambi|Ivy', 'KR|KR|KR|KR|KR|KR', pac26));
addDocumented('Paper Rex', 'SG', t('Paper Rex', '7', 'SG', 'vct-PAC', 'invy|Jinggg|f0rsakeN|d4v41|something', 'PH|SG|ID|MY|RU', pac26));
addDocumented('DetonatioN FocusMe', 'JP', t('DetonatioN FocusMe', '7', 'JP', 'vct-PAC', 'Meiy|SSeeS|yatsuka|Caedye|Akame', 'JP|JP|JP|JP|KR', pac26));
addDocumented('100 Thieves', 'US', t('100 Thieves', '7', 'US', 'vct-AM', 'Cryocells|Asuna|vora|Timotino|bang', 'US|US|US|CA|US', am26));
addDocumented('Natus Vincere', 'UA', t('Natus Vincere', '6', 'UA', 'cs-ranked-EU', 'Aleksib|iM|b1t|w0nderful|makazze', 'FI|RO|UA|UA|UA', 'https://www.hltv.org/team/4608/natus-vincere'));
const amerStage2 = 'https://www.vlr.gg/event/2977/vct-2026-americas-stage-2/group-stage';
const pacStage2 = 'https://www.vlr.gg/event/2776/vct-2026-pacific-stage-2/group-stage';
addDocumented('Cloud9', 'US', t('Cloud9', '7', 'US', 'vct-AM', 'Zellsis|FireBallOps|v1c|OXY|Jackk', 'US|US|US|US|US', amerStage2));
addDocumented('Sentinels', 'US', t('Sentinels', '7', 'US', 'vct-AM', 'Marved|johnqt|JonahP|cortezia|Reduxx|Jerrwin', 'CA|MA|CA|BR|US|US', amerStage2));
addDocumented('Evil Geniuses', 'US', t('Evil Geniuses', '7', 'US', 'vct-AM', 'supamen|Paincakes|dgzin|zerona|bao', 'US|US|BR|US|US', amerStage2));
addDocumented('FURIA', 'BR', t('FURIA', '7', 'BR', 'vct-AM', 'C0M|eeiu|koalanoob|artzin|Shyy|basic', 'US|CA|CA|BR|CL|BR', amerStage2));
addDocumented('KRÜ Esports', 'AR', t('KRÜ Esports', '7', 'AR', 'vct-AM', 'saadhak|mwzera|Less|heat|Dantedeu5', 'AR|BR|BR|BR|AR', amerStage2));
addDocumented('Leviatán', 'AR', t('Leviatán', '7', 'AR', 'vct-AM', 'kiNgg|blowz|Sato|spike|Neon', 'CL|BR|BR|BR|AR', amerStage2));
addDocumented('MIBR', 'BR', t('MIBR', '7', 'BR', 'vct-AM', 'tex|zekken|Mazino|aspas|Verno', 'US|US|CL|BR|US', amerStage2));
addDocumented('NRG', 'US', t('NRG', '7', 'US', 'vct-AM', 'brawk|mada|skuba|Ethan|keiko', 'US|CA|US|US|GB', amerStage2));
addDocumented('ENVY', 'US', t('ENVY', '7', 'US', 'vct-AM', 'Rossy|keznit|GLYPH|Demon1|nightz', 'US|CL|US|US|US', amerStage2));
addDocumented('FULL SENSE', 'TH', t('FULL SENSE', '7', 'TH', 'vct-PAC', 'Crws|Killua|JitBoyS|primmie|seph1roth', 'TH|TH|TH|TH|TH', pacStage2));
addDocumented('Global Esports', 'IN', t('Global Esports', '7', 'IN', 'vct-PAC', 'Autumn|UdoTan|Kr1stal|xavi8k|PatMen', 'AU|KR|RU|PH|PH', pacStage2));
addDocumented('Rex Regum Qeon', 'ID', t('Rex Regum Qeon', '7', 'ID', 'vct-PAC', 'crazyguy|Kushy|xffero|Monyet|Jemkin', 'VN|ID|ID|ID|RU', pacStage2));
addDocumented('ZETA DIVISION', 'JP', t('ZETA DIVISION', '7', 'JP', 'vct-PAC', 'eKo|SugarZ3ro|SyouTa|Xdll|Absol', 'KR|JP|JP|JP|JP', pacStage2));
addDocumented('VARREL', 'JP', t('VARREL', '7', 'JP', 'vct-PAC', 'C1ndeR|Klaus|Foxy9|oonzmlp|Zexy|XuNa', 'KR|KR|KR|KR|KR|KR', pacStage2));
// November 2026 Major roster listings; not a single-date snapshot of all disciplines.
addDocumented('Team Spirit', 'RU', t('Team Spirit', '6', 'RU', 'cs-ranked-EU', 'sh1ro|magixx|tN1R|zont1x|donk', 'RU|RU|BY|UA|RU', 'https://www.hltv.org/major/team/7020/Spirit', 'hally'));
addDocumented('The MongolZ', 'MN', t('The MongolZ', '6', 'MN', 'cs-ranked-AS', 'nin9|bLitz|Techno|910|cobrazera', 'MN|MN|MN|MN|MN', 'https://www.hltv.org/major/team/6248/The%20MongolZ', 'maaRaa'));
