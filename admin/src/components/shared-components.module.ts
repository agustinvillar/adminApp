import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { PipesModule } from '../pipes/pipes.module';
import { HeaderComponent } from './header/header';

@NgModule({
  declarations: [HeaderComponent],
  imports: [IonicModule, PipesModule],
  exports: [HeaderComponent, PipesModule],
})
export class SharedComponentsModule {}
