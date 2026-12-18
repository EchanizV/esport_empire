import type { Brand } from './commercial-data';

// Editable simulation balance, not the actual commercial requirements of these companies.
export const prestigeBands = [
    { label: 'Local', fans: 0, budget: 650 },
    { label: 'Émergent', fans: 2500, budget: 1100 },
    { label: 'Régional', fans: 15000, budget: 2800 },
    { label: 'National', fans: 50000, budget: 6000 },
    { label: 'Reconnu', fans: 100000, budget: 12000 },
    { label: 'International', fans: 350000, budget: 25000 },
    { label: 'Prestige', fans: 750000, budget: 45000 },
    { label: 'Élite', fans: 1500000, budget: 75000 },
    { label: 'Iconique', fans: 3000000, budget: 120000 }
] as const;

// Explicit brand groups take precedence over sector defaults. Add names here to tune the game.
const namesByBand: Record<number, string> = {
    1: 'Endgame Gear|noblechairs|SCUF|DXRacer|SPOANY|Growth Supplements|ON AIR Fitness|Keepcool|Extra|Cell C',
    2: 'ROCCAT|Glorious|Fanatec|Thrustmaster|Turtle Beach|Hummel|Joma|Umbro|Kappa|Fitness Park|Withings|Headspace|LDLC|Cdiscount|Boulanger|Darty|Fnac|Surfshark|Proton|McFIT|SATS|Bodyfriend|SuperMonkey|PureGym',
    3: 'ZOWIE|Elgato|Secretlab|SteelSeries|BenQ|AOC|Crucial|Kingston|Myprotein|Basic-Fit|Optimum Nutrition|Technogym|Decathlon|Mizuno|Fila|Champion|Reebok|Free|SFR|Bouygues Telecom|OVHcloud|Doctolib|Back Market|BlaBlaCar|Renault Korea|KG Mobility|Localiza|Movida|GNC|Crunch Fitness|Smart Fit|NordVPN',
    4: 'HyperX|Corsair|Alienware|Garmin|Gymshark|Strava|ASUS|MSI|Gigabyte|Acer|Razer|New Balance|Under Armour|Asics|Li-Ning|Anta|Genesis|Cupra|Alpine|Dacia|SEAT|Škoda|Fiat|Planet Fitness|Anytime Fitness|Nubank|Kakao|SOOP|Bilibili|Notion|Canva|Discord',
    5: 'Orange|Vodafone|Deutsche Telekom|SK Telecom|KT|LG Uplus|Vivo|Claro|TIM Brasil|NTT DOCOMO|KDDI|SoftBank|Telefónica|Dell|HP|Lenovo|LG|Panasonic|Philips|AMD|Intel|Puma|Uniqlo|H&M|Zara|Levi’s|Lacoste|The North Face|Vans|Carhartt WIP|Monster Energy|Gatorade|Powerade|Prime|Burger King|KFC|Subway|Pizza Hut|Domino’s|Taco Bell|Doritos|Pringles|Oreo|KitKat|Haribo|Danone|Kellogg’s|Renault|Peugeot|Citroën|Nissan|Volvo|Mazda|Subaru|Suzuki|Mitsubishi Motors|Michelin|Bridgestone|Revolut|Wise|AXA|Allianz|BNP Paribas|Santander|Société Générale|Crédit Agricole|ING|Carrefour|Lidl|Aldi|Auchan|IKEA|Best Buy|MediaMarkt|Spotify|Deezer|Canal+|Crunchyroll|Adobe|Salesforce|SAP|Oracle|IBM|Cisco|Cloudflare|GitHub|Atlassian|Zoom|Dropbox|Air France|KLM|Lufthansa|British Airways|Turkish Airlines|Korean Air|Japan Airlines|Accor|Hilton|Marriott|EDF|Engie|Siemens|Bosch|Xiaomi|OPPO|vivo|OnePlus|Honor|DJI|Anker|Geely|NIO|XPeng|Li Auto|Great Wall Motor|Tata Motors|Mahindra',
    6: 'NVIDIA|Sony|Samsung|Huawei|Qualcomm|Red Bull|Pepsi|Starbucks|Ford|Hyundai|Kia|Honda|Volkswagen|Audi|BYD|Uber|Visa|Mastercard|PayPal|American Express|HSBC|Citi|JPMorgan Chase|Walmart|Costco|eBay|AliExpress|Temu|Rakuten|Twitch|YouTube|TikTok|Netflix|Disney+|Warner Bros.|Universal Music|Sony Music|LEGO|Emirates|Qatar Airways|Singapore Airlines|Booking.com|Airbnb|TotalEnergies|Shell|BP|Tencent|NetEase|China Mobile|China Unicom|China Telecom|Verizon|AT&T|T-Mobile|Jio|Airtel|Naver|Coupang|JD.com|Taobao|Tmall|Pinduoduo|Shopee|Lazada',
    7: 'Logitech G|Adidas|Nike|BMW|Mercedes-Benz|Porsche|Toyota|Tesla|Coca-Cola|McDonald’s|Nestlé|Amazon|Microsoft|Google|Rolex|Louis Vuitton|Gucci|Dior|Prada|Balenciaga',
    8: 'Apple'
};
const explicitBands = new Map<string, number>();
for (const [band, names] of Object.entries(namesByBand)) {
    for (const name of names.split('|')) explicitBands.set(name, Number(band));
}

const sectorBands: Record<string, number> = {
    'Matériel gaming': 2, 'Informatique & électronique': 3, 'Télécommunications': 4,
    'Équipementier': 3, 'Mode & luxe': 4, 'Alimentation & boissons': 3,
    'Automobile & mobilité': 4, 'Banque & assurance': 4, 'Commerce & e-commerce': 3,
    'Médias & divertissement': 3, 'Logiciels & services': 3, 'Voyage & tourisme': 4,
    'Énergie & industrie': 4, 'Santé & bien-être': 2, 'Autres': 2
};

export function balanceBrand(brand: Brand): Brand {
    if (brand.fictional) return brand; // Preserve the starter economy and custom brands.
    const band = explicitBands.get(brand.name) ?? sectorBands[brand.category] ?? 2;
    const level = prestigeBands[band];
    // Small budget variance only, not a random prestige ranking.
    let hash = 0;
    for (const char of brand.id) hash = Math.imul(hash ^ char.charCodeAt(0), 31);
    const budget = Math.round(level.budget * (0.85 + (hash >>> 0) % 31 / 100) / 50) * 50;
    return { ...brand, prestige: level.label, minFans: level.fans, base: budget };
}
