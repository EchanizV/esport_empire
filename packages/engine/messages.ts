import type { State } from './engine';

// Edit these templates to change the in-game correspondence. No HTML is rendered.
export type MessageKind = 'tryout' | 'locker' | 'auction' | 'private-reply' | 'private-confirmed' | 'slot-result' | 'board-review' | 'director-fired' | 'job-reply' | 'job-hired' | 'finance-review' | 'funding-reply' | 'treasury' | 'director-contract';
export type MessageData = {
    kind: MessageKind;
    club: string;
    league: string;
    amount?: number;
    day?: number;
    reply?: string;
    slotId?: string;
    dealId?: string;
    teamId?: string
};
export type InboxMessage = {
    archived?: boolean;
    id: string;
    day: number;
    text: string;
    read: boolean;
    club?: string;
    country?: string;
    data?: MessageData
};
const money = (n: number | undefined) => n === undefined ? 'non communiqué' : n.toLocaleString('fr-FR') + ' €';
export const messageTemplates = {
    tryout: (d: MessageData) => ({ sender: d.club, subject: d.league, body: d.reply ?? '' }),
    welcome: (club: string) => ({
        sender: 'Secrétariat général',
        subject: 'Bienvenue dans votre nouvelle carrière',
        body: `Bonjour,\n\nBienvenue à la tête de ${club}. Votre espace de travail est prêt.\n\nCommencez par examiner vos divisions, fixer leurs budgets et constituer votre équipe sportive. Le centre d’opportunités vous permettra de suivre les qualifications ouvertes et les places mises en vente.\n\nBonne saison !`
    }),
    auction: (d: MessageData) => ({
        sender: 'Bureau des compétitions',
        subject: `Mise aux enchères — ${d.league}`,
        body: `Bonjour,\n\n${d.club} envisage de céder sa place en ${d.league}. Le prix de réserve est de ${money(d.amount)}. Les offres sont recevables jusqu’au jour ${d.day ?? 'indiqué dans l’annonce'}.\n\nVous pouvez consulter les enchères dans le marché des slots. Une offre ne garantit pas l’acquisition : le financement, la propriété et la validation de la ligue seront contrôlés.`
    }),
    'private-reply': (d: MessageData) => ({
        sender: `Direction de ${d.club}`,
        subject: `Réponse à votre approche — ${d.league}`,
        body: `Bonjour,\n\nMerci de votre intérêt pour notre place en ${d.league}.\n\n${d.reply ?? ''}\n\n${d.amount !== undefined ? 'Montant discuté : ' + money(d.amount) + '.\n\n' : ''}Nous restons à votre disposition dans le dossier de négociation.\n\nLa direction.`
    }),
    'private-confirmed': (d: MessageData) => ({
        sender: 'Bureau des compétitions',
        subject: `Accord de cession — ${d.league}`,
        body: `Un accord de principe a été conclu avec ${d.club} pour ${money(d.amount)}. La transaction est prévue au jour ${d.day} sous réserve de la validation de la ligue, de vos budgets et des fonds disponibles. Aucun paiement définitif n’est effectué avant validation.`
    }),
    'slot-result': (d: MessageData) => ({
        sender: 'Bureau des compétitions',
        subject: `Décision de cession — ${d.league}`,
        body: `Dossier concernant ${d.club}.\n\n${d.reply ?? ''}\n\nConsultez le marché des slots pour retrouver le résultat de la procédure.`
    }),
    locker: (d: MessageData) => ({ sender: 'Direction sportive', subject: 'Vestiaire — ' + d.league, body: d.reply ?? '' }),
    treasury: (d: MessageData) => ({ sender: 'Service financier et commercial', subject: d.league, body: d.reply ?? '' }),
    'funding-reply': (d: MessageData) => ({ sender: d.club, subject: 'Dossier de financement — ' + d.league, body: d.reply ?? '' }),
    'finance-review': (d: MessageData) => ({ sender: 'Direction financière', subject: 'Avis sur un investissement — ' + d.league, body: d.reply ?? '' }),
    'board-review': (d: MessageData) => ({ sender: 'Conseil de direction de ' + d.club, subject: 'Bilan de votre mandat', body: d.reply ?? '' }),
    'director-fired': (d: MessageData) => ({ sender: 'Présidence de ' + d.club, subject: 'Fin de votre mandat', body: d.reply ?? '' }),
    'job-reply': (d: MessageData) => ({ sender: 'Direction de ' + d.club, subject: 'Suite à votre candidature', body: d.reply ?? '' }),
    'director-contract': (d: MessageData) => ({ sender: 'Conseil de direction de ' + d.club, subject: d.league, body: d.reply ?? '' }),
    'job-hired': (d: MessageData) => ({ sender: 'Direction de ' + d.club, subject: 'Prise de fonctions', body: d.reply ?? '' }),
    sport: (text: string) => ({
        sender: 'Direction sportive',
        subject: text,
        body: `Bonjour,\n\n${text}\n\nLe rapport et les détails de cette activité sont disponibles dans l’espace sportif de votre équipe. Vous pouvez ajuster votre préparation, consulter le coach et prendre vos prochaines décisions.\n\nLa direction sportive.`
    }),
    recruitment: (text: string) => ({
        sender: 'Cellule de recrutement',
        subject: text,
        body: `Bonjour,\n\n${text}\n\nConsultez les dossiers de recrutement, les rapports d’observation et les négociations en cours avant de vous engager.\n\nLa cellule de recrutement.`
    }),
    administrative: (text: string) => ({
        sender: 'Service administratif',
        subject: text,
        body: `Bonjour,\n\n${text}\n\nLe statut du dossier peut être consulté dans les écrans de gestion de votre organisation. Vérifiez les conditions d’éligibilité avant d’aligner un joueur ou de valider un engagement.\n\nLe service administratif.`
    }),
    generic: (text: string) => ({
        sender: 'Administration du club',
        subject: text,
        body: `Bonjour,\n\n${text}\n\nCette notification a été enregistrée dans le journal de votre organisation. Consultez le département concerné pour en savoir plus.`
    })
};
function baseContent(m: InboxMessage, club: string) {
    if (m.data) return messageTemplates[m.data.kind](m.data);
    if (m.text.startsWith('Mercato : Agence ')) {
        const sender = m.text.slice('Mercato : Agence '.length).split(' — ')[0];
        return { sender, subject: 'Sélection de talents libres', body: m.text };
    }
    if (m.text.startsWith('Bienvenue dans votre nouvelle carrière')) return messageTemplates.welcome(m.club ?? club);
    if (m.text.startsWith('Nouvelle annonce de slot ')) return {
        sender: 'Bureau des compétitions',
        subject: m.text,
        body: 'Une place est mise en vente dans ' + m.text.slice('Nouvelle annonce de slot '.length) + '.\n\nConsultez le marché des slots pour connaître le vendeur, le prix et la situation actuelle de l’annonce.'
    };
    if (/académie|conférence|scrim|match|fin de split|qualification|relégation|coach|entraînement/i.test(m.text)) return messageTemplates.sport(m.text);
    if (/mercato|prêt de joueur|recrutement|transfert|contrat|tryout|essai|signe chez|scout|offre/i.test(m.text)) return messageTemplates.recruitment(m.text);
    if (/dossier de travail|résidence|juridique|déménage/i.test(m.text)) return messageTemplates.administrative(m.text);
    return messageTemplates.generic(m.text);
}
// Editable wording alternatives. Selection is deterministic per message, so reopening a mail never changes its text.
export const messageVariants = {
    sport: [
        [
            'Bonjour,',
            'Le point sur la préparation sportive :',
            'Voici les dernières informations concernant le secteur sportif.',
            'Nous revenons vers vous au sujet de votre équipe.'
        ],
        [
            'Le rapport est disponible dans votre espace sportif.',
            'Nous vous invitons à en discuter avec votre entraîneur.',
            'Ces éléments pourront servir à préparer les prochaines échéances.',
            'Retrouvez les détails dans le centre de performance.'
        ]
    ],
    recruitment: [
        [
            'Bonjour,',
            'Nous avons du nouveau concernant le recrutement.',
            'Un dossier mérite votre attention.',
            'Voici le dernier point sur les démarches en cours.'
        ],
        [
            'Les dossiers de recrutement sont à votre disposition.',
            'Vous pouvez consulter les informations disponibles avant de décider.',
            'Nous vous tiendrons informé de la suite du dossier.',
            'La cellule reste disponible pour la suite des démarches.'
        ]
    ],
    administrative: [
        [
            'Bonjour,',
            'Nous vous transmettons une information administrative.',
            'Une mise à jour de dossier vient de nous parvenir.',
            'Veuillez prendre connaissance du point suivant.'
        ],
        [
            'Vérifiez les conditions d’éligibilité avant tout engagement.',
            'Les informations de suivi figurent dans votre espace de gestion.',
            'Merci de tenir compte de cette mise à jour dans votre planning.',
            'Le service administratif reste à votre disposition.'
        ]
    ],
    generic: [
        [
            'Bonjour,',
            'Voici une information à porter à votre connaissance.',
            'Nous souhaitons vous informer du point suivant.',
            'Point de situation :'
        ],
        [
            'Retrouvez cette information dans votre journal.',
            'Consultez le département concerné si nécessaire.',
            'Cette mise à jour est enregistrée dans votre espace de gestion.',
            'Nous vous souhaitons une bonne continuation.'
        ]
    ],
    structured: [
        ['Bonjour,', 'Madame, Monsieur,', 'Nous revenons vers vous.', 'À l’attention de la direction,'],
        ['Cordialement.', 'Bien à vous.', 'Respectueusement.', 'Merci de votre attention.']
    ]
};
function variantHash(s: string) {
    let n = 2166136261;
    for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
}
export function messageContent(m: InboxMessage, club: string) {
    const base = baseContent(m, club), n = variantHash(m.id), v = n % 4, close = (n >>> 8) % 4;
    if (m.data || m.text.startsWith('Bienvenue') || m.text.startsWith('Nouvelle annonce de slot ')) {
        const [heads, tails] = messageVariants.structured;
        return { ...base, body: heads[v] + '\n\n' + base.body.replace(/^Bonjour,\n\n/, '') + '\n\n' + tails[close] };
    }
    const kind = base.sender === 'Direction sportive' ? 'sport' : base.sender === 'Cellule de recrutement' ? 'recruitment' : base.sender === 'Service administratif' ? 'administrative' : 'generic';
    const [heads, tails] = messageVariants[kind];
    return { ...base, body: heads[v] + '\n\n' + m.text + '\n\n' + tails[close] };
}
// Associates structured information with the next journal entry, then capture() persists it.
export function queueMessage(s: State, text: string, data: MessageData) {
    s.news.unshift(text);
    s.news = s.news.slice(0, 100);
    if (s.season) (s.season.pendingMessages ??= []).push({ text, data });
}
