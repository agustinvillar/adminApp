import { Injectable } from '@angular/core';
import { ToastController, Toast } from "ionic-angular";

@Injectable()
export class ToastProvider {
  toast: Toast;

  constructor(public toastCtrl: ToastController) { }

  show(message, position = 'middle', showCloseButton = false, duration = 3000) {
    let options = {
      message: message,
      position: position,
      showCloseButton: showCloseButton,
      closeButtonText: 'ok'
    };
    if (!showCloseButton) { options["duration"] = duration; }

    this.toast = this.toastCtrl.create(options);
    this.toast.present();
    return this.toast;
  }

  showBottom(message, position = 'bottom', showCloseButton = false, duration = 3000) {
    return this.show(message, position, showCloseButton, duration);
  }

  showTop(message, position = 'top', showCloseButton = false, duration = 3000) {
    return this.show(message, position, showCloseButton, duration);
  }

  dismiss() {
    if (this.toast) { this.toast.dismiss(); }
  }
}
