import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { DragulaModule, DragulaService } from 'ng2-dragula';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CategoriesPage } from './categories';

@NgModule({
  declarations: [CategoriesPage],
  imports: [
    IonicPageModule.forChild(CategoriesPage),
    SharedComponentsModule,
    DragulaModule,
  ],
  providers: [DragulaService],
})
export class CategoriesPageModule {}
