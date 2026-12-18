// Publisher media assets / Steam artwork; no claim of redistribution rights.
const riot = 'https://www.riotgames.com/darkroom/800/';
const logos: Record<string, string> = {
    '21': 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Rocket_League_black_text_logo.svg',
    '15': 'https://upload.wikimedia.org/wikipedia/commons/3/36/Fortnite.png',
    '0': riot + '9c08e3b3ce6281f252a4dfbf61357a11%3A75ab7e60b85225c6c7f19ae4024e27a6/lol-logo-rendered-hi-res.png',
    '7': riot + '9691de74fc891930fdb7d200d72396ec%3A36d04b23935d6c621156e13d621ffc15/v-lockup-horizontal-pos-off-white.png',
    '43': riot + 'e340270ef72c2184c1f393cf42c4d851%3Aaa4aaaaccf6c7c71545b60e44eb669d9/tft-logotype-stacked-black.png',
    '51': riot + '17c02e33af4f199c041f3eab79e6b6e0%3A897aae57e8334f4b39a698a06ad0383c/wildrift-logo-rgb2c-gold-1.png',
    '61': riot + 'b409cb41772c856dd101a26f30dc05e9%3A3dfee5a42314a92454f5d50d3f641488/legends-of-runeterra-logo.png',
};
// Steam store header artworks include the publisher's actual game wordmark.
const steam: Record<string, number> = {
    '1': 570,
    '2': 386360,
    '6': 730,
    '8': 359550,
    '9': 1938090,
    '10': 2357570,
    '11': 1240440,
    '13': 440,
    '14': 2767030,
    '16': 1172470,
    '17': 578080,
    '20': 1938090,
    '21': 252950,
    '23': 1665460,
    '31': 805550,
    '33': 1364780,
    '34': 1778820,
    '36': 1971870,
    '37': 1384160,
    '38': 678950,
    '40': 1466860,
    '53': 1422450,
    '56': 444090,
    '57': 611500,
    '58': 813780,
    '59': 1934680,
    '60': 2012510,
    '63': 1449850,
    '64': 1498570,
    '65': 291550,
    '66': 2157560,
    '70': 2507950
};
export function gameArtwork(id: string) {
    return logos[id] ?? (steam[id] ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${steam[id]}/header.jpg` : '');
}
export function isWordmark(id: string) {
    return !!logos[id];
}
