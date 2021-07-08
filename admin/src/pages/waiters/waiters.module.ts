import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { WaitersPage } from './waiters';

@NgModule({
  declarations: [WaitersPage],
  imports: [IonicPageModule.forChild(WaitersPage), SharedComponentsModule],
})
export class WaitersPageModule {}
