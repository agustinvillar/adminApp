import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { RestoActivityPage } from './restoActivity';

@NgModule({
  declarations: [RestoActivityPage],
  imports: [
    IonicPageModule.forChild(RestoActivityPage),
    SharedComponentsModule,
  ],
})
export class RestoActivityPageModule {}
