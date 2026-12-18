import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceChartComponent } from '../../ui/finance-chart.component';
import type { App } from '../../main';

/** Vue de carrière : toutes les actions utilisent le même contrôleur. */
@Component({
    selector: 'ee-world-market',
    standalone: true,
    imports: [CommonModule, FormsModule, FinanceChartComponent],
    templateUrl: './world-market.component.html',
    host: { style: 'display: contents' }
})
export class WorldMarketComponent {
    @Input({ required: true }) vm!: App;
}
