import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { SettingPage } from './setting';

@NgModule({
  declarations: [SettingPage],
  imports: [
    IonicPageModule.forChild(SettingPage),
    IonicSelectableModule,
    SharedComponentsModule,
  ],
})
export class SettingPageModule {}
