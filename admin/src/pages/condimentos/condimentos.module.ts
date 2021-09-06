import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CondimentosPage } from './condimentos';

@NgModule({
  declarations: [CondimentosPage],
  imports: [IonicPageModule.forChild(CondimentosPage), SharedComponentsModule],
  exports:[CondimentosPage]
})
export class MenuCreationPageModule {}
