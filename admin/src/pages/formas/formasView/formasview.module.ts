import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { FormasviewPage } from './formasview';

@NgModule({
  declarations: [FormasviewPage],
  imports: [
    IonicPageModule.forChild(FormasviewPage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class FormasPageModule {}
