import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="login-title">
      <h1 id="login-title">Log in</h1>
      <p>Sign-in will be available here.</p>
    </section>
  `,
})
export class LoginPage {}
