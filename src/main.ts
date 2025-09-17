import { AppComponent } from './app/app.component';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { provideOAuthClient } from 'angular-oauth2-oidc';
import { HTTP_INTERCEPTORS } from '@angular/common/http';3
import { AuthInterceptor } from './app/interceptor/auth.interceptor';


bootstrapApplication(AppComponent, appConfig).catch((err) =>{

    console.error(err)

}

);
