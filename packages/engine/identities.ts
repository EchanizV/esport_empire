import type { Player, State } from './engine';
import { realClubs } from './real-data';
import { identityAlias, realIdentities } from './real-identities';
// Fictitious combinations; no connection to real individuals is intended.
// A name is a personal name, not a competitive nickname. Country pools can be expanded.
const raw: Record<string, string> = {
    FR: 'Alexandre Lucas Camille Mathis Hugo Jules Nathan Gabriel Raphaël Enzo Léo Maxime|Martin Bernard Dubois Moreau Laurent Petit Robert Richard Roux Fontaine Girard Leroy',
    DE: 'Lukas Leon Felix Jonas Max Finn Emil Paul Noah Luca Moritz Elias|Müller Schmidt Weber Fischer Wagner Becker Hoffmann Bauer Klein Schulz Koch Neumann',
    ES: 'Alejandro Diego Hugo Mario Pablo Adrián Mateo Sergio Álvaro Daniel Javier Marcos|García López Martín Sánchez Ruiz Romero Torres Navarro Gil Moreno Ortega Molina',
    GB: 'Oliver George Alex Jamie Charlie Harry Noah Jack Ethan Thomas Leo Oscar|Smith Jones Taylor Brown Wilson Evans Walker Wright Robinson Clarke Hall Green',
    BE: 'Lucas Louis Arthur Jules Victor Noah Liam Adam Hugo Thomas Elias Simon|Peeters Janssens Maes Jacobs Dubois Lambert Leclercq Willems Claes Mertens Simon Laurent',
    NL: 'Daan Sem Finn Luuk Bram Milan Lars Thijs Jesse Mees Ruben Sven|de_Jong Jansen de_Vries van_den_Berg van_Dijk Bakker Visser Smit Meijer de_Boer Mulder Vos',
    PL: 'Jakub Kacper Michał Adam Piotr Jan Filip Mateusz Szymon Paweł Wojciech Tomasz|Nowak Kowalski Wiśniewski Wójcik Kamiński Lewandowski Zieliński Szymański Woźniak Dąbrowski Kozłowski Jankowski',
    SE: 'Elias William Lucas Oscar Hugo Emil Axel Leo Anton Erik Filip Viktor|Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Lindberg Berg',
    DK: 'Mikkel Emil Magnus Lucas Frederik Oscar Victor Noah Oliver Mathias Jonas Anton|Jensen Nielsen Hansen Pedersen Andersen Christensen Larsen Sørensen Rasmussen Jørgensen Madsen Kristensen',
    IT: 'Lorenzo Matteo Leonardo Alessandro Andrea Luca Marco Federico Simone Davide Francesco Tommaso|Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo',
    PT: 'João Tiago Miguel Diogo Pedro Tomás André Francisco Rafael Afonso Rodrigo Duarte|Silva Santos Ferreira Pereira Costa Oliveira Rodrigues Martins Sousa Fernandes Lopes Gomes',
    GR: 'Nikos Giorgos Dimitris Alexandros Kostas Ioannis Petros Andreas Christos Michalis Vasilis Panagiotis|Papadopoulos Georgiou Nikolaidis Dimitriou Antoniou Ioannidis Karas Stavrou Pappas Alexiou Vasileiou Markou',
    CZ: 'Jan Jakub Tomáš Matěj Adam Petr David Filip Martin Ondřej Daniel Lukáš|Novák Svoboda Novotný Dvořák Černý Procházka Kučera Veselý Horák Němec Marek Hájek',
    RS: 'Nikola Luka Stefan Marko Aleksandar Miloš Dušan Petar Filip Nemanja Jovan Ivan|Jovanović Petrović Nikolić Marković Đorđević Stojanović Ilić Pavlović Popović Kovačević Savić Ristić',
    TR: 'Emir Eren Arda Kerem Deniz Burak Mert Can Kaan Yiğit Berk Enes|Yılmaz Kaya Demir Çelik Şahin Yıldız Yıldırım Öztürk Aydın Özdemir Arslan Doğan',
    SA: 'Omar Khalid Faisal Ahmed Mohammed Abdullah Salman Ali Saad Fahad Zayd Hamza|Al-Qahtani Al-Harbi Al-Otaibi Al-Dosari Al-Rashid Al-Salem Al-Zahrani Al-Anazi Al-Amri Al-Ghamdi Al-Mutairi Al-Shammari',
    MA: 'Youssef Adam Amine Mehdi Ilyas Hamza Othman Omar Anas Rayan Ayoub Zakaria|El_Amrani Bennani Alaoui Berrada El_Fassi Tazi Idrissi El_Mansouri Naciri Cherkaoui Lamrani Amrani',
    RU: 'Aleksandr Dmitry Ivan Maxim Mikhail Artem Nikita Andrei Kirill Ilya Pavel Roman|Ivanov Petrov Smirnov Volkov Sokolov Popov Kuznetsov Morozov Lebedev Novikov Pavlov Kozlov',
    KR: 'Min-jun Ji-ho Seo-jun Hyun-woo Do-yun Jae-min Seung-ho Ji-hun Tae-yang Eun-woo Ha-jun Jun-seo|Kim Park Lee Choi Jeong Kang Cho Yoon Jang Lim Han Shin',
    CN: 'Wei Hao Jun Ming Yu Chen Zhe Xuan Rui Jie Tao Yichen|Li Wang Zhang Chen Liu Zhao Huang Zhou Wu Xu Sun Yang',
    JP: 'Haruto Ren Yuto Sora Kaito Riku Hayato Yuki Aoi Daiki Shota Takumi|Sato Suzuki Takahashi Tanaka Ito Watanabe Yamamoto Nakamura Kobayashi Kato Yoshida Yamada',
    TW: 'Wei-Han Yu-Hao Zi-Xuan Jun-Yu Cheng-Yu Bo-Wen Zhi-Wei Chih-Hao Yi-Hsuan Ming-Hao Jia-Jun Yu-Chen|Chen Lin Huang Chang Lee Wang Wu Liu Tsai Yang Hsu Cheng',
    VN: 'Minh Huy Nam An Khang Phuc Long Duy Quang Tuan Bao Hieu|Nguyen Tran Le Pham Hoang Phan Vu Dang Bui Do Ho Ngo',
    TH: 'Narin Thanawat Kittisak Anan Pawat Chanin Krit Saran Nattapong Phurin Chai Anuwat|Srisuk Srisawat Charoen Sukjai Thongchai Wongsa Suksan Saelim Boonmee Rattanakorn Wongsuwan Chaiyaporn',
    PH: 'Miguel Gabriel Rafael Joshua Carlo Daniel Angelo Adrian Luis John Paolo Christian|Santos Reyes Cruz Bautista Garcia Mendoza Ramos Aquino Villanueva Dela_Cruz Flores Navarro',
    SG: 'Kai Jun Wei Ming Ryan Ethan Daniel Jian Hao Marcus Aiden Isaac|Tan Lim Lee Ng Wong Goh Chua Chan Koh Teo Ong Yeo',
    AU: 'Jack Oliver Noah Henry Liam Charlie Max Archie William Lucas Finn Ethan|Smith Williams Jones Brown Wilson Taylor Anderson Thomas White Martin Harris Clark',
    US: 'Alex Jordan Taylor Noah Ryan Ethan Liam Mason Logan Lucas Owen Caleb|Smith Brown Davis Wilson Miller Johnson Williams Jones Garcia Martinez Thompson Moore',
    CA: 'Alex Liam Noah Ethan Lucas Félix Émile Olivier Thomas Nathan Gabriel Samuel|Smith Brown Wilson Martin Roy Gagnon Tremblay Lee Nguyen Campbell Morin Bouchard',
    MX: 'Diego Santiago Mateo Sebastián Emiliano Alejandro Luis Carlos Andrés Daniel Rafael José|Hernández García Martínez López González Rodríguez Pérez Sánchez Ramírez Flores Rivera Torres',
    BR: 'Lucas Gabriel Pedro Rafael Matheus João Felipe Thiago Gustavo Bruno Leonardo Henrique|Silva Santos Oliveira Costa Souza Pereira Rodrigues Almeida Lima Gomes Ribeiro Carvalho',
    AR: 'Mateo Santiago Benjamín Joaquín Thiago Lautaro Nicolás Tomás Francisco Lucas Martín Agustín|González Rodríguez Gómez Fernández López Díaz Martínez Pérez García Sánchez Romero Álvarez',
    CL: 'Matías Benjamín Joaquín Vicente Lucas Diego Nicolás Tomás Felipe Martín Ignacio Sebastián|González Muñoz Rojas Díaz Pérez Soto Contreras Silva Martínez Sepúlveda Morales Vargas',
    ZA: 'Thabo Sipho Sibusiso Lwazi Kabelo Daniel Liam Pieter Ethan Johan Zane Luke|Dlamini Nkosi Mokoena Ndlovu Mthembu Khumalo Smith Botha Jacobs van_der_Merwe Meyer Naidoo',
    IN: 'Arjun Rohan Aditya Vihaan Aarav Karan Rahul Dev Ishaan Kabir Aryan Vikram|Sharma Patel Singh Kumar Rao Verma Gupta Mehta Joshi Desai Shah Nair',
    FI: 'Elias Eetu Onni Leo Aapo Oskari Aleksi Lauri Mikael Joonas Emil Rasmus|Korhonen Virtanen Mäkinen Nieminen Mäkelä Hämäläinen Laine Heikkinen Koskinen Järvinen Lehtonen Salonen',
    NO: 'Jakob Emil Oliver Lucas Magnus Henrik Sander Mathias Jonas Aksel Kristian Tobias|Hansen Johansen Olsen Larsen Andersen Pedersen Nilsen Kristiansen Berg Haugen Dahl Lund',
    IE: 'Sean Conor Liam Cian Oisín Finn Patrick Ryan Jack Eoin Daniel James|Murphy Kelly Byrne Ryan O’Connor Walsh Doyle McCarthy Gallagher Nolan Kennedy Murray',
    CH: 'Luca Noah Elias Leon Matteo Jonas Louis Gabriel Simon Julian Nicolas Samuel|Müller Meier Schmid Keller Weber Huber Meyer Dubois Favre Girard Rossi Bianchi',
    AT: 'Lukas Tobias Felix Jakob Leon Elias David Jonas Paul Moritz Simon Maximilian|Gruber Huber Bauer Wagner Müller Pichler Steiner Mayer Moser Hofer Leitner Berger',
    RO: 'Andrei Alexandru Mihai David Gabriel Radu Vlad Luca Ștefan Matei Adrian Ionuț|Popescu Ionescu Popa Radu Stan Dumitru Stoica Gheorghe Munteanu Dobre Marin Ilie',
    HU: 'Bence Máté Ádám Levente Dávid Balázs Gábor Márk Dániel Zoltán Péter Kristóf|Nagy Kovács Tóth Szabó Horváth Varga Kiss Molnár Németh Farkas Balogh Papp',
    SK: 'Jakub Adam Matej Michal Tomáš Filip Lukáš Martin Peter Samuel David Daniel|Novák Kováč Horváth Varga Tóth Nagy Baláž Molnár Kováčik Polák Hudák Šimko',
    LT: 'Matas Lukas Nojus Dominykas Jonas Domas Tomas Rokas Paulius Justas Mantas Dovydas|Kazlauskas Petrauskas Jankauskas Stankevičius Vasiliauskas Žukauskas Butkus Paulauskas Urbonas Kavaliauskas Navickas Grigas',
    EG: 'Omar Ahmed Mohamed Youssef Ali Karim Hassan Mostafa Mahmoud Amr Ziad Adam|Hassan Ibrahim Ali Mahmoud Saad Khalil Fawzi Nasser Farouk Hamdi Salem Zaki',
    ID: 'Rizky Aditya Fajar Dimas Rafi Arif Bima Bayu Dwi Ilham Putra Yoga|Pratama Saputra Wijaya Ramadhan Nugraha Hidayat Santoso Setiawan Maulana Wibowo Kurniawan Utama',
    NZ: 'Oliver Jack Noah Leo Liam Finn James William Henry Charlie Lucas Max|Smith Wilson Williams Brown Taylor Anderson Thomas Walker Thompson Martin King Reid',
    UA: 'Oleksandr Dmytro Andrii Maksym Ihor Artem Bohdan Denys Mykola Vladyslav Roman Taras|Shevchenko Kovalenko Bondarenko Tkachenko Kovalchuk Melnyk Kravchenko Oliinyk Lysenko Savchenko Moroz Pavlenko',
    HR: 'Luka Ivan Marko Filip Nikola Petar Matej Josip David Antonio Marin Toni|Horvat Kovačević Babić Marić Novak Jurić Kovač Knežević Vuković Božić Matić Pavlović',
    SI: 'Luka Jan Žan Miha Nik Jaka Marko Anže Nejc Rok Tim Aljaž|Novak Horvat Kovačič Krajnc Zupančič Kranjc Potočnik Kralj Zupan Vidmar Kos Golob',
    TN: 'Yassine Anis Mohamed Ahmed Aziz Hamza Sami Omar Mehdi Fares Rami Walid|Ben_Salem Trabelsi Gharbi Jebali Ben_Ali Mansouri Haddad Ayari Saidi Khelifi Ben_Youssef Kacem',
    KZ: 'Alikhan Arman Dias Nursultan Amir Dastan Ilyas Timur Bekzat Sanzhar Ayan Adil|Akhmetov Sadykov Karimov Omarov Iskakov Tulegenov Abilov Bekov Zhaksylykov Askarov Nurpeisov Kassenov',
    IL: 'Noam Eitan Amit Omer Daniel Yair Yuval Ariel Itay Yonatan Lior Ori|Cohen Levi Mizrahi Peretz Biton Friedman Katz Shapiro Dahan Azulay Shalev Barak',
    EE: 'Markus Rasmus Martin Oliver Karl Henri Artur Robin Kristjan Erik Mihkel Tanel|Tamm Saar Sepp Mägi Kask Kukk Ilves Rebane Pärn Lepp Kuusk Koppel',
    BA: 'Amar Emir Adnan Haris Armin Faris Kenan Tarik Mirza Dario Luka Nikola|Hodžić Hadžić Kovačević Delić Alić Begić Hasić Halilović Mešić Jusić Marić Lukić',
    AE: 'Omar Khalid Ahmed Mohammed Saeed Hamdan Rashid Ali Sultan Zayed Abdullah Faisal|Al-Nuaimi Al-Mansoori Al-Mazrouei Al-Hammadi Al-Kaabi Al-Suwaidi Al-Shamsi Al-Qasimi Al-Zaabi Al-Balushi Al-Falasi Al-Muhairi',
    MN: 'Bat Erdene Temuulen Anar Bilguun Enkhbayar Munkhbayar Tseren|Bold Gantulga Baatar Ganbold Batbayar Enkhbat Davaa Dorj',
    BY: 'Andrei Pavel Maksim Ihar Aliaksandr Dzmitry Kiryl Anton|Kavalenka Ivanou Karpovich Melnik Sokolau Novik Hrytsuk Baranau',
    MY: 'Amir Aiman Hakim Faris Adam Danish Iman Kai Wei Jun Ming Arif|Rahman Hassan Ismail Abdullah Ibrahim Ahmad Tan Lim Wong Lee Yap Chan'
};
export const identityCountries = Object.keys(raw);
function hash(s: string) {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
}
export function fictionalName(p: Pick<Player, 'id' | 'nationality'>) {
    const [first, last] = (raw[p.nationality] ?? raw.GB).split('|').map(s => s.split(' '));
    const f = first[hash(p.id + ':' + p.nationality + ':first') % first.length], l = last[hash(p.id + ':' + p.nationality + ':last') % last.length];
    return (['KR', 'CN', 'TW', 'JP', 'VN', 'HU'].includes(p.nationality) ? l + ' ' + f : f + ' ' + l).replace(/_/g, ' ');
}
// Persist provenance independently of display nickname or current club.
const roster = new Map<string, {
    key: string;
    country: string;
    source: string
}>();
const historical = new Map<string, Set<string>>();
for (const c of realClubs) for (const t of c.teams) t.players.forEach((name, i) => {
    const key = `real-${t.game}-${identityAlias(name)}-`, country = t.nationalities[i];
    roster.set(key, { key, country, source: t.source });
    const k = `${t.league}|${i}|${t.game}|${identityAlias(name)}|${country}`;
    const matches = historical.get(k) ?? new Set<string>();
    matches.add(key);
    historical.set(k, matches);
});
export function markRealIdentity(p: Player, alias = p.name) {
    p.identityKind = 'real';
    p.identityKey = `real-${p.game}-${identityAlias(alias)}-`;
    delete p.fictionalFullName;
}
export function ensureIdentity(p: Player) {
    if (p.identityKind === 'real' || p.id.startsWith('real-')) {
        p.identityKind = 'real';
        if (!p.identityKey) {
            const fromId = [...roster.keys()].find(k => p.id.startsWith(k));
            p.identityKey = fromId ?? `real-${p.game}-${identityAlias(p.name)}-`;
        }
        delete p.fictionalFullName;
        return;
    }
    if (p.identityKind !== 'fictional') {
        const m = /^world-(.+):\d+-(\d+)$/.exec(p.id);
        if (m) {
            const matches = historical.get(`${m[1]}|${Number(m[2])}|${p.game}|${identityAlias(p.name)}|${p.nationality}`);
            if (matches?.size === 1) {
                p.identityKind = 'real';
                p.identityKey = [...matches][0];
                delete p.fictionalFullName;
                return;
            }
        }
        p.identityKind = 'fictional';
    }
    p.fictionalFullName ??= fictionalName(p);
}
export function setupIdentities(s: State) {
    for (const p of s.players) ensureIdentity(p);
}
export function identityFor(p: Player) {
    const clone = { ...p };
    ensureIdentity(clone);
    const real = clone.identityKind === 'real';
    if (real && p.biography?.name) return { name: p.biography.name, source: 'PandaScore', kind: 'real', verified: true };
    if (p.fullName?.trim() && !real) return {
        name: p.fullName,
        source: real ? 'Identité renseignée manuellement — joueur réel' : 'Identité renseignée — joueur fictif',
        kind: real ? 'real' : 'fictional',
        verified: false
    };
    if (real) {
        const key = clone.identityKey ?? '', known = realIdentities[key], r = roster.get(key);
        return known ? { name: known.name, source: 'Identité publique documentée', url: known.source, kind: 'real', verified: true } : {
            name: 'Non renseigné',
            source: 'Joueur réel — identité civile à vérifier',
            url: r?.source,
            kind: 'real',
            verified: false
        };
    }
    return { name: clone.fictionalFullName!, source: 'Identité fictive générée', kind: 'fictional', verified: false };
}
export function identityCoverage() {
    return [...roster.values()].map(r => ({ ...r, documented: !!realIdentities[r.key] && realIdentities[r.key].country === r.country }));
}
