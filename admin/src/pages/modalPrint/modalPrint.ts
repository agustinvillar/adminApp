import { Component, ElementRef, ViewChild } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { Print } from '../../models/print';
declare var html2canvas: any;

@Component({
  selector: 'page-modalPrint',
  templateUrl: 'modalPrint.html',
})
export class ModalPrint {
  @ViewChild('html2canvas') test: ElementRef;
  ticket: Print;

  constructor(private viewCtrl: ViewController, public navParams: NavParams) { 
    this.ticket = navParams.get('ticket');
  }

  async ionViewDidLoad() {    
    let canvas = await html2canvas(this.test.nativeElement);    
    // this.dismiss(canvas.toDataURL ("image / png", 1));    
  }

  dismiss(img: any){
    this.viewCtrl.dismiss({ticketImg: img});
  }

}
