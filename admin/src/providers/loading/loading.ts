import { Injectable } from '@angular/core';
import { Loading, LoadingController } from 'ionic-angular';

@Injectable()
export class LoadingProvider {
  private loading: Loading;

  constructor(public loadingCtrl: LoadingController) {}

  // show the loading
  present(message: string) {
    this.loading = this.loadingCtrl.create({
      content: message,
    });
    this.loading.present();
  }

  // hide the loading
  dismiss() {
    if (this.loading) this.loading.dismiss();
  }
}
