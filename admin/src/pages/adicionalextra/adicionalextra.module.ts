import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { AdicionalExtraPage } from './adicionalextra';

@NgModule({
  declarations: [AdicionalExtraPage],
  imports: [
    IonicPageModule.forChild(AdicionalExtraPage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class AdicionalExtraPageModule {}
