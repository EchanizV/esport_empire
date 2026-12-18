import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'ee-brand',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './brand.component.html'
})
export class BrandComponent {
    fallback(event: Event) {
        const image = event.target as HTMLImageElement;
        if (!image.src.endsWith('logo.svg')) image.src = 'assets/imperial-neon/logo.svg';
    }
    @Input() release = '';
    @Input() large = false;
}
