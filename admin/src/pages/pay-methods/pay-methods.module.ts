import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { PayMethodsPage } from './pay-methods';

@NgModule({
  declarations: [PayMethodsPage],
  imports: [IonicPageModule.forChild(PayMethodsPage)],
})
export class PayMethodsModule {}