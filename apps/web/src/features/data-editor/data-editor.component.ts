import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import type { App } from '../../main';

/** Vue de carrière : toutes les actions utilisent le même contrôleur. */
@Component({
    selector: 'ee-data-editor',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './data-editor.component.html',
    host: { style: 'display: contents' }
})
export class DataEditorComponent {
    @Input({ required: true }) vm!: App;
}
