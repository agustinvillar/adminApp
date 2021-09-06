import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { CargaCondimentoscreatePage } from './cargacondimentoscreate';

@NgModule({
  declarations: [CargaCondimentoscreatePage],
  imports: [
    IonicPageModule.forChild(CargaCondimentoscreatePage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class CargaCondimentosCreatePageModule {}
