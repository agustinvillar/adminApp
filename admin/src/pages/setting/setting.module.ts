import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { AdminSettingsComponent } from '../../components/adminSettings/adminSettings';
import { OnlineSettingsComponent } from '../../components/onlineSettings/onlineSettings';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { SettingPage } from './setting';

@NgModule({
  declarations: [SettingPage],
  imports: [
    IonicPageModule.forChild(SettingPage),
    IonicSelectableModule,
    SharedComponentsModule,
    AdminSettingsComponent,
    OnlineSettingsComponent,
  ],
})
export class SettingPageModule {}
