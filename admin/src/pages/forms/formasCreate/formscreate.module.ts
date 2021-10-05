import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { FormscreatePage } from './formscreate';

@NgModule({
  declarations: [FormscreatePage],
  imports: [
    IonicPageModule.forChild(FormscreatePage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class FormsCreatePageModule {}
