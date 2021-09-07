import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { SharedComponentsModule } from '../../../components/shared-components.module';
import { CargaCondimentosviewPage } from './cargacondimentosview';

@NgModule({
  declarations: [CargaCondimentosviewPage],
  imports: [IonicPageModule.forChild(CargaCondimentosviewPage), SharedComponentsModule],
  exports: [CargaCondimentosviewPage]
})
export class CargaCondimentoViewPageModule {}
