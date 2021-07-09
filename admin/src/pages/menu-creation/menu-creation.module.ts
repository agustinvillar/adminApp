import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { MenuCreationPage } from './menu-creation';

@NgModule({
  declarations: [MenuCreationPage],
  imports: [IonicPageModule.forChild(MenuCreationPage), SharedComponentsModule],
})
export class MenuCreationPageModule {}
