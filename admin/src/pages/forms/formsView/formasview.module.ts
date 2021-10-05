import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { FormsviewPage } from './formasview';

@NgModule({
  declarations: [FormsviewPage],
  imports: [
    IonicPageModule.forChild(FormsviewPage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class FormasPageModule {}
