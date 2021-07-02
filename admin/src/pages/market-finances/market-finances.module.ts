import { NgModule } from '@angular/core';
import {
  MatButtonModule,
  MatDatepickerModule,
  MatFormFieldModule,
  MatInputModule,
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
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatTableModule,
    SharedComponentsModule,
  ],
})
export class MarketFinancesPageModule {}
