import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DemoButtonComponent } from './demo-button.component';
import { AuthService } from '../core/services/auth/auth.service';

describe('DemoButtonComponent', () => {
  let signInAsGuest: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    signInAsGuest = vi.fn();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { configured: true, signInAsGuest } }],
    });
  });

  async function click() {
    const fixture = TestBed.createComponent(DemoButtonComponent);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('starts a guest session and opens the chat', async () => {
    signInAsGuest.mockResolvedValue({});
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await click();
    expect(signInAsGuest).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/chat']);
  });

  it('shows the error and stays on the page when guests are turned off', async () => {
    signInAsGuest.mockResolvedValue({ error: 'The demo is not available right now.' });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    const el = await click();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('not available');
    expect(navigate).not.toHaveBeenCalled();
  });
});
