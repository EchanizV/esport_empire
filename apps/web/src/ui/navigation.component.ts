import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
// Small local stroke icons, no CDN dependency. Paths are authored locally.
const paths: Record<string, string> = {
    '⌂': 'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
    '✉': 'M3 5h18v14H3z M3 6l9 7 9-7',
    '◷': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l3 2',
    '◈': 'M12 3 21 12 12 21 3 12z M12 7l5 5-5 5-5-5z',
    '▤': 'M4 20V4h16v16z M8 15v2 M12 10v7 M16 7v10',
    '▶': 'M5 4l15 8-15 8z',
    '♟': 'M12 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M4 21v-2a8 8 0 0 1 16 0v2',
    '▦': 'M3 4h18v16H3z M3 10h18 M9 4v16 M15 4v16',
    '◎': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8',
    '▥': 'M4 20h16 M6 20v-7h4v7 M14 20V5h4v15',
    '⚑': 'M5 21V3 M5 4h13l-3 5 3 5H5',
    '✎': 'M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4',
    '↔': 'M3 8h18 M3 8l4-4 M3 8l4 4 M21 16H3 M21 16l-4-4 M21 16l-4 4',
    '⇄': 'M4 7h16l-4-4 M20 7l-4 4 M20 17H4l4-4 M4 17l4 4',
    '⌖': 'M12 2v4 M12 18v4 M2 12h4 M18 12h4 M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12',
    '✓': 'M4 12l5 5L20 6',
    '⌕': 'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14 M15 15l6 6',
    '↗': 'M4 18l7-7 4 4 6-10 M14 5h7v7',
    '◇': 'M12 3l9 9-9 9-9-9z',
    '♜': 'M6 3h3v4h6V3h3v7l-3 3v5l3 3H6l3-3v-5l-3-3z',
    '◉': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8',
    '⚙': 'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2 M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12',
    '▧': 'M8 3l4 3 4-3 5 4-3 5-2-1v10H8V11l-2 1-3-5z',
    '▣': 'M4 4h16v16H4z M8 8h8v8H8z'
};
@Component({
    selector: 'ee-navigation',
    standalone: true,
    imports: [CommonModule],
    template: `
<div class="nav-search"><input aria-label="Rechercher une page" placeholder="Rechercher…" aria-keyshortcuts="Control+k Meta+k" (keydown.enter)="firstResult($event)" (keydown.escape)="clear()" [value]="query" (input)="search($event)"></div>
<nav aria-label="Navigation principale"><div class="nav-group" *ngFor="let group of filtered"><button type="button" class="nav-toggle" (click)="toggle.emit(group.name)" [attr.aria-expanded]="expanded(group.name)"><span>{{group.name}}</span><span class="nav-group-indicators"><b class="action-badge" *ngIf="!expanded(group.name)&&groupCount(group.items)>0" [attr.aria-label]="groupCount(group.items)+' actions en attente'">{{groupCount(group.items)}}</b><span class="nav-chevron">{{expanded(group.name)?'−':'+'}}</span></span></button><div class="nav-children" *ngIf="expanded(group.name)"><button type="button" *ngFor="let t of group.items" [class.active]="active===t[1]" [attr.aria-current]="active===t[1]?'page':null" (click)="select(t[1])"><span class="nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon(t[0])"/></svg></span><span class="nav-item-label">{{t[1]}}</span><b class="action-badge" *ngIf="count(t[1])>0" [attr.aria-label]="count(t[1])+' actions en attente'">{{count(t[1])}}</b></button></div></div><p class="nav-empty" *ngIf="!filtered.length">Aucun menu trouvé.</p></nav>`
})
export class NavigationComponent {
    @Input() groups: {
        name: string;
        items: string[][]
    }[] = [];
    @Input() opened: ReadonlySet<string> = new Set();
    @Input() active = '';
    @Input() counts: Readonly<Record<string, number>> = {};
    count(tab: string) {
        return this.counts[tab] ?? 0;
    }
    groupCount(items: string[][]) {
        return items.reduce((n, t) => n + this.count(t[1]), 0);
    }
    @Output() toggle = new EventEmitter<string>();
    @Output() navigate = new EventEmitter<string>();
    query = '';
    search(e: Event) {
        this.query = (e.target as HTMLInputElement).value;
    }
    get filtered() {
        const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
        const q = normalize(this.query.trim());
        return q ? this.groups.map(g => ({
            ...g,
            items: g.items.filter(t => normalize(t[1]).includes(q) || normalize(g.name).includes(q))
        })).filter(g => g.items.length) : this.groups;
    }
    firstResult(event: Event) {
        if (!this.query.trim()) return;
        const item = this.filtered[0]?.items[0];
        if (item) { event.preventDefault(); this.select(item[1]); }
    }
    clear() { this.query = ''; }
    expanded(name: string) {
        return !!this.query.trim() || this.opened.has(name);
    }
    select(tab: string) {
        this.query = '';
        this.navigate.emit(tab);
    }
    icon(glyph: string) {
        return paths[glyph] ?? paths['◇'];
    }
}
