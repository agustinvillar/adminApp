import { Injectable } from '@angular/core';
import { ToastController } from "ionic-angular";

@Injectable()
export class ToastProvider {

  constructor(public toastCtrl: ToastController) {

  }

  show(message, position = 'middle', showCloseButton = false, duration = 3000) {
    let options = {
      message: message,      
      position: position,
      showCloseButton: showCloseButton,
      closeButtonText: 'ok'
    };
    if (!showCloseButton) { options["duration"] = duration; }
    
    let toast = this.toastCtrl.create(options);
    toast.present();
    return toast;
  }
}
