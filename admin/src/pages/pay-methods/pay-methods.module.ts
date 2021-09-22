import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { PayMethodsPage } from './pay-methods';

@NgModule({
  declarations: [PayMethodsPage],
  imports: [
    IonicPageModule.forChild(PayMethodsPage),
    SharedComponentsModule,
  ],
})
export class PayMethodsModule {}