import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { GiftsPage } from './gifts';

@NgModule({
  declarations: [GiftsPage],
  imports: [IonicPageModule.forChild(GiftsPage), SharedComponentsModule],
})
export class GiftsPageModule {}
