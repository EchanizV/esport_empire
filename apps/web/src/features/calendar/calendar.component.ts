import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReplayMapComponent } from '../../ui/replay-map.component';
import type { App } from '../../main';

/** Vue de carrière : toutes les actions utilisent le même contrôleur. */
@Component({
    selector: 'ee-calendar',
    standalone: true,
    imports: [CommonModule, FormsModule, ReplayMapComponent],
    templateUrl: './calendar.component.html',
    host: { style: 'display: contents' }
})
export class CalendarComponent {
    @Input({ required: true }) vm!: App;
}
