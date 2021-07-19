import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { AdminSettingsComponent } from './adminSettings';

@NgModule({
  declarations: [AdminSettingsComponent],
  imports: [
    IonicModule,
  ],
  exports: [AdminSettingsComponent],
})
export class AdminSettingsComponentModule {}