import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { CartComponent } from './cart';

@NgModule({
  declarations: [CartComponent],
  imports: [
    IonicModule,
  ],
  exports: [CartComponent],
})
export class CartComponentModule {}