import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { FormascreatePage } from './formascreate';

@NgModule({
  declarations: [FormascreatePage],
  imports: [
    IonicPageModule.forChild(FormascreatePage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class FormasCreatePageModule {}
