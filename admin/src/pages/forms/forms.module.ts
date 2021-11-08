import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { FormsPage } from './forms';

@NgModule({
  declarations: [FormsPage],
  imports: [
    IonicPageModule.forChild(FormsPage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class FormasPageModule {}
