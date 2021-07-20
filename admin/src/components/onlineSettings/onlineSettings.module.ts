import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { OnlineSettingsComponent } from './onlineSettings';

@NgModule({
  declarations: [OnlineSettingsComponent],
  imports: [
    IonicModule,
    IonicSelectableModule,
  ],
  exports: [OnlineSettingsComponent],
})
export class OnlineSettingsComponentModule {}