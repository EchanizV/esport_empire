// Publicly documented identities for the historical 2026 roster pack.
// Keys are stable real-player ID prefixes; nationalities protect against homonyms.
// Add entries here without modifying saved players or their transfer histories.
export const identitySources = {
    t1: 'https://liquipedia.net/leagueoflegends/SK_Telecom_T1',
    oner: 'https://liquipedia.net/leagueoflegends/Oner',
    tlLol: 'https://lol.fandom.com/wiki/LCS/2026_Season/Spring_Playoffs/Team_Rosters',
    yeon: 'https://liquipedia.net/leagueoflegends/Yeon',
    tlVal: 'https://www.vlr.gg/team/transactions/474/team-liquid/'
};
export const realIdentities: Record<string, {
    country: string;
    name: string;
    source: string
}> = {
    'real-0-doran-': { country: 'KR', name: 'Choi Hyeon-jun', source: identitySources.t1 },
    'real-0-oner-': { country: 'KR', name: 'Mun Hyeon-jun', source: identitySources.oner },
    'real-0-faker-': { country: 'KR', name: 'Lee Sang-hyeok', source: identitySources.t1 },
    'real-0-peyz-': { country: 'KR', name: 'Kim Soo-hwan', source: identitySources.t1 },
    'real-0-keria-': { country: 'KR', name: 'Ryu Min-seok', source: identitySources.t1 },
    'real-0-morgan-': { country: 'KR', name: 'Park Ru-han', source: identitySources.tlLol },
    'real-0-josedeodo-': { country: 'AR', name: 'Brandon Joel Villegas', source: identitySources.tlLol },
    'real-0-quid-': { country: 'KR', name: 'Lim Hyeon-seung', source: identitySources.tlLol },
    'real-0-yeon-': { country: 'US', name: 'Sean Sung', source: identitySources.yeon },
    'real-0-corejj-': { country: 'KR', name: 'Jo Yong-in', source: identitySources.tlLol },
    'real-7-nats-': { country: 'RU', name: 'Ayaz Akhmetshin', source: identitySources.tlVal },
    'real-7-purp0-': { country: 'RU', name: 'Semyon Borchev', source: identitySources.tlVal },
    'real-7-trexx-': { country: 'RU', name: 'Nikita Cherednichenko', source: identitySources.tlVal },
    'real-7-kicks-': { country: 'EE', name: 'Kimmie Laasner', source: identitySources.tlVal },
    'real-7-kamo-': { country: 'PL', name: 'Kamil Frąckowiak', source: identitySources.tlVal },
};

// Additional public identity facts. No private information; source links retained per entry.
import { realClubs } from "./real-data";
export const identityAlias = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const identityGroups: [string, string, string][] = [
    [
        "6",
        "https://www.hltv.org/stats/teams/lineups/9565/vitality",
        "apEX|Dan Madesclaire\nZywOo|Mathieu Herbaut\nflameZ|Shahar Shushan\nropz|Robin Kool\nmezii|William Merriman"
    ],
    [
        "6",
        "https://www.hltv.org/stats/teams/lineups/5995/g2?csVersion=CS2",
        "huNter-|Nemanja Kovač\nr1nkle|Artem Moroz\nMATYS|Matúš Šimko\nNertZ|Guy Iluz\nHeavyGod|Nikita Martynenko"
    ],
    [
        "6",
        "https://www.hltv.org/stats/teams/lineups/4991/fnatic",
        "fEAR|Rodion Smyk\njambo|Dmytro Semera\njackasmo|Nikita Skyba\ncairne|Artem Mushynskyi\nmazay|Volodymyr Iorhachov"
    ],
    [
        "6",
        "https://www.hltv.org/stats/teams/lineups/4608/natus-vincere?csVersion=CS2",
        "Aleksib|Aleksi Virolainen\niM|Mihai Ivan\nb1t|Valeriy Vakhovskiy\nw0nderful|Ihor Zhdanov\nmakazze|Drin Shaqiri"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/LEC/2026_Season/Versus_Season/Team_Rosters",
        "Razork|Iván Martín Díaz\nVladi|Vladimiros Kourtidis\nUpset|Elias Lipp\nLospa|Park Joon-hyeong\nBrokenBlade|Sergen Çelik\nSkewMond|Rudy Semaan\nCaps|Rasmus Borregaard Winther\nHans Sama|Steven Liv\nLabrov|Lampros Papoutsakis"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/LEC/2026_Season/Spring_Season/Team_Rosters",
        "Isma|Ismaïl Boualem\nJackies|Adam Jeřábek\nJun|Yoon Se-jun\nCanna|Kim Chang-dong\nYike|Martin Sundelin\nkyeahoo|Kang Ye-hoo\nCaliste|Caliste Henry-Hennebert\nBusio|Alan Cwalina\nMyrwn|Alex Pastor Villarejo\nElyoya|Javier Prades Batalla\nJojopyun|Joseph Joon Pyun\nSupa|David Martínez García\nAlvaro|Álvaro Fernández del Amo\nMaynter|Volodymyr Sorokin\nRhilech|Enes Uçan\nPoby|Yoon Sung-won\nSamD|Lee Jae-hoon\nParus|Polat Furkan Çiçek"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/LCK/2026_Season/Rounds_1-2/Team_Rosters",
        "Clear|Song Hyeon-min\nRaptor|Jeon Eo-jin\nVicLa|Lee Dae-kwang\nDiable|Nam Dae-geun\nTaeyoon|Kim Tae-yoon\nKellin|Kim Hyeong-gyu\nSiwoo|Jeon Si-woo\nLucid|Choi Yong-hyeok\nShowMaker|Heo Su\nSmash|Shin Geum-jae\nCareer|Oh Hyeong-seok\nKiin|Kim Gi-in\nCanyon|Kim Geon-bu\nChovy|Jeong Ji-hoon\nRuler|Park Jae-hyuk\nDuro|Joo Min-kyu\nZeus|Choi Woo-je\nKanavi|Seo Jin-hyeok\nZeka|Kim Geon-woo\nGumayusi|Lee Min-hyeong\nDelight|Yoo Hwan-joong"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/LPL/2026_Season/Split_2/Team_Rosters",
        "Breathe|Chen Chen\nTarzan|Lee Seung-yong\nShanks|Cui Xiao-Jun\nHope|Wang Jie\nKael|Kim Jin-hong\nBin|Chen Ze-Bin\nXun|Peng Li-Xun\nKnight|Zhuo Ding\nViper|Park Do-hyeon\nON|Luo Wen-Jun\nZdz|Zhu De-Zhang\nLeave|Hu Hong-Chao\nWei|Yan Yang-Wei\nNia|Zou Guang-Lu\nMeiko|Tian Ye\nXiaoxu|Xu Xing-Zu\nJunJia|Yu Chun-Chia\nHongQ|Tsai Ming-Hong\nGALA|Chen Wei\nVampire|Zhao Zhe-Can\nBurdol|Noh Tae-yoon\nHeng|Yang Cui-Heng\nTangyuan|Lin Yu-Hong\nShaoye|Qiu Guo-Bin\nKeshi|Li Qing-Hua\nJunhao|Luo Jun-Hao\nHeru|Kim Min-seong\nAhn|An Shan-Ye\nFeather|Wang Tian-Ci-Fu\nTian|Gao Tian-Liang\nCreme|Lin Jian\nJackeyLove|Yu Wen-Bo\nfengyue|Wang Run-Lai\nXiaohao|Peng Hao\nJwei|Sun Jun-Wei"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/LCS/2026_Season/Spring_Season/Team_Rosters",
        "Thanatos|Park Seung-gyu\nBlaber|Robert Huang\nAPA|Eain Stearns\nZven|Jesper Svenningsen\nVulcan|Philippe Laflamme\nPalafox|Cristian Palafox\nFBI|Ian Victor Huang\nIgnar|Lee Dong-geun\nSrtty|Jett Michael Joye\nKryRa|Christian Rahaian\nCallme|Oh Ji-hoon\nSajed|Sajed Ziade\nLyonz|Pedro Luis Peralta\nGakgos|İbrahim Samet Bulut\nGryffinn|Johnson Le\nQuad|Song Su-hyeong\nMassu|Fahad Abdulmalek\nCryogen|Michael Luu\nDhokla|Niship Doshi\nInspired|Kacper Słoma\nSaint|Kang Sung-in\nBerserker|Kim Min-cheol\nIsles|Jonah Rosario\nImpact|Jeong Eon-young\nHamBak|Ham Yoo-jin\nDARKWINGS|Isaac Chou\nRahel|Cho Min-seong\nHuhi|Choi Jae-hyun\nFudge|Ibrahim Allami\nContractz|Juan Arturo Garcia\nZinie|Yoo Baek-jin\nBvoy|Ju Yeong-hoon"
    ],
    [
        "7",
        "https://www.vlr.gg/272928/t1-part-ways-with-three-players",
        "stax|Kim Gu-taek\nBuZz|Yu Byeong-cheol\nMunchkin|Byeon Sang-beom\nMeteor|Kim Tae-oh\niZu|Ham Woo-ju\nDH|Kang Dong-ho"
    ],
    [
        "7",
        "https://en.wikipedia.org/wiki/Fnatic",
        "Boaster|Jake Howlett\nAlfajer|Emir Ali Beder\nkaajak|Kajetan Haremski\nCloud|Kirill Nekhozhin\ncrashies|Austin Roberts"
    ],
    [
        "7",
        "https://liquipedia.net/valorant/Portal:Teams/EMEA",
        "Derke|Nikita Sirmitev\nChronicle|Timofey Khromov\nPROFEK|Dawid Święć\nJamppi|Elias Olkkonen\nSayonara|Ștefan Mîtcu"
    ],
    [
        "7",
        "https://liquipedia.net/valorant/Portal:Teams/America",
        "Cryocells|Matthew Dylan Panganiban\nAsuna|Peter Mazuryk\nvora|Jordan Pulwer\nTimotino|Timothée Lavigne Dupont\nbang|Sean Christian Bezerra\njawgemo|Alexander Mor\ntrent|Trent Cairns\nvalyn|Jacob Batio\nleaf|Nathan Orf\nBABYBAY|Andrej Francisty\nsupamen|Phat Le\nPaincakes|Jake Hass\ndgzin|Douglas De Santana Da Silva\nzerona|Javan Varela\nbao|Bao Nguyen"
    ],
    [
        "7",
        "https://liquipedia.net/valorant/Portal:Teams/Asia_Pacific",
        "invy|Adrian Jiggs Aisa Reyes\nf0rsakeN|Jason Susanto\nsomething|Ilia Petrov\nFlicker|Yoon Tae-hee\nMaKo|Kim Myeong-kwan\nKaron|Kim Won-tae\nt3xture|Kim Na-ra\nRaxcal|Kim Min-seok\nDambi|Lee Hyuk-kyu\nFrancis|Kim Mu-bin\nIvy|Park Sung-hyeon\nRb|Goo Sang-min\nUdoTan|Go Kyung-won\nXross|Jung Hwan"
    ],
    [
        "7",
        "https://liquipedia.net/esports/Asian_Champions_League/2025",
        "Jinggg|Wang Jing Jie\nd4v41|Khalish Rusyaidee"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/188/cloud9/",
        "Zellsis|Jordan Montemurro\nFireBallOps|Cameron Tomaselli\nv1c|Victor Truong\nJackk|Jack Foote"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/2/sentinels/",
        "Marved|Jimmy Nguyen\nJonahP|Jonah Pulice\ncortezia|Gabriel Cortez\nReduxx|Yassin Aboulalazm\nJerrwin|Gurjiwan Gill"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/2406/furia/",
        "C0M|Corbin Lee\neeiu|Daniel Vucenovic\nkoalanoob|Gianfranco Potestio\nartzin|Arthur Araujo\nShyy|Fabian Usnayo\nbasic|Luis Henrique Ferlin Tessaro"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/2355/kr-esports/",
        "saadhak|Matias Delipetro\nmwzera|Leonardo Serrati\nLess|Felipe de Loyola Basso\nDantedeu5|Jesús Federico Larrosa"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/7386/mibr/",
        "tex|Ian Botsch\nzekken|Zachary Patrone\nMazino|Roberto Rivas\naspas|Erick Santos\nVerno|Andrew Maust"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/1034/nrg-esports/",
        "brawk|Brock Somerhalder\nskuba|Logan Jenkins\nkeiko|Georgio Sanassy"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/427/envy/",
        "Rossy|Daniel Abedrabbo\nkeznit|Angelo Mori\nGLYPH|Conner Garcia\nDemon1|Max Mazanov\nnightz|Christian Smith"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/8877/karmine-corp/",
        "N4RRATE|Marshall Massey\nSUYGETSU|Dmitry Ilyushin\navez|Hazem Khaled"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/17/gen-g/",
        "Efina|Kim Nak-yeon"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/8185/drx/",
        "free1ng|No Ha-jun\nHYUNMIN|Song Hyun-min\nBeYN|Kang Ha-bin"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/278/detonation-focusme/",
        "Caedye|Amon Mateus Okakura\nyatsuka|Kazuya Ikeda\nSSeeS|Tomonori Okimura"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/4050/full-sense/",
        "Killua|Tanate Teerasawad\nCrws|Thanamethk Mahatthananuyut\nprimmie|Papaphat Sriprapha\nJitBoyS|Jittana Nokngam\nseph1roth|Chinnakrit Phoojaroen"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/918/global-esports/",
        "PatMen|Patrick Mendoza\nxavi8k|Xavier Juan\nAutumn|Kale Dunne"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/5448/zeta-division/",
        "SugarZ3ro|Shota Watanabe\nXdll|Yuto Mizomori\nAbsol|Kazuki Fujinoki\nSyouTa|Shota Aoki"
    ],
    [
        "7",
        "https://www.vlr.gg/team/transactions/11229/varrel/",
        "Foxy9|Jung Jae-sung\nKlaus|Kim Min-hyuk\noonzmlp|Shin Sang-beom\nZexy|Jang Suk-hyun\nC1ndeR|Ko Jae-hyuk"
    ],
    [
        "7",
        "https://www.vlr.gg/790052/kingg-tips-his-crown-says-farewell-to-leviat-n",
        "kiNgg|Francisco Aravena\nblowz|Guilherme Oliviera\nSato|Eduardo Kenzo Nagahama Sato\nspike|Rodrigo Lombardi\nNeon|Bruno Rodríguez"
    ],
    [
        "7",
        "https://www.vlr.gg/778098/nongshim-redforce-says-goodbye-to-dambi",
        "WoohyuN|Moon Woo-hyun"
    ],
    [
        "21",
        "https://liquipedia.net/rocketleague/Team_Vitality",
        "stizzy|Gaspar Rosalen Andres\nExoTiiK|Brice Bigeard\nzen|Alexis Bernier"
    ],
    [
        "21",
        "https://fr.wikipedia.org/wiki/Gentle_Mates",
        "juicy|Charles Sabiani"
    ],
    [
        "10",
        "https://liquipedia.net/overwatch/T1",
        "DONGHAK|Kim Min-sung\nZEST|Kim Hyun-woo\nProud|Hong Suk-jin\nBliss|Kim So-myung\nskewed|Kim Min-seok\nJasm1ne|Jeong Jong-min"
    ],
    [
        "17",
        "https://liquipedia.net/pubg/T1",
        "EEND|Roh Tae-young\nHeather|Cha Ji-hun\nRain1ng|Kim Jong-myung\nType|Lee Jin-woo"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Shifters",
        "Rooster|Shin Yun-hwan\nBoukada|Mehdi Lahlou\nnuc|Ilias Bizriken\nPaduck|Park Seok-hyeon\nStend|Paul Lardin"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Esports_World_Cup_2026/Online_Qualifiers/EMEA/Team_Rosters",
        "Wunder|Martin Nordahl Hansen\nSkeanz|Duncan Marquet\nSlowQ|Seo Ye-bit\nJopa|Josip Čančar\nMikyx|Mihael Mehle"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Team_Heretics",
        "Tracyn|Sebastian Wojtoń\nDaglas|Kacper Dagiel\nSerin|Tolga Ölmez\nHype|Byeon Jeong-hyeon\nWay|Han Gil"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Vitality.Bee",
        "Potent|Mehdi Ahmed Bouchaffra\nDawciu|Dawid Drzyzga\nCzajek|Mateusz Czajka\nYakkey|Darius Eduard Bistrian\nDekap|Waleed Mohammed Ismail"
    ],
    [
        "0",
        "https://www.sheepesports.com/en/articles/lec-all-players-out-of-contract-in-2026/en",
        "Oscarinin|Óscar Muñoz Jiménez\nFlakked|Víctor Lirola Tortosa\nSoboro|Lim Seong-min\nLyncas|Linas Nauncikas\nFIESTA|An Hyeon-seo\nCarzzy|Matyáš Orság\nFleshy|Kadir Kemiksiz"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Tao_(Xu_Hongtao_Alessandro)",
        "Tao|Xu Hongtao Alessandro"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Yukino",
        "Yukino|Johnny Hoang Dang"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Prime_(Olivier_Payet)",
        "Prime|Olivier Payet"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Hazel_(Costin_Pestri%C8%9Bu)",
        "Hazel|Costin Pestrițu"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/Karmine_Corp_Blue_Stars",
        "Koala|Alexis Gonzalez\nOleg|Oleg Karkachev\nPanda|Hamza Siala\nAlaric|Erwin Cader"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/Kamiloo",
        "Kamiloo|Kamil Bruno Mehdi Wahid Haudegond"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/Looki",
        "Looki|Rocco Palfi"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/Naak_Nako",
        "Naak Nako|Kaan Okan"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/DRX",
        "Rich|Lee Jae-won\nWiller|Kim Jeong-hyeon\nUcal|Son Woo-hyeon\nAiming|Kim Ha-ram\nAndil|Mun Gwan-bin"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/DN_SOOPers",
        "DuDu|Lee Dong-ju\nPyosik|Hong Chang-hyeon\nClozer|Lee Ju-hyeon\nDeokdam|Seo Dae-gil\nPeter|Jeong Yoon-su\nBuLLDoG|Lee Tae-young"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/HANJIN_BRION",
        "Casting|Shin Min-je\nGideon|Kim Min-seong\nRoamer|Jo Woo-jin\nTeddy|Park Jin-seong\nNamgung|Namgung Seong-hoon"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Nongshim_RedForce",
        "Kingen|Hwang Seong-hoon\nSponge|Bae Young-jun\nScout|Lee Ye-chan\nLehends|Son Si-woo"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/T1_Esports_Academy",
        "Haetae|Sim Su-hyeon\nPainter|Kim Eun-hu\nGuti|Moon Jung-hwan\nCloud|Moon Hyeon-ho\nEclipse|Kim Min-joon"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/LNG_Esports",
        "Sheer|Xu Wen-Jie\n1xn|Li Sau Nam\nMISSING|Lou Yun-Feng"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Ninjas_in_Pyjamas.CN",
        "HOYA|Yoon Yong-ho\nGuwon|Koo Kwan-mo\nCare|Yang Jie\nAssum|Zou Wei\nZhuo|Wang Xu-Zhuo"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Team_WE",
        "Cube|Dai Yi\nMonki|Wang Meng-Qi\nKaris|Kim Hong-jo\nAbout|Moon Hyeong-seok\nErha|Shi Xu-Ye"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/KT_Rolster",
        "PerfecT|Lee Seung-min\nCuzz|Moon Woo-chan\nBdd|Gwak Bo-seong\nEffort|Lee Sang-ho"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/Jiwoo",
        "Jiwoo|Jung Ji-woo"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/EDward_Gaming",
        "Jiejie|Zhao Li-Jie\nParukia|Wang Ping-Yang"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Invictus_Gaming",
        "TheShy|Kang Seung-lok\nRookie|Song Eui-jin"
    ],
    [
        "0",
        "https://lol.fandom.com/wiki/Weibo_Gaming",
        "Zika|Tang Hua-Yu\nXiaohu|Li Yuan-Hao\nElk|Zhao Jia-Hao"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/Portal:Teams/China",
        "Crisp|Liu Qingsong\nWeiwei|Wei Bohan\n369|Bai Jiahao"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/Denathor",
        "Denathor|Noah Erikson"
    ],
    [
        "0",
        "https://liquipedia.net/leagueoflegends/Dardoch",
        "Dardoch|Joshua Hartnett"
    ],
    [
        "21",
        "https://liquipedia.net/rocketleague/Portal:Teams",
        "Vatira|Axel Touret\nAtow.|Tristan Soyez"
    ],
    [
        "7",
        "https://www.vlr.gg/412369/rrq-round-off-roster-with-kush-and-warbirds",
        "crazyguy|Ngô Công Anh\nKushy|Bryan Carlos Setiawan\nxffero|David Monangin\nMonyet|Cahya Nugraha\nJemkin|Maksim Batorov"
    ],
    [
        "7",
        "https://liquipedia.net/valorant/Karmine_Corp",
        "LêwN|Burak Alkan\ndos9|Dastan Zhumagali"
    ],
    [
        "7",
        "https://www.vlr.gg/783489/a-sensational-pickup-oxy-joins-sentinels",
        "OXY|Francis Hoang\njohnqt|Mohamed Amine Ouarid"
    ],
    [
        "7",
        "https://www.vlr.gg/599361/dfm-ushers-in-the-new-year-with-a-new-roster",
        "Meiy|Ibuki Seki\nAkame|Yu Gwang-hui\nXiesta|Jung Si-hwan\nAsh|Ha Hyun-cheol"
    ],
    [
        "7",
        "https://liquipedia.net/valorant/Kr1stal",
        "Kr1stal|Savva Fedorov"
    ],
    [
        "7",
        "https://www.strafe.com/player/xuna-valorant-7ae10d/",
        "XuNa|Kim Tae-geon"
    ]
];
for (const [game, source, rows] of identityGroups) for (const row of rows.split("\n")) {
    const [alias, name] = row.split("|");
    for (const club of realClubs) for (const t of club.teams) if (t.game === game) t.players.forEach((p, i) => {
        if (identityAlias(p) === identityAlias(alias)) realIdentities[`real-${game}-${identityAlias(p)}-`] = { country: t.nationalities[i], name, source };
    });
}
Object.assign(realIdentities, {
    'real-0-photic-': { country: 'CN', name: 'Ying Qi-Shen', source: 'https://lol.fandom.com/wiki/Photic' },
    'real-0-zeyzal-': { country: 'US', name: 'Tristan Stidam', source: 'https://liquipedia.net/leagueoflegends/Zeyzal' },
    'real-7-heat-': { country: 'BR', name: 'Olavo Marcelo Saabi Batista Lemes', source: 'https://liquipedia.net/valorant/Heat' },
    'real-7-mada-': { country: 'CA', name: 'Adam Pampuch', source: 'https://liquipedia.net/valorant/Mada' },
    'real-7-ethan-': { country: 'US', name: 'Ethan Cole Arnold', source: 'https://liquipedia.net/valorant/Ethan' },
    'real-7-eko-': { country: 'KR', name: 'Yeom Wang-ryong', source: 'https://liquipedia.net/valorant/EKo' }
});
for (const [alias, country, name, team] of [
    ['sh1ro', 'RU', 'Dmitry Sokolov', '7020/Spirit'],
    ['magixx', 'RU', 'Boris Vorobiev', '7020/Spirit'],
    ['tn1r', 'BY', 'Andrey Tatarinovich', '7020/Spirit'],
    ['zont1x', 'UA', 'Myroslav Plakhotia', '7020/Spirit'],
    ['donk', 'RU', 'Danil Kryshkovets', '7020/Spirit'],
    ['nin9', 'MN', 'Yesuntumur Gantulga', '6248/The%20MongolZ'],
    ['blitz', 'MN', 'Garidmagnai Byambasuren', '6248/The%20MongolZ'],
    ['techno', 'MN', 'Sodbayar Munkhbold', '6248/The%20MongolZ'],
    ['910', 'MN', 'Usukhbayar Banzragch', '6248/The%20MongolZ'],
    ['cobrazera', 'MN', 'Anarbileg Uuganbayar', '6248/The%20MongolZ']
]) realIdentities['real-6-' + alias + '-'] = { country, name, source: 'https://www.hltv.org/major/team/' + team };
