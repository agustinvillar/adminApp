import { NgModule } from "@angular/core";
import { MatFormFieldModule, MatInputModule, MatSelectModule } from "@angular/material";
import { IonicModule } from "ionic-angular";
import { MatInputHourComponent } from "./mat-input-hour";

@NgModule({
    declarations: [MatInputHourComponent],
    imports: [
      IonicModule,
      MatFormFieldModule,
      MatInputModule,
      MatSelectModule,
    ],
    exports: [MatInputHourComponent],
  })
  export class MatInputHourComponentModule {}