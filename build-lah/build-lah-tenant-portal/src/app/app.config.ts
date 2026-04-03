import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { HTTP_INTERCEPTORS, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { TranslocoHttpLoader } from './transloco-loader';
import { provideTransloco } from '@jsverse/transloco';
import { accessTokenInterceptor } from './shared/http-interceptors/access-token-interceptor';
import { encodeHttpParamsInterceptor } from './shared/http-interceptors/encode-http-params-interceptor';
import { httpResponseInterceptor } from './shared/http-interceptors/http-response-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes), 
    provideClientHydration(withEventReplay()), 
    provideCharts(withDefaultRegisterables()), 
    provideHttpClient(
      withFetch(),
      withInterceptors([
        accessTokenInterceptor,
        encodeHttpParamsInterceptor,
        httpResponseInterceptor
      ])
    ), 
    provideTransloco({
        config: { 
          availableLangs: ['en'],
          defaultLang: 'en',
          // Remove this option if your application doesn't support changing language in runtime.
          reRenderOnLangChange: true,
          prodMode: !isDevMode(),
        },
        loader: TranslocoHttpLoader
      }), provideCharts(withDefaultRegisterables()),
  ]
};
