import { AfterViewInit, Component, ElementRef, Input, OnChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import type { ReplayPoint } from '../../../../packages/engine/replay';
@Component({
    selector: 'ee-replay-map',
    standalone: true,
    imports: [CommonModule],
    template: `<canvas #map class="replay-canvas" width="1080" height="480" role="img" aria-label="Carte schématique des positions simulées, détail des joueurs ci-dessous">Carte des positions simulées.</canvas><div class="replay-map-labels" aria-label="Participants et actions"><span *ngFor="let point of points" [class.active]="point.active"><b [style.color]="point.home?'#81b5ff':'#fda4af'">●</b> {{name(point)}}{{point.active?' · action':''}}</span></div>`
})
export class ReplayMapComponent implements AfterViewInit, OnChanges {
    @Input() points: ReplayPoint[] = [];
    @Input() family = '';
    @Input() players: readonly {
        id: string;
        name: string
    }[] = [];
    @ViewChild('map') canvas?: ElementRef<HTMLCanvasElement>;
    private labels = new Map<string, string>();
    private previousPlayers?: readonly {
        id: string;
        name: string
    }[];
    name(point: ReplayPoint) {
        return this.labels.get(point.id) || point.label;
    }
    ngOnChanges() {
        if (this.previousPlayers !== this.players) {
            this.labels = new Map(this.players.map(p => [p.id, p.name]));
            this.previousPlayers = this.players;
        }
        this.draw();
    }
    ngAfterViewInit() {
        this.draw();
    }
    private draw() {
        const canvas = this.canvas?.nativeElement, c = canvas?.getContext('2d');
        if (!canvas || !c) return;
        c.setTransform(canvas.width / 360, 0, 0, canvas.height / 160, 0, 0);
        c.clearRect(0, 0, 360, 160);
        c.fillStyle = '#0c1929';
        c.fillRect(0, 0, 360, 160);
        const line = (coords: number[], color: string, width = 1) => {
            c.beginPath();
            c.moveTo(coords[0], coords[1]);
            for (let i = 2; i < coords.length; i += 2)c.lineTo(coords[i], coords[i + 1]);
            c.lineWidth = width;
            c.strokeStyle = color;
            c.lineCap = 'round';
            c.lineJoin = 'round';
            c.stroke();
        };
        const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, stroke: string, width = 1) => {
            c.beginPath();
            c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
            if (fill) {
                c.fillStyle = fill;
                c.fill();
            }
            if (stroke) {
                c.lineWidth = width;
                c.strokeStyle = stroke;
                c.stroke();
            }
        };
        const rect = (x: number, y: number, w: number, h: number, fill: string, stroke = '') => {
            c.fillStyle = fill;
            c.fillRect(x, y, w, h);
            if (stroke) {
                c.strokeStyle = stroke;
                c.lineWidth = .8;
                c.strokeRect(x, y, w, h);
            }
        };
        const text = (s: string, x: number, y: number, color = '#d0dbe9', size = 7) => {
            c.font = `600 ${size}px system-ui`;
            c.textAlign = 'center';
            c.fillStyle = color;
            c.fillText(s, x, y);
        };
        for (let x = 0; x <= 360; x += 20)line([x, 0, x, 160], '#16273a', .35);
        for (let y = 0; y <= 160; y += 20)line([0, y, 360, y], '#16273a', .35);
        if (this.family === 'MOBA') {
            line([28, 132, 28, 25, 332, 25], '#3e5a50', 13);
            line([28, 132, 332, 25], '#3e5a50', 11);
            line([28, 132, 332, 132, 332, 25], '#3e5a50', 13);
            line([120, 3, 240, 157], '#305b74', 16);
            ellipse(145, 55, 9, 9, '#806d43', '#d2ba77');
            ellipse(215, 105, 9, 9, '#806d43', '#d2ba77');
            rect(14, 120, 26, 26, '#1f4379', '#81b5ff');
            rect(320, 12, 26, 26, '#6a3444', '#fda4af');
        }
        else if (this.family === 'FPS') {
            line([80, 5, 80, 55, 135, 55, 135, 110, 80, 110, 80, 155], '#43566d', 9);
            line([280, 5, 280, 55, 225, 55, 225, 110, 280, 110, 280, 155], '#43566d', 9);
            rect(140, 17, 80, 34, '#4c4535', '#ad9561');
            rect(140, 109, 80, 34, '#4c4535', '#ad9561');
            text('SITE A', 180, 38);
            text('SITE B', 180, 130);
        }
        else if (this.family === 'SPORT') {
            rect(10, 10, 340, 140, '#21483f', '#82a99c');
            for (let x = 10; x < 350; x += 40)rect(x, 10, 20, 140, '#ffffff08');
            line([180, 10, 180, 150], '#8db4a6');
            line([10, 47, 52, 47, 52, 113, 10, 113], '#8db4a6');
            line([350, 47, 308, 47, 308, 113, 350, 113], '#8db4a6');
            ellipse(180, 80, 25, 25, '', '#8db4a6');
        }
        else if (this.family === 'BR') {
            ellipse(180, 80, 145, 65, '#193d37', '#75bca0');
            ellipse(180, 80, 95, 43, '', '#4e8d81');
            ellipse(180, 80, 47, 23, '', '#4e8d81');
            text('ZONE DE JEU', 180, 13);
        }
        else if (this.family === 'RACE') {
            ellipse(180, 80, 130, 52, '', '#56677d', 12);
            ellipse(180, 80, 130, 52, '', '#9daab9', .7);
            line([180, 22, 180, 35], '#fff', 2);
        }
        else {
            rect(18, 15, 324, 130, '#152c41', '#4b6682');
            line([180, 15, 180, 145], '#4b6682');
            ellipse(180, 80, 35, 35, '', '#4b6682');
        }
        for (const p of this.points) {
            const x = Math.max(9, Math.min(351, p.x)), y = Math.max(9, Math.min(151, p.y));
            if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
            if (p.active) ellipse(x, y, 12, 12, '', '#f9cf81', 1.8);
            ellipse(x, y, p.active ? 7 : 4.7, p.active ? 7 : 4.7, p.home ? '#81b5ff' : '#fda4af', '#f1f5f9', .8);
            if (p.active) {
                const label = this.name(p).slice(0, 22);
                text(label, Math.max(28, Math.min(332, x)), y < 18 ? y + 18 : y - 12, '#f9cf81');
            }
        }
    }
}
