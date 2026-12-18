import type { State, Division } from './engine';
import { leagueOf, country, countries } from './ecosystem';
import { salaryCheck, budgetCharge } from './management';
export const staffRoles = [
    {
        id: 'Assistant coach',
        label: 'Coach adjoint',
        description: 'Accélère le développement individuel et les entraînements.'
    },
    { id: 'Analyste', label: 'Analyste', description: 'Analyse les adversaires et améliore la préparation tactique.' },
    {
        id: 'Scout',
        label: 'Recruteur / Scout',
        description: 'Observe les talents ; sa compétence améliore la précision des rapports.'
    },
    { id: 'Team manager', label: 'Team manager', description: 'Améliore le moral et la stabilité du groupe.' },
    { id: 'Préparateur mental', label: 'Préparateur mental', description: 'Soutient les joueurs en difficulté morale.' },
    {
        id: 'Directeur financier',
        label: 'Directeur financier',
        description: 'Analyse les investissements, prévisions de trésorerie et valide les engagements risqués du club.'
    },
    {
        id: 'Commercial',
        label: 'Responsable commercial',
        description: 'Travaille au siège et améliore les recettes du sponsoring actif.'
    },
    {
        id: 'Community Manager',
        label: 'Community Manager',
        description: 'Publie chaque jour sur les comptes officiels et améliore la portée des contenus.'
    }
] as const;
export type StaffRole = typeof staffRoles[number]['id'];
export type StaffMember = {
    role: string;
    salary: number;
    divisionId?: string;
    id?: string;
    name?: string;
    skill?: number;
    country?: string;
    age?: number;
    until?: number;
    game?: string
};
export type StaffCandidate = {
    id: string;
    name: string;
    role: StaffRole;
    skill: number;
    country: string;
    age: number;
    salary: number;
    game: string
};
const hash = (v: string) => {
    let n = 2166136261;
    for (const c of v) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
};
const first = ['Alex', 'Mika', 'Noah', 'Lina', 'Sacha', 'Sam', 'Robin', 'Charlie', 'Morgan', 'Nora', 'Camille', 'Lou'];
const last = [
    'Martin',
    'Rossi',
    'Berg',
    'Hansen',
    'Silva',
    'Moreau',
    'Kim',
    'Park',
    'Sato',
    'Chen',
    'Miller',
    'Costa',
    'Vega',
    'Keller'
];
export function staffMarket(s: State, role: string, teamId: string): StaffCandidate[] {
    const r = staffRoles.find(x => x.id === role);
    if (!r) return [];
    const d = s.divisions.find(x => x.id === teamId);
    if (teamId && !d || ['Commercial', 'Directeur financier', 'Community Manager'].includes(r.id) && d || !d && !['Scout', 'Commercial', 'Directeur financier', 'Community Manager'].includes(r.id)) return [];
    const game = d?.game ?? 'global', cc = d?.country ?? s.country;
    const occupied = new Set(s.staff.map(x => x.id));
    return Array.from({ length: 12 }, (_, i) => {
        const id = `staff:${game}:${cc}:${r.id}:${i}`, n = hash(id), nat = i < 7 ? cc : countries[n % countries.length].id, skill = 45 + (hash(id + ':skill') % 47);
        return {
            id,
            name: first[hash(id + ':first') % first.length] + ' ' + last[hash(id + ':last') % last.length],
            role: r.id,
            skill,
            country: nat,
            age: 23 + hash(id + ':age') % 24,
            salary: Math.max(500, Math.round((r.id === 'Community Manager' ? 350 + skill * 5 : 350 + skill * skill * .5) * (country(cc)?.cost ?? 1) / 50) * 50),
            game
        };
    }).filter(x => !occupied.has(x.id));
}
function valid(v: any, min: number, max: number) {
    if (!Number.isSafeInteger(v) || v < min || v > max) throw Error('Valeur contractuelle invalide');
    return v as number;
}
export function staffSkill(s: State, role: string, teamId: string) {
    return Math.max(0, ...s.staff.filter(x => x.role === role && ((x.divisionId ?? '') === teamId || (!x.divisionId && role === 'Scout'))).map(x => x.skill ?? 60));
}
export function staffNotice(s: State, text: string) {
    s.news.unshift(text);
    s.news = s.news.slice(0, 100);
}
export function staffIndemnity(s: State, x: StaffMember) {
    return x.until !== undefined ? Math.ceil(x.salary * Math.max(0, x.until - s.day) / 30) : x.salary * 2;
}
export function staffAction(s: State, a: any) {
    if (!['staff-hire', 'staff-renew', 'staff-fire'].includes(a.type)) return false;
    if (a.type === 'staff-hire') {
        const teamId = typeof a.teamId === 'string' ? a.teamId : '';
        const d = s.divisions.find(x => x.id === teamId);
        const c = staffMarket(s, a.role, teamId).find(x => x.id === a.id);
        if (!c) throw Error('Candidat indisponible ou affectation invalide');
        if (s.staff.some(x => x.role === c.role && (x.divisionId ?? '') === teamId)) throw Error('Poste déjà occupé');
        const salary = valid(a.salary, 500, 100000), months = valid(a.months, 6, 48);
        if (salary < c.salary || (d && c.skill > leagueOf(d).strength + 25 && salary < c.salary * 1.25)) throw Error('Le candidat refuse le salaire ou le projet sportif');
        if (d) salaryCheck(s, d, salary);
        const fee = Math.ceil(salary * .25);
        if (s.cash < fee) throw Error('Trésorerie insuffisante pour payer la prime de signature');
        if (d) budgetCharge(s, d.id, fee);
        s.cash -= fee;
        s.ledger.unshift({ day: s.day, label: 'Signature staff ' + c.name, amount: -fee });
        s.staff.push({ ...c, salary, divisionId: teamId || undefined, until: s.day + months * 30 });
        staffNotice(s, c.name + ' rejoint le staff en tant que ' + c.role + '.');
        return true;
    }
    const x = s.staff.find(x => x.id === a.id && x.role !== 'Coach');
    if (!x) throw Error('Membre du staff inconnu');
    const d = s.divisions.find(d => d.id === x.divisionId);
    if (a.type === 'staff-renew') {
        const salary = valid(a.salary, x.salary, 100000), months = valid(a.months, 6, 48);
        if (d) salaryCheck(s, d, salary - x.salary);
        x.salary = salary;
        x.until = s.day + months * 30;
        staffNotice(s, (x.name ?? x.role) + ' prolonge son contrat.');
    }
    else {
        const fee = staffIndemnity(s, x);
        if (s.cash < fee) throw Error('Trésorerie insuffisante pour l’indemnité');
        if (d) budgetCharge(s, d.id, fee);
        s.cash -= fee;
        s.ledger.unshift({ day: s.day, label: 'Rupture staff ' + (x.name ?? x.role), amount: -fee });
        s.staff = s.staff.filter(y => y !== x);
        staffNotice(s, (x.name ?? x.role) + ' quitte le staff.');
    }
    return true;
}
export function setupStaff(s: State) {
    for (const [i, x] of s.staff.entries()) {
        if (x.role === 'Coach') continue;
        x.id ??= `legacy-staff:${x.role}:${x.divisionId ?? 'hq'}:${i}`;
        x.name ??= x.role + ' historique';
        x.skill ??= 60;
        x.country ??= s.divisions.find(d => d.id === x.divisionId)?.country ?? s.country;
        x.game ??= s.divisions.find(d => d.id === x.divisionId)?.game ?? 'global';
    }
}
export function tickStaff(s: State) {
    for (const x of s.staff.slice()) {
        if (x.role === 'Coach' || x.until === undefined || x.until > s.day) continue;
        s.staff = s.staff.filter(y => y !== x);
        staffNotice(s, (x.name ?? x.role) + ' : contrat arrivé à échéance.');
    }
    if (s.day % 7 !== 0) return;
    for (const d of s.divisions) {
        const manager = staffSkill(s, 'Team manager', d.id), mental = staffSkill(s, 'Préparateur mental', d.id);
        for (const p of s.players.filter(p => p.club === 'SELF' && p.divisionId === d.id)) {
            if (manager) p.morale = Math.min(100, p.morale + Math.max(1, Math.floor(manager / 40)));
            if (mental && p.morale < 65) p.morale = Math.min(65, p.morale + Math.max(1, Math.floor(mental / 25)));
        }
    }
}
