import { balanceBrand } from './sponsor-prestige';
import { subregions } from './geography';
export const commercialMarkets = [{ id: 'GLOBAL', name: 'International' }, ...subregions.map(x => ({ id: x.id, name: x.name }))];
export const sponsorCategories = [
    'Matériel gaming',
    'Informatique & électronique',
    'Télécommunications',
    'Équipementier',
    'Mode & luxe',
    'Alimentation & boissons',
    'Automobile & mobilité',
    'Banque & assurance',
    'Commerce & e-commerce',
    'Médias & divertissement',
    'Logiciels & services',
    'Voyage & tourisme',
    'Énergie & industrie',
    'Santé & bien-être',
    'Autres'
];
export type Brand = {
    id: string;
    name: string;
    category: string;
    minFans: number;
    base: number;
    market: string;
    naming: boolean;
    fictional?: boolean;
    prestige?: string;
    aliases?: string[];
    markets?: string[]
};
// Real names are hypothetical prospects only. No actual commercial relationship, logo or financial data is asserted.
const rows: [string, string, string, number, number, string][] = [
    [
        'GLOBAL',
        'Matériel gaming',
        'Logitech G|Razer|SteelSeries|Corsair|HyperX|ROCCAT|ZOWIE|Alienware|Secretlab|Elgato|Turtle Beach|Thrustmaster|Fanatec|SCUF|DXRacer|noblechairs|Endgame Gear|Glorious',
        1500,
        2200,
        ''
    ],
    [
        'GLOBAL',
        'Informatique & électronique',
        'AMD|Intel|NVIDIA|ASUS|MSI|Gigabyte|Acer|Lenovo|HP|Dell|Samsung|LG|Sony|Panasonic|BenQ|AOC|Philips|Kingston|Western Digital|Seagate|Crucial|Qualcomm|Apple|Microsoft|Google',
        8000,
        4500,
        ''
    ],
    [
        'EUW',
        'Télécommunications',
        'Orange|Free|SFR|Bouygues Telecom|Vodafone|Deutsche Telekom|O2|BT|EE|Telefónica|Swisscom|Proximus|KPN|NOS|MEO',
        3000,
        3500,
        ''
    ],
    ['EUNE', 'Télécommunications', 'Telia|Telenor|Elisa|Play|A1|Tele2', 2500, 2400, ''],
    ['CN', 'Télécommunications', 'China Mobile|China Unicom|China Telecom', 6000, 4500, ''],
    ['KR', 'Télécommunications', 'SK Telecom|KT|LG Uplus', 6000, 4500, ''],
    ['JP', 'Télécommunications', 'NTT DOCOMO|KDDI|SoftBank', 6000, 4500, ''],
    ['NA', 'Télécommunications', 'Verizon|AT&T|T-Mobile|Bell|Rogers|Telus', 6000, 4500, ''],
    ['MENA', 'Télécommunications', 'stc|e&|du|Ooredoo|Zain|Maroc Telecom', 2500, 3500, ''],
    ['SEA', 'Télécommunications', 'Singtel|Globe|Smart|AIS|Telkomsel|Viettel', 2000, 2000, ''],
    ['BR', 'Télécommunications', 'Vivo|Claro|TIM Brasil', 2000, 2000, ''],
    ['LATAM', 'Télécommunications', 'Telcel|Movistar|Entel', 2000, 2000, ''],
    ['OCE', 'Télécommunications', 'Telstra|Optus|Spark', 2500, 2400, ''],
    ['SA-ASIA', 'Télécommunications', 'Jio|Airtel|Vi', 2500, 2400, ''],
    ['SSA', 'Télécommunications', 'MTN|Vodacom|Cell C', 1000, 1200, ''],
    ['CIS', 'Télécommunications', 'MTS|Beeline|Kcell', 1500, 1800, ''],
    [
        'GLOBAL',
        'Équipementier',
        'Nike|Adidas|Puma|Under Armour|New Balance|Asics|Reebok|Kappa|Hummel|Joma|Umbro|Champion|Mizuno|Fila|Decathlon',
        8000,
        4000,
        ''
    ],
    [
        'GLOBAL',
        'Mode & luxe',
        'Uniqlo|H&M|Zara|Levi’s|Lacoste|The North Face|Vans|Carhartt WIP|Louis Vuitton|Gucci|Dior|Prada|Balenciaga|Hugo Boss|Casio|Swatch|Rolex|Tissot',
        15000,
        6000,
        ''
    ],
    [
        'GLOBAL',
        'Alimentation & boissons',
        'Red Bull|Monster Energy|Coca-Cola|Pepsi|Gatorade|Powerade|Prime|Nestea|Lipton|McDonald’s|Burger King|KFC|Subway|Pizza Hut|Domino’s|Taco Bell|Doritos|Pringles|Oreo|KitKat|Haribo|Nestlé|Danone|Kellogg’s|Starbucks',
        3000,
        3300,
        ''
    ],
    [
        'GLOBAL',
        'Automobile & mobilité',
        'BMW|Mercedes-Benz|Audi|Porsche|Volkswagen|Toyota|Honda|Hyundai|Kia|Ford|Renault|Peugeot|Citroën|Nissan|Volvo|Tesla|BYD|Michelin|Bridgestone|Uber|Bolt|Lime',
        12000,
        6000,
        ''
    ],
    [
        'GLOBAL',
        'Banque & assurance',
        'Visa|Mastercard|PayPal|Revolut|Wise|American Express|Allianz|AXA|HSBC|BNP Paribas|Santander|Société Générale|Crédit Agricole|Citi|JPMorgan Chase|ING',
        10000,
        5000,
        ''
    ],
    [
        'GLOBAL',
        'Commerce & e-commerce',
        'Amazon|eBay|AliExpress|Temu|Rakuten|Carrefour|Lidl|Aldi|Auchan|Walmart|Costco|IKEA|Fnac|Darty|Boulanger|LDLC|Cdiscount|Best Buy|MediaMarkt',
        2000,
        2600,
        ''
    ],
    [
        'GLOBAL',
        'Médias & divertissement',
        'Netflix|Disney+|Spotify|Deezer|Twitch|YouTube|TikTok|Discord|Canal+|Crunchyroll|Warner Bros.|Universal Music|Sony Music|LEGO',
        8000,
        4200,
        ''
    ],
    [
        'GLOBAL',
        'Logiciels & services',
        'Adobe|Salesforce|SAP|Oracle|IBM|Cisco|Cloudflare|OVHcloud|NordVPN|Surfshark|Proton|Notion|Canva|GitHub|Atlassian|Zoom|Dropbox',
        2500,
        3000,
        ''
    ],
    [
        'GLOBAL',
        'Voyage & tourisme',
        'Air France|KLM|Lufthansa|British Airways|Emirates|Qatar Airways|Turkish Airlines|Singapore Airlines|Korean Air|Japan Airlines|Booking.com|Airbnb|Accor|Hilton|Marriott',
        10000,
        5500,
        ''
    ],
    [
        'GLOBAL',
        'Énergie & industrie',
        'EDF|Engie|TotalEnergies|Shell|BP|Siemens|Schneider Electric|Bosch|3M|General Electric',
        12000,
        5200,
        ''
    ],
    [
        'GLOBAL',
        'Santé & bien-être',
        'Optimum Nutrition|Myprotein|Gymshark|Fitness Park|Basic-Fit|Strava|Garmin|Withings|Headspace|Technogym',
        1500,
        2000,
        ''
    ],
    [
        'CN',
        'Informatique & électronique',
        'Xiaomi|Huawei|Honor|OPPO|vivo|OnePlus|realme|TCL|Hisense|iQOO|RedMagic|DJI|Anker|Meizu',
        3000,
        3500,
        ''
    ],
    ['CN', 'Commerce & e-commerce', 'JD.com|Taobao|Tmall|Pinduoduo|Meituan|Suning|Xianyu', 4000, 4000, ''],
    ['CN', 'Médias & divertissement', 'Tencent|NetEase|Bilibili|Douyu|Huya|Kuaishou|iQIYI|Weibo', 6000, 4500, ''],
    ['CN', 'Alimentation & boissons', 'Wahaha|Yili|Mengniu|Heytea|Luckin Coffee|Mixue|Nongfu Spring', 2000, 2500, ''],
    ['CN', 'Automobile & mobilité', 'Geely|NIO|XPeng|Li Auto|Great Wall Motor|Chery|SAIC Motor', 9000, 5000, ''],
    ['CN', 'Équipementier', 'Li-Ning|Anta|361 Degrees|Xtep', 3500, 3500, ''],
    ['KR', 'Automobile & mobilité', 'Renault Korea|KG Mobility|Genesis', 8000, 4800, ''],
    ['KR', 'Banque & assurance', 'KB Kookmin Bank|Shinhan Bank|Hana Bank|Woori Bank', 4000, 3500, ''],
    ['KR', 'Santé & bien-être', 'Bodyfriend|Jung Kwan Jang|SPOANY', 1500, 2000, ''],
    ['JP', 'Automobile & mobilité', 'Subaru|Mazda|Suzuki|Mitsubishi Motors|Daihatsu', 8000, 4800, ''],
    ['NA', 'Automobile & mobilité', 'Chevrolet|GMC|Rivian|Lucid Motors', 8000, 4800, ''],
    ['NA', 'Santé & bien-être', 'Planet Fitness|Crunch Fitness|GNC|Anytime Fitness', 1500, 2000, ''],
    ['EUW', 'Automobile & mobilité', 'SEAT|Cupra|Škoda|Fiat|Alpine|Dacia', 8000, 4800, ''],
    ['EUW', 'Santé & bien-être', 'ON AIR Fitness|Keepcool|PureGym', 1500, 2000, ''],
    ['EUNE', 'Santé & bien-être', 'SATS|McFIT', 1500, 2000, ''],
    ['BR', 'Automobile & mobilité', 'Localiza|Movida', 3000, 2500, ''],
    ['BR', 'Santé & bien-être', 'Smart Fit|Growth Supplements', 1500, 2000, ''],
    ['CN', 'Santé & bien-être', 'Keep|SuperMonkey', 1500, 2000, ''],
    ['SEA', 'Automobile & mobilité', 'VinFast|PROTON Automobile|Perodua', 4000, 3500, ''],
    ['SA-ASIA', 'Automobile & mobilité', 'Tata Motors|Mahindra|Maruti Suzuki', 4000, 3500, ''],
    ['KR', 'Commerce & e-commerce', 'Coupang|Gmarket|Olive Young|Lotte', 3000, 3200, ''],
    ['KR', 'Médias & divertissement', 'Naver|Kakao|SOOP|CJ ENM', 3500, 3500, ''],
    ['KR', 'Alimentation & boissons', 'Nongshim|Samyang|Binggrae|Orion|Paris Baguette', 1800, 2300, ''],
    ['JP', 'Commerce & e-commerce', 'Mercari|Don Quijote|Yodobashi Camera|Bic Camera', 2000, 2500, ''],
    ['JP', 'Alimentation & boissons', 'Suntory|Calbee|Nissin|Meiji|Glico|Ajinomoto', 2000, 2500, ''],
    ['SEA', 'Commerce & e-commerce', 'Shopee|Lazada|Tokopedia|Grab|Gojek', 2000, 2400, ''],
    ['SEA', 'Alimentation & boissons', 'Jollibee|Indomie|Milo|Kopiko|Gong cha', 1000, 1600, ''],
    ['MENA', 'Commerce & e-commerce', 'Noon|Jarir|Extra|Careem', 2000, 3000, ''],
    ['MENA', 'Banque & assurance', 'Al Rajhi Bank|Emirates NBD|Saudi National Bank|QNB', 8000, 5000, ''],
    ['BR', 'Banque & assurance', 'Nubank|Itaú|Bradesco|Banco do Brasil|PicPay', 2000, 2200, ''],
    ['BR', 'Commerce & e-commerce', 'Magazine Luiza|Mercado Livre|iFood|Casas Bahia', 2000, 2200, ''],
    ['LATAM', 'Commerce & e-commerce', 'Mercado Libre|Rappi|Falabella|Coppel', 1500, 1800, ''],
    ['SA-ASIA', 'Commerce & e-commerce', 'Flipkart|Myntra|Swiggy|Zomato|Tata Neu', 1500, 1800, ''],
    ['OCE', 'Commerce & e-commerce', 'JB Hi-Fi|Harvey Norman|Woolworths|Coles', 2000, 2400, ''],
    ['SSA', 'Commerce & e-commerce', 'Takealot|Shoprite|Pick n Pay', 800, 1200, ''],
    ['CIS', 'Commerce & e-commerce', 'Ozon|Wildberries|Kaspi.kz', 1000, 1600, ''],
    ['EUNE', 'Commerce & e-commerce', 'Allegro|CD Projekt|Żabka|Kaufland', 1500, 2200, ''],
    [
        'EUW',
        'Autres',
        'La Poste|SNCF|RATP|Back Market|BlaBlaCar|Doctolib|Vinted|E.Leclerc|Intermarché|Monoprix',
        1500,
        2300,
        ''
    ],
];
const baseCatalog: Brand[] = [
    {
        id: 'local-digital',
        name: 'Pixel Local',
        category: 'Autres',
        minFans: 0,
        base: 750,
        market: 'GLOBAL',
        naming: false,
        fictional: true
    },
    {
        id: 'local-retail',
        name: 'Arena Corner',
        category: 'Autres',
        minFans: 0,
        base: 600,
        market: 'GLOBAL',
        naming: false,
        fictional: true
    },
    {
        id: 'local-tech',
        name: 'Circuit Atelier',
        category: 'Matériel gaming',
        minFans: 0,
        base: 850,
        market: 'GLOBAL',
        naming: false,
        fictional: true
    },
    {
        id: 'gear',
        name: 'HyperCore',
        category: 'Matériel gaming',
        minFans: 100,
        base: 900,
        market: 'GLOBAL',
        naming: true,
        fictional: true
    },
    {
        id: 'apparel',
        name: 'Northline',
        category: 'Équipementier',
        minFans: 1000,
        base: 1800,
        market: 'GLOBAL',
        naming: true,
        fictional: true
    },
    {
        id: 'telecom',
        name: 'PulseNet',
        category: 'Télécommunications',
        minFans: 10000,
        base: 4500,
        market: 'GLOBAL',
        naming: true,
        fictional: true
    },
    {
        id: 'main',
        name: 'Vertex Digital',
        category: 'Partenaire principal',
        minFans: 50000,
        base: 9000,
        market: 'GLOBAL',
        naming: true,
        fictional: true
    },
    ...rows.flatMap(([market, category, names, minFans, base]) => names.split('|').map(name => ({
        id: 'brand-' + name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') + (name === 'Vivo' ? '-br' : ''),
        name,
        category,
        minFans,
        base,
        market,
        naming: true
    })))
];
// These are curated target markets for prospecting, not a claim about every country where a brand sells.
// IDs and names of existing brands are preserved for saved contracts.
const regionalTargets: Record<string, string[]> = {
    'Basic-Fit': ['EUW', 'EUNE'],
    'Fitness Park': ['EUW'],
    'Withings': ['EUW', 'NA', 'JP'],
    'Gymshark': ['EUW', 'EUNE', 'NA', 'OCE'],
    'Myprotein': ['EUW', 'EUNE', 'NA', 'KR', 'JP', 'OCE', 'SEA', 'SA-ASIA'],
    'Renault': ['EUW', 'EUNE', 'BR', 'LATAM', 'MENA', 'SSA', 'SA-ASIA'],
    'Peugeot': ['EUW', 'EUNE', 'BR', 'LATAM', 'MENA', 'SSA'],
    'Citroën': ['EUW', 'EUNE', 'BR', 'LATAM', 'MENA'],
    'Ford': ['NA', 'EUW', 'EUNE', 'BR', 'LATAM', 'OCE', 'SSA'],
    'Bolt': ['EUW', 'EUNE', 'MENA', 'SSA'],
    'Lime': ['EUW', 'EUNE', 'NA', 'OCE'],
    'Revolut': ['EUW', 'EUNE', 'NA', 'OCE', 'JP', 'BR'],
    'BNP Paribas': ['EUW', 'EUNE'],
    'Société Générale': ['EUW', 'EUNE'],
    'Crédit Agricole': ['EUW'],
    'Santander': ['EUW', 'BR', 'LATAM', 'NA'],
    'ING': ['EUW', 'EUNE', 'OCE'],
    'Carrefour': ['EUW', 'EUNE', 'BR', 'LATAM', 'MENA'],
    'Lidl': ['EUW', 'EUNE', 'NA'],
    'Aldi': ['EUW', 'EUNE', 'NA', 'OCE'],
    'Auchan': ['EUW', 'EUNE'],
    'Walmart': ['NA', 'LATAM', 'CN', 'SA-ASIA'],
    'Costco': ['NA', 'KR', 'JP', 'CN', 'EUW', 'OCE', 'LATAM'],
    'Fnac': ['EUW'], 'Darty': ['EUW'], 'Boulanger': ['EUW'],
    'LDLC': ['EUW'], 'Cdiscount': ['EUW'], 'Best Buy': ['NA'],
    'MediaMarkt': ['EUW', 'EUNE', 'MENA'],
    'Canal+': ['EUW', 'EUNE', 'SSA'], 'Deezer': ['EUW', 'BR'],
    'Rakuten': ['JP', 'EUW', 'NA'], 'OVHcloud': ['EUW', 'NA'],
    'Air France': ['EUW'], 'KLM': ['EUW'], 'Lufthansa': ['EUW'],
    'British Airways': ['EUW'], 'Emirates': ['MENA'], 'Qatar Airways': ['MENA'],
    'Turkish Airlines': ['MENA'], 'Singapore Airlines': ['SEA'],
    'Korean Air': ['KR'], 'Japan Airlines': ['JP'],
    'EDF': ['EUW'], 'Engie': ['EUW', 'EUNE', 'BR'],
    'Decathlon': ['EUW', 'EUNE', 'CN', 'SEA', 'SA-ASIA', 'BR', 'MENA', 'SSA'],
    'Orange': ['EUW', 'EUNE', 'MENA', 'SSA'],
    'Vodafone': ['EUW', 'EUNE', 'MENA', 'SSA', 'OCE'],
    'Telefónica': ['EUW', 'LATAM', 'BR'],
    'Smart Fit': ['BR', 'LATAM'], 'Anytime Fitness': ['NA', 'JP', 'KR', 'OCE', 'SEA', 'EUW'],
    'PureGym': ['EUW', 'EUNE', 'MENA', 'NA'],
    'McFIT': ['EUW', 'EUNE'],
    'Genesis': ['KR', 'NA', 'EUW', 'MENA', 'OCE'],
};

export const brandCatalog: Brand[] = baseCatalog.map(brand => {
    const markets = regionalTargets[brand.name];
    return balanceBrand({
        ...brand,
        market: markets?.[0] ?? brand.market,
        ...(markets ? { markets } : {}),
        ...(brand.name === 'Renault Korea' ? { aliases: ['Samsung Motors', 'Renault Samsung Motors', 'Renault Korea Motors'] } : {}),
        ...(brand.name === 'PROTON Automobile' ? { aliases: ['Proton'] } : {})
    });
});

export function brandAvailableInMarket(brand: Brand, market: string): boolean {
    return market === 'ALL' || (brand.markets ? brand.markets.includes(market) : brand.market === 'GLOBAL' || brand.market === market);
}

export function brandMatchesSearch(brand: Brand, query: string): boolean {
    const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return [brand.name, ...(brand.aliases ?? [])].some(name => normalize(name).includes(normalize(query.trim())));
}

export const marketName = (id: string) => commercialMarkets.find(m => m.id === id)?.name ?? id;
export const validMarket = (id: unknown): id is string => typeof id === 'string' && commercialMarkets.some(m => m.id === id);
