import { NgModule } from '@angular/core';
import {
  MatMenuModule,
} from '@angular/material';
import { IonicModule } from 'ionic-angular';
import { HeaderComponent } from './header';

@NgModule({
  declarations: [HeaderComponent],
  imports: [
    IonicModule,
    MatMenuModule,
  ],
  exports: [HeaderComponent],
})
export class HeaderComponentModule {}
