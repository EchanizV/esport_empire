import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import type { App } from '../main';
import { deadlines, type Deadline } from '../../../../packages/engine/deadlines';
import type { State } from '../../../../packages/engine/engine';
import { banks, brandFor } from '../../../../packages/engine/treasury';

@Component({
    standalone: true,
    selector: 'ee-deadlines',
    imports: [CommonModule],
    template: `
      <section *ngIf="rows.length" aria-label="Échéances du club">
        <div class="heading"><b>Décisions à venir · {{rows.length}}</b>
          <small>30 PROCHAINS JOURS</small></div>
        <button class="ghost item" *ngFor="let row of rows | slice:0:(expanded ? rows.length : 4)"
          (click)="open(row)" [class.urgent]="row.lastDay <= state.day + 2">
          <strong>{{row.lastDay === state.day ? 'Dernier jour' : 'J−' + (row.lastDay-state.day)}}</strong>
          <span>{{row.label}}<small>{{row.category}} · répondre avant la fin du {{vm.dateLabel(row.lastDay)}}</small></span>
          <b>{{vm.money(row.amount)}}{{row.monthly ? ' / mois' : ''}} ›</b>
        </button>
        <button *ngIf="rows.length > 4" class="ghost" (click)="expanded=!expanded" [attr.aria-expanded]="expanded">
          {{expanded ? 'Réduire' : 'Voir les '+rows.length+' échéances'}}
        </button>
      </section>`,
    styles: [`
      section { margin: 12px 0; border: 1px solid #8798bf45; border-radius: 14px; padding: 16px; background:var(--panel) }
      .heading,.item { display:flex; align-items:center; gap:14px; flex-wrap:wrap; justify-content:space-between }
      .heading { margin-bottom:12px }
      button.item { width:100%; text-align:left; margin:4px 0; padding:12px; white-space:normal; height:auto }
      span { flex:1 1 190px; overflow-wrap:anywhere }
      strong { min-width:105px; color:var(--accent) }
      .urgent strong { color:#ffb875 }
      small { display:block; font-size:12px; font-weight:500; color:var(--ee-muted) }
      button:focus-visible { outline:2px solid var(--accent) }
    `]
})
export class DeadlinesComponent implements OnChanges {
    @Input({required:true}) vm!: App;
    @Input({required:true}) state!: State;
    expanded = false;
    rows: (Deadline & {label:string; category:string; monthly:boolean})[] = [];

    ngOnChanges() {
        const s = this.state;
        this.rows = deadlines(s).map(x => {
            const bid = x.target === 'transfer' ? s.world?.bids.find(b=>b.id===x.id) : undefined;
            const label = bid ? s.players.find(p=>p.id===bid.playerId)?.name :
                x.target === 'player' ? s.players.find(p=>p.id===x.id)?.name :
                x.target === 'bank' ? banks.find(b=>b.id===x.id)?.name :
                x.target === 'capital' ? s.funding?.investors.find(i=>i.id===x.id)?.name ?? 'Conseil de direction' :
                brandFor(s,x.id)?.name;
            const category = {transfer:bid?.seller==='SELF'?'Offre reçue':'Achat en attente',player:'Fin de contrat',bank:'Crédit',capital:'Financement',sponsors:'Partenariat'}[x.target];
            return {...x,label:label ?? x.id,category,monthly:x.target==='player'||x.target==='sponsors'};
        });
    }
    open(row: Deadline) {
        if (row.target === 'player') this.vm.showProfileId(row.id);
        else if (row.target === 'transfer') {
            const b = this.state.world?.bids.find(x=>x.id===row.id);
            if (!b) return;
            const team = b.teamId || this.state.players.find(p=>p.id===b.playerId)?.divisionId;
            if (team) this.vm.changeWorldTeam(team);
            this.vm.transferOfferFilter = b.seller === 'SELF' ? 'incoming' : 'outgoing';
            this.vm.transferActiveOnly = true;
            this.vm.navigate('Marché mondial');
            requestAnimationFrame(()=>document.getElementById('offer-'+b.id)?.focus());
        }
        else {
            this.vm.financeTab = row.target;
            this.vm.navigate('Finances');
        }
    }
}
