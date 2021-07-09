import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { IonicSelectableModule } from 'ionic-selectable';
import { SuperLoginPage } from './superLogin';

@NgModule({
  declarations: [SuperLoginPage],
  imports: [IonicPageModule.forChild(SuperLoginPage), IonicSelectableModule],
})
export class SuperLoginPageModule {}
