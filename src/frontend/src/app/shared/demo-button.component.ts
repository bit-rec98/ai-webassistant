import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth/auth.service';

/** "Try the demo": signs in as a guest (no account needed) and opens the chat. */
@Component({
  selector: 'app-demo-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.compact]': 'compact()' },
  template: `
    <button type="button" [class]="variant()" (click)="start()" [disabled]="busy() || !auth.configured">
      {{ busy() ? 'Starting the demo…' : 'Try the demo' }}
    </button>
    <small class="hint">No sign-up needed: {{ note }}</small>
    @if (error()) {
      <p class="auth-error" role="alert">{{ error() }}</p>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    :host(.compact) {
      align-items: flex-start;
    }
    button {
      padding: 0.55rem 1rem;
      border-radius: 6px;
      border: 1px solid #1a73e8;
      cursor: pointer;
      font-size: 1rem;
    }
    .primary {
      background: #1a73e8;
      color: #fff;
    }
    .outline {
      background: #fff;
      color: #1a73e8;
    }
    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .hint {
      color: #666;
      font-size: 0.8rem;
    }
  `,
})
export class DemoButtonComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly variant = input<'primary' | 'outline'>('outline');
  /** Button sized to its label instead of the container's full width. */
  readonly compact = input(false);
  protected readonly note = 'a private guest session, with a few messages a day.';
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected async start(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set(null);
    const { error } = await this.auth.signInAsGuest();
    this.busy.set(false);
    if (error) this.error.set(error);
    else await this.router.navigate(['/chat']);
  }
}
