import { NgModule } from '@angular/core';
import {
  MatDatepickerModule,
  MatFormFieldModule,
  MatProgressBarModule,
  MatTableModule,
} from '@angular/material';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { MarketFinancesPage } from './market-finances';

@NgModule({
  declarations: [MarketFinancesPage],
  imports: [
    IonicPageModule.forChild(MarketFinancesPage),
    MatDatepickerModule,
    MatFormFieldModule,
    MatProgressBarModule,
    MatTableModule,
    SharedComponentsModule,
  ],
})
export class MarketFinancesPageModule {}
