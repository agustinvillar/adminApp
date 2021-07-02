import { NgModule } from '@angular/core';
import {
  MatButtonModule,
  MatDatepickerModule,
  MatInputModule,
  MatTableModule,
} from '@angular/material';
import { MatFormFieldModule } from '@angular/material/form-field';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { DiscountsPage } from './discounts';

@NgModule({
  declarations: [DiscountsPage],
  imports: [
    IonicPageModule.forChild(DiscountsPage),
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    SharedComponentsModule,
  ],
})
export class DiscountsPageModule {}
