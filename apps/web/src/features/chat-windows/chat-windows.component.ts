import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import type { App } from '../../main';

/** Vue de carrière : toutes les actions utilisent le même contrôleur. */
@Component({
    selector: 'ee-chat-windows',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './chat-windows.component.html',
    host: { style: 'display: contents' }
})
export class ChatWindowsComponent {
    @Input({ required: true }) vm!: App;
}
