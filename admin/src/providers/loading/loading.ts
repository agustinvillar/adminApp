import { Injectable } from '@angular/core';
import { Loading, LoadingController } from "ionic-angular";

/*
  Generated class for the LoadingProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class LoadingProvider {
  private loading: Loading;

  constructor(public loadingCtrl: LoadingController) {

  }

  // show the loading
  present(message: string) {
    if (this.loading) return;
    this.loading = this.loadingCtrl.create({
      content: message
    });
    return this.loading.present();
  }

  // hide the loading
  dismiss() {
    if (this.loading) {
      this.loading.dismiss();
      this.loading = null;
    };
  }
}
