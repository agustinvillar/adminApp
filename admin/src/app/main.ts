import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app.module';

console.warn = function () { };
console.error = function () { };

platformBrowserDynamic().bootstrapModule(AppModule);
