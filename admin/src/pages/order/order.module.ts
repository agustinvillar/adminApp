import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { OrderPage } from './order';

@NgModule({
  declarations: [OrderPage],
  imports: [
    IonicPageModule.forChild(OrderPage),
    DragulaModule,
    SharedComponentsModule,
  ],
  providers: [DragulaService],
})
export class OrderPageModule {}
