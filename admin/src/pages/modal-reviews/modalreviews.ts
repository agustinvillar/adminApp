import { Component } from '@angular/core';
import {
  IonicPage,
  NavController,
  NavParams,
  ViewController,
} from 'ionic-angular';

@IonicPage()
@Component({
  selector: 'page-modalreviews',
  templateUrl: 'modalreviews.html',
})
export class ReviewsModalPage {
  storeReviews: any;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private viewCtrl: ViewController
  ) {
    this.storeReviews = this.navParams.get('feedbacks').reverse();
  }

  dismiss() {
    this.navParams.get('feedbacks').reverse();
    this.viewCtrl.dismiss();
  }
}
