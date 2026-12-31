import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from '../../core/services/auth/auth.service';
import { RouterLink } from '@angular/router';
import { DemoButtonComponent } from '../../shared/demo-button.component';

@Component({
    selector: 'app-home',
    imports: [RouterLink, DemoButtonComponent],
    templateUrl: './home.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './home.component.scss'
})
export class HomeComponent {
  protected readonly auth = inject(AuthService);
}
