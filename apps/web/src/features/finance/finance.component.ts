import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import type { App } from '../../main';

/** Vue de carrière : toutes les actions utilisent le même contrôleur. */
@Component({
    selector: 'ee-finance',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './finance.component.html',
    host: { style: 'display: contents' }
})
export class FinanceComponent {
    @Input({ required: true }) vm!: App;
}
