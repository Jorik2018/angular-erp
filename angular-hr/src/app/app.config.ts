import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { HttpClientModule } from '@angular/common/http';
import { provideHttpClient, withFetch, withInterceptors, withInterceptorsFromDi, HTTP_INTERCEPTORS } from "@angular/common/http";
import { ApiUrlInterceptor } from "./interceptors/api-url.interceptor";
import { apiUrlProvider } from "./tokens/api-url";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes), 
    //provideClientHydration(), 
    provideAnimationsAsync(),
    //importProvidersFrom(HttpClientModule),
    /*provideHttpClient(withInterceptors(
      [apiUrlInterceptor]
    ))*/
    provideHttpClient(withInterceptorsFromDi()),  
        {
            provide:HTTP_INTERCEPTORS,
            useClass: ApiUrlInterceptor,
            multi:true
        }, 
        apiUrlProvider
  ]
};
