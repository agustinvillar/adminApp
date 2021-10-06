import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { AdminSettingsComponentModule } from '../../components/adminSettings/adminSettings.module';
import { OnlineSettingsComponentModule } from '../../components/onlineSettings/onlineSettings.module';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { SettingPage } from './setting';

@NgModule({
  declarations: [SettingPage],
  imports: [
    IonicPageModule.forChild(SettingPage),
    IonicSelectableModule,
    SharedComponentsModule,
    AdminSettingsComponentModule,
    OnlineSettingsComponentModule,
  ],
})
export class SettingPageModule {}
