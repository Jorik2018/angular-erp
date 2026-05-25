import { Component, OnDestroy, OnInit } from '@angular/core';
import { MsalBroadcastService, MsalService } from '@azure/msal-angular';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { AuthenticationResult, EventMessage, EventType, InteractionStatus } from '@azure/msal-browser';
import { filter, Subject, switchMap, takeUntil } from 'rxjs';
import { App, URLOpenListenerEvent } from '@capacitor/app';


const CLIENT_ID = '381a63ba-e125-40d1-810f-30ebbd0f47f0';

const REDIRECT_URL= 'msauth://pe.telefonica.ionicmsal/1wIqXSqBj7w%2Bh11ZifsnqwgyKrY%3D';
//'http://localhost:4200/';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy {

  loginDisplay = false;
  userProfile: any;
  activeAccount: any;
  tokenResponse: any;
  private readonly _destroying$ = new Subject<void>();

  constructor(
    private msalService: MsalService,
    private http: HttpClient,
    private msalBroadcastService: MsalBroadcastService
  ) { }

  ngOnInit(): void {
    this.msalBroadcastService.msalSubject$
      .pipe(
        filter((msg: EventMessage) => msg.eventType === EventType.LOGIN_SUCCESS),
      )
      .subscribe((result: EventMessage) => {
        const payload = result.payload as AuthenticationResult;
        this.msalService.instance.setActiveAccount(payload.account);
        this.loadUserProfile();
      });
    this.msalBroadcastService.inProgress$
      .pipe(
        filter((status: InteractionStatus) => status === InteractionStatus.None),
        takeUntil(this._destroying$)
      )
      .subscribe((o) => {
        console.log('inProgress=', o);
        this.loadUserProfile();
      });
    this.loadUserProfile();
    this.initializeApp(window.location.href);
    App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
      this.initializeApp(event.url);
    });
  }

  getToken(authorizationCode: string) {
    return this.http.get('https://telefonicaperuscrtyb2bdev.b2clogin.com/telefonicaperuscrtyb2bdev.onmicrosoft.com/b2c_1_signupsignin1/v2.0/.well-known/openid-configuration')
      .pipe(
        switchMap(({ token_endpoint }: any) => {
          const body = new HttpParams()
            .set('client_id', CLIENT_ID)
            .set('redirect_uri', REDIRECT_URL)
            .set('scope', 'openid profile offline_access')
            .set('code', authorizationCode)
            .set('code_verifier', localStorage.getItem('pkce_code_verifier'))
            .set('grant_type', 'authorization_code');
          const headers = new HttpHeaders({
            'Content-Type': 'application/x-www-form-urlencoded'
          });
          return this.http.post(token_endpoint, body.toString(), { headers });
        })
      );
  }

  initializeApp(href) {
    const state = localStorage.getItem('pkce_state');
    if (state) {
      if (href.includes(state)) {
        const url = new URL(href);
        console.log(url);
        const searchParams = new URLSearchParams(url.search);
        const queryParams = {
          code: searchParams.get('code'), // Authorization code
          state: searchParams.get('state'),
          error: searchParams.get('error'),
        };
        if (!queryParams.code || !queryParams.state) {
          const hashParams = new URLSearchParams(url.hash.substring(1)); // remove `#`
          queryParams.code = hashParams.get('code');
          queryParams.state = hashParams.get('state');
          queryParams.error = hashParams.get('error');
        }
        localStorage.setItem('pkce_code', queryParams.code);
      }
      const code = localStorage.getItem('pkce_code');
      if (code) {
        this.getToken(code)
          .subscribe({
            next: (response: any) => {
              this.tokenResponse = this.generateTreeHTML(response);
              
              this.getUserProfile(response.accessToken);
            },
            error: (error) => {
              console.error('Error:', error);
            }
          });
      }
    }
  }

  getUserProfile(accessToken: string) {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${accessToken}`
    });
    return this.http.get('https://graph.microsoft.com/v1.0/me', { headers })
      .subscribe({
        next: profile => {
          this.userProfile = profile;
        },
        error: (error) => {
          this.userProfile = error ? this.generateTreeHTML({ status: error.status, error: error.error.error }) : 'ERROR';
        }
      });
  }

  loadUserProfile() {
    const me = this;
    this.loginDisplay = this.msalService.instance.getAllAccounts().length > 0;
    const account = this.msalService.instance.getActiveAccount();
    this.activeAccount = this.generateTreeHTML(account);
    if (account) {
      this.msalService.acquireTokenSilent({
        account: account,
        //scopes: []
        scopes: ['openid', 'profile']
        //scopes : ['https://graph.microsoft.com/.default']
      }).subscribe({
        next: tokenResponse => {
          me.tokenResponse = me.generateTreeHTML(tokenResponse);

        },
        error: error => {
          console.error('Token acquisition failed', error);
        }
      });
    } else {
      this.activeAccount = '';
    }
  }

  generateTreeHTML(data: any): string {
    let html = '<ul>';

    if (typeof data === 'object' && !Array.isArray(data)) {
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          html += `<li><strong>${key}:</strong> `;
          const value = data[key];
          if (typeof value === 'object') {
            // Recursive case: if it's an object or array, recurse
            html += this.generateTreeHTML(value);
          } else {
            // Base case: if it's a primitive (string, number, boolean), just show the value
            html += `${value}`;
          }
          html += `</li>`;
        }
      }
    } else if (Array.isArray(data)) {
      // If it's an array, loop through each item
      data.forEach(item => {
        html += `<li>${this.generateTreeHTML(item)}</li>`;
      });
    } else {
      // If it's a primitive value, just display it
      html += `${data}`;
    }

    html += '</ul>';
    return html;
  }

  generateCodeVerifier(length: number = 43): string {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    let codeVerifier = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      codeVerifier += charset[randomIndex];
    }
    return codeVerifier;
  }

  async generateCodeChallenge(codeVerifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);

    // Hash the codeVerifier using SHA-256
    const hashedBuffer = await crypto.subtle.digest('SHA-256', data);

    // Convert the hashed buffer to a base64 string
    const hashArray = Array.from(new Uint8Array(hashedBuffer));
    const base64String = btoa(String.fromCharCode.apply(null, hashArray));

    // Convert base64 to base64-url format (remove padding, replace + with -, replace / with _)
    return base64String.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  generateRandomString(length: number = 32): string {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    let randomString = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      randomString += charset[randomIndex];
    }
    return randomString;
  }

  generateState(): string {
    const stateObject = {
      id: this.generateRandomString(16),
      meta: {
        interactionType: "redirect"
      }
    };
    const stateString = JSON.stringify(stateObject);

    // Base64 encode the JSON string and make it URL-safe
    const base64State = btoa(stateString).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    return base64State;
  }

  generateClientRequestId(): string {
    // Generates a UUID v4
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  async loginRedirect2() {

    this.http.get('https://telefonicaperuscrtyb2bdev.b2clogin.com/telefonicaperuscrtyb2bdev.onmicrosoft.com/b2c_1_signupsignin1/v2.0/.well-known/openid-configuration')
      .subscribe({
        next: ({ authorization_endpoint }: any) => {
          const codeVerifier = this.generateRandomString(43);
          localStorage.setItem('pkce_code_verifier', codeVerifier);
          this.generateCodeChallenge(codeVerifier).then(code_challenge => {
            const state = this.generateState();
            localStorage.setItem('pkce_state', state);
            const params = new URLSearchParams({
              client_id: CLIENT_ID,
              scope: 'openid',
              'redirect_uri': REDIRECT_URL,
              'client-request-id': this.generateClientRequestId(),
              response_mode: 'fragment',
              response_type: 'code',
              client_info: '1',
              state,
              nonce: this.generateRandomString(16), // 16-character nonce
              code_challenge,
              code_challenge_method: 'S256'
            }).toString();
            // Redirect to the authorization endpoint with parameters
            window.location.href = `${authorization_endpoint}?${params}`;
          })
        }
      })
  }

  async loginRedirect() {

    this.msalService.loginRedirect({
      scopes: ["https://graph.microsoft.com/.default"], // optional Array<string>
  }).subscribe({
      next: (_res) => {
        console.log('loginRedirect', _res);
      },
      error: (_err) => {
        console.log('loginRedirect - error', _err);
      }
    });
  }

  async logout() {
    this.msalService.logout().subscribe({
      next: (_res) => {
        this.handleRedirectPromise();
        console.log('loginPopup', _res);
      },
      error: (_err) => {
        this.handleRedirectPromise();
        console.log('loginPopup - error', _err);
      }
    });
  }

  async logoutRedirect() {
    this.msalService.logoutRedirect().subscribe({
      next: (_res) => {
        alert(2);
        this.handleRedirectPromise();
        console.log('loginPopup', _res);
      },
      error: (_err) => {
        this.handleRedirectPromise();
        console.log('loginPopup - error', _err);
      }
    });
  }

  async handleRedirectPromise() {
    try {
      const response: AuthenticationResult | null = await this.msalService.instance.handleRedirectPromise();
      alert('handleRedirectPromise=' + JSON.stringify(response));
      if (response) {
        console.log('Token acquired:', response.accessToken);
        // Maneja el token de acceso y guarda el estado del usuario
      }
    } catch (error) {
      console.error('Error handling redirect:', error);
    }
  }

  ngOnDestroy(): void {
    this._destroying$.next(undefined);
    this._destroying$.complete();
  }

}
