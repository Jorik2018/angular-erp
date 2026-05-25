import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';
import { App } from '@capacitor/app';
import Swal from 'sweetalert2';



App.addListener('appUrlOpen', (data: any) => {
  console.log('Deep Link Triggered Main!',data);
});

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
