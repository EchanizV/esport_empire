import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ledgerBuckets, type LedgerRow } from './theme';
import { formatMoney } from '../../../../packages/engine/geography';
@Component({
    selector: 'ee-finance-chart',
    standalone: true,
    imports: [CommonModule],
    template: `<div class="finance-chart"><div class="chart-heading"><h3>Flux financiers · 30 derniers jours</h3><span class="chart-legend"><span><i class="positive"></i>Entrées</span><span><i class="negative-bar"></i>Sorties</span></span></div><svg viewBox="0 0 600 172" preserveAspectRatio="none" role="img" aria-label="Entrées et sorties financières par périodes de cinq jours"><path d="M0 10H600 M0 50H600 M0 90H600 M0 130H600 M0 170H600" stroke="#34445c" stroke-width=".7"/><g *ngFor="let b of buckets;index as i"><rect [attr.x]="i*100+16" [attr.y]="170-height(b.income)" width="30" [attr.height]="height(b.income)" rx="3" fill="#6ee7a4"><title>{{money(b.income)}}</title></rect><rect [attr.x]="i*100+52" [attr.y]="170-height(b.expense)" width="30" [attr.height]="height(b.expense)" rx="3" fill="#fda4af"><title>{{money(b.expense)}}</title></rect></g></svg><div class="chart-labels"><span *ngFor="let b of buckets">{{b.to<1?'—':'J'+b.to}}</span></div><div class="chart-total"><span>Entrées : <strong>{{money(income)}}</strong></span><span>Sorties : <strong>{{money(expense)}}</strong></span><span>Solde : <strong>{{money(income-expense)}}</strong></span></div><details><summary>Données du graphique</summary><div class="tablewrap"><table><thead><tr><th>Période</th><th>Entrées</th><th>Sorties</th></tr></thead><tbody><tr *ngFor="let b of buckets"><td>{{b.to<1?'Avant carrière':'J'+(b.from<1?1:b.from)+'–'+b.to}}</td><td>{{money(b.income)}}</td><td>{{money(b.expense)}}</td></tr></tbody></table></div></details></div>`
})
export class FinanceChartComponent implements OnChanges {
    @Input() ledger: LedgerRow[] = [];
    @Input() day = 1;
    @Input() country = 'FR';
    buckets = ledgerBuckets([], 1);
    max = 1;
    income = 0;
    expense = 0;
    ngOnChanges() {
        this.buckets = ledgerBuckets(this.ledger, this.day);
        this.max = Math.max(1, ...this.buckets.flatMap(b => [b.income, b.expense]));
        this.income = this.buckets.reduce((n, b) => n + b.income, 0);
        this.expense = this.buckets.reduce((n, b) => n + b.expense, 0);
    }
    height(value: number) {
        return value / this.max * 160;
    }
    money(value: number) {
        return formatMoney(value, this.country);
    }
}
