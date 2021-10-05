import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { MarketDetailsPage } from './market-details';

@NgModule({
  declarations: [MarketDetailsPage],
  imports: [
    IonicPageModule.forChild(MarketDetailsPage),
    SharedComponentsModule,
  ],
})
export class MarketDetailsPageModule {}
