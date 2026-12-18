import { playerAudience } from './fan-experience';
import type { State } from './engine';
import { country } from './ecosystem';
import { brandFor } from './treasury';
import { manufacturingTerms } from './commercial-growth';

// All prices are simulated euros per unit, before stock is purchased.
export const merchandiseCatalog = [
    { id: 'jersey', name: 'Maillot officiel', cost: 24, retail: 59 },
    { id: 'tshirt', name: 'T-shirt', cost: 12, retail: 29 },
    { id: 'hoodie', name: 'Sweat à capuche', cost: 30, retail: 69 },
    { id: 'cap', name: 'Casquette', cost: 10, retail: 25 },
    { id: 'jacket', name: 'Veste', cost: 44, retail: 89 },
    { id: 'scarf', name: 'Écharpe', cost: 9, retail: 22 }
] as const;

// Brand-specific manufacturing conditions; fictional gameplay, not wholesale quotes.
export const equipmentTerms: Record<string, { factor: number; retail: number }> = {
    'Northline': { factor: .88, retail: 1 },
    'Nike': { factor: .83, retail: 1.25 },
    'Adidas': { factor: .80, retail: 1.22 },
    'Puma': { factor: .78, retail: 1.12 },
    'Decathlon': { factor: .72, retail: .95 },
    'Kappa': { factor: .75, retail: 1.05 },
    'Hummel': { factor: .77, retail: 1.05 },
    'Joma': { factor: .74, retail: 1 },
    'Under Armour': { factor: .84, retail: 1.18 },
    'New Balance': { factor: .82, retail: 1.15 },
    'Li-Ning': { factor: .79, retail: 1.1 },
    'Anta': { factor: .76, retail: 1.08 }
};

export function merchandiseQuote(s: State, productId: string, qty: number, scope = 'club', edition = 'standard', playerId = '') {
    const product = merchandiseCatalog.find(p => p.id === productId);
    if (!product || !Number.isSafeInteger(qty) || qty < 1 || qty > 100000) throw Error('Produit ou quantité invalide');
    if (!['standard', 'limited', 'player'].includes(edition)) throw Error('Collection invalide');
    if (edition !== 'standard' && qty > 500) throw Error('500 unités maximum pour une édition spéciale');
    const player = edition === 'player' ? s.players.find(p => p.id === playerId && p.club === 'SELF' && p.until > s.day && (scope === 'club' || p.divisionId === scope)) : undefined;
    if (edition === 'player' && (!player || !['jersey', 'tshirt', 'hoodie'].includes(productId))) throw Error('Joueur ou produit incompatible');
    const division = s.divisions.find(d => d.id === scope);
    if (scope !== 'club' && !division) throw Error('Division inconnue');
    const eligible = (s.treasury?.sponsors ?? []).filter(x => x.status === 'active' && x.start <= s.day && x.end > s.day && x.kind !== 'facility' && ((x.scope ?? 'club') === 'club' || x.scope === scope));
    const suppliers = eligible.flatMap(contract => {
        const brand = brandFor(s, contract.brandId);
        if (!brand || brand.category !== 'Équipementier') return [];
        const terms = equipmentTerms[brand.name] ?? { factor: .86, retail: 1.08 };
        const plan = manufacturingTerms(contract);
        const factor = terms.factor * (contract.tier === 'supplier' ? .92 : 1) * plan.factor;
        return [{ name: brand.name, id: contract.id, factor, retail: terms.retail, royalty: plan.royalty, freeUnits: Math.min(qty, Math.max(0, plan.freeUnits - (contract.freeUnitsUsed ?? 0))) }];
    }).sort((a, b) => a.factor * (qty - a.freeUnits) - b.factor * (qty - b.freeUnits) || a.id.localeCompare(b.id));
    const supplier = suppliers[0]; // No stacked discounts; use the least expensive eligible supplier.
    const regionalFactor = Math.max(.65, Math.min(1.45, country(division?.country ?? s.country)?.cost ?? 1));
    const volumeFactor = qty >= 1000 ? .8 : qty >= 500 ? .86 : qty >= 100 ? .93 : 1;
    const editionFactor = edition === 'standard' ? 1 : 1.15;
    const regularCost = Math.max(1, Math.round(product.cost * regionalFactor * volumeFactor * editionFactor));
    const unitCost = Math.max(1, Math.round(product.cost * regionalFactor * volumeFactor * editionFactor * (supplier?.factor ?? 1)));
    const freeUnits = supplier?.freeUnits ?? 0, total = unitCost * (qty - freeUnits);
    return { unitCost, regularCost, total, savings: regularCost * qty - total, freeUnits, royalty: supplier?.royalty ?? 0,
        edition, playerId: player?.id, playerName: player?.name,
        supplier: supplier?.name ?? 'Fabricant indépendant', supplierId: supplier?.id,
        recommendedPrice: Math.max(unitCost, Math.round(product.retail * (supplier?.retail ?? 1) * (edition === 'standard' ? 1 : 1.2))), product: product.name };
}

// The club has a shared daily customer pool, not one pool per collection.
export function tickMerchandise(s: State, random: () => number) {
    const items = s.products.filter(p => p.stock > 0);
    if (!items.length) return;
    const demand = s.fans * .0007 * (.5 + random());
    const ranked = items.map(p => {
        const star = p.playerId ? s.players.find(x => x.id === p.playerId && x.club === 'SELF' && x.until > s.day) : undefined;
        const reference = p.recommendedPrice ?? merchandiseCatalog.find(x => x.id === p.productId)?.retail ?? 59;
        const attractiveness = Math.max(.02, Math.min(1, (reference / p.price) ** 1.7));
        const weight = attractiveness * (p.edition === 'limited' ? 1.25 : p.edition === 'player' ? (star ? 1 + star.rating / 100 + Math.min(.25, Math.log10(1 + playerAudience(s, star).followers) * .04) : .35) : 1);
        return { p, weight };
    });
    const total = ranked.reduce((n, x) => n + x.weight, 0);
    // A duplicated overpriced lot cannot manufacture additional demand; special editions can attract more buyers.
    const effectiveDemand = demand * Math.min(1.75, Math.max(...ranked.map(x => x.weight)));
    const customers = Math.floor(effectiveDemand) + (random() < effectiveDemand % 1 ? 1 : 0);
    // Allocate without allowing each lot to multiply total demand.
    let remaining = customers;
    const offset = s.day % ranked.length;
    const ordered = [...ranked.slice(offset), ...ranked.slice(0, offset)];
    for (const { p, weight } of ordered) {
        const share = customers * weight / total;
        const count = Math.min(remaining, p.stock, Math.floor(share) + (random() < share % 1 ? 1 : 0));
        if (!count) continue;
        remaining -= count;
        p.stock -= count; p.sold += count;
        const revenue = count * p.price, royalty = Math.max(0, Math.round(p.sold * p.price * (p.royalty ?? 0)) - (p.royaltiesPaid ?? 0));
        p.royaltiesPaid = (p.royaltiesPaid ?? 0) + royalty;
        s.cash += revenue - royalty;
        s.ledger.unshift({ day: s.day, label: 'Ventes ' + p.name, amount: revenue });
        if (royalty) s.ledger.unshift({ day: s.day, label: 'Royalties ' + p.name, amount: -royalty });
    }
}
