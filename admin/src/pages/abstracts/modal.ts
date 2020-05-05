
import { ViewController, Events } from 'ionic-angular';

export abstract class ModalPage {


  constructor(public viewCtrl: ViewController, public events: Events) {
    this.events.subscribe("CloseModal", () => {
      this.events.unsubscribe("CloseModal");
      this.dismiss();
    })
  }
  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }
}
