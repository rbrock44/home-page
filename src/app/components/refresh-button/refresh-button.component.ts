import { Component, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'app-refresh-button',
    templateUrl: './refresh-button.component.html',
    styleUrls: ['./refresh-button.component.scss'],
    imports: [MatIcon]
})
export class RefreshButtonComponent {
  readonly label = input.required<string>();
  readonly refreshing = input(false);
  readonly refresh = output<void>();
}
