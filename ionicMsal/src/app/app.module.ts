import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import {
  MSAL_GUARD_CONFIG, MSAL_INSTANCE, MSAL_INTERCEPTOR_CONFIG, MsalBroadcastService, MsalGuard,
  MsalGuardConfiguration,
  MsalInterceptor, MsalInterceptorConfiguration, MsalModule, MsalRedirectComponent, MsalService
} from '@azure/msal-angular';
import { InteractionType, IPublicClientApplication, LogLevel, PublicClientApplication } from '@azure/msal-browser';

const isIE =
  window.navigator.userAgent.indexOf('MSIE ') > -1 ||
  window.navigator.userAgent.indexOf('Trident/') > -1;

function MSALGuardConfigFactory(): MsalGuardConfiguration {
  return {
    interactionType: InteractionType.Redirect,
    authRequest: {
      scopes: ['user.read'],
    },
  };
}

function MSALInterceptorConfigFactory(): MsalInterceptorConfiguration {
  const protectedResourceMap = new Map<string, Array<string>>();
  protectedResourceMap.set('https://graph.microsoft.com/v1.0/me', []);
  return {
    interactionType: InteractionType.Redirect,
    protectedResourceMap,
  };
}

function loggerCallback(logLevel: LogLevel, message: string) {
  console.log(message, logLevel);
}

export function MSALInstanceFactory(): IPublicClientApplication {
  
  return new PublicClientApplication({
    auth: {
      //clientId: '3acbc25d-276c-489a-9834-e3fef1daa51d',
      //authority: 'https://login.microsoftonline.com/consumers/957fe83a-7f3c-4d01-8235-50c8ee69e0ea',


      clientId: '381a63ba-e125-40d1-810f-30ebbd0f47f0',
      authority: 'https://telefonicaperuscrtyb2bdev.b2clogin.com/telefonicaperuscrtyb2bdev.onmicrosoft.com/B2C_1_signupsignin1',
      //redirectUri: 'msauth://pe.telefonica.ionicmsal/1wIqXSqBj7w%2Bh11ZifsnqwgyKrY%3D',
      
      knownAuthorities: ['telefonicaperuscrtyb2bdev.b2clogin.com'],

      //redirectUri: 'msauth://pe.telefonica.ionicmsal',
      //navigateToLoginRequestUrl: false,
    },
    cache: {
      cacheLocation: 'localStorage',
      storeAuthStateInCookie: isIE,
    },
    system: {
      loggerOptions: {
        loggerCallback,
        logLevel: LogLevel.Info,
        piiLoggingEnabled: false,
      },
    },
  });
}

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, IonicModule.forRoot(),
    AppRoutingModule,
    MsalModule,
    HttpClientModule],
  providers: [{ provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
  {
    provide: HTTP_INTERCEPTORS,
    useClass: MsalInterceptor,
    multi: true,
  },
  {
    provide: MSAL_INSTANCE,
    useFactory: MSALInstanceFactory,
  },
  {
    provide: MSAL_GUARD_CONFIG,
    useFactory: MSALGuardConfigFactory,
  },
  {
    provide: MSAL_INTERCEPTOR_CONFIG,
    useFactory: MSALInterceptorConfigFactory,
  },
    MsalService,
    MsalGuard,
    MsalBroadcastService
  ],
  bootstrap: [AppComponent, MsalRedirectComponent],
})
export class AppModule { }
