import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { AngularFirestore } from 'angularfire2/firestore';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TableOpening } from '../../models/tableOpening';
import * as pdfmake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { File } from '@ionic-native/file'


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
 @Component({
   selector: 'page-modal-order',
   templateUrl: 'modal-order.html',
 })
 export class ModalOrderPage {
   order: Order;
   takeAwayOpening: Array<TakeAwayOpening>;
   tableOpening: Array<TableOpening>;
   closed: boolean;
   pdfFile: any;

   constructor(public viewCtrl: ViewController, public navParams: NavParams, public tableOpeningProvider: TableMovementsProvider,
    public afs: AngularFirestore,public file: File,) {
       this.order = navParams.get('order');
       console.log(this.order);
       let subs = this.getCurrentTA(this.order.tableOpeningId).subscribe(res =>{
        subs.unsubscribe();
        this.takeAwayOpening = res;
        console.log('ta', this.takeAwayOpening);
      });
      let subs2 = this.getCurrentTableOpening(this.order.tableOpeningId).subscribe(res =>{
        subs2.unsubscribe();
        this.tableOpening = res;
      })
       this.closed=false;
       this.setClosedVariable();
     }

     setClosedVariable(){
       if(this.order.tableOpeningId && this.order.takeAwayHour=="Resto"){
         this.tableOpeningProvider.getIfTableOpeningFromOrder(this.order.tableOpeningId).take(1).subscribe(tOpening => {
             this.closed = tOpening.closed;
         });
       }
     }

     getCurrentTA(tableOpeningId){
       return this.afs.collection<TakeAwayOpening>('takeAwayOpenings', ref=> ref.where('id', '==', tableOpeningId)).valueChanges();
     }

     getCurrentTableOpening(tableOpeningId){
       return this.afs.collection<TableOpening>('tableOpenings', ref=> ref.where('id', '==', tableOpeningId)).valueChanges();
     }
     // dismiss modal
     dismiss() {
       this.viewCtrl.dismiss();
     }

     makePdf() {
      pdfmake.vfs = pdfFonts.pdfMake.vfs;
      var docDefinition = {
      content: [
      {
      columns: [
      [
      { text: 'BITCOIN', style: 'header' },
      { text: 'Cryptocurrency Payment System', style: 'sub_header' },
      { text: 'WEBSITE: https://bitcoin.org/', style: 'url' },
      ]
      ]
      }
      ],
      styles: {
      header: {
      bold: true,
      fontSize: 20,
      alignment: 'right'
      },
      sub_header: {
      fontSize: 18,
      alignment: 'right'
      },
      url: {
      fontSize: 16,
      alignment: 'right'
      }
      },
      pageSize: 'A4',
      pageOrientation: 'portrait'
      };
      this.pdfFile = pdfmake.createPdf(docDefinition);
      this.downloadPdf();
      //pdfmake.createPdf(docDefinition).print();
      }

      downloadPdf() {
          /* this.pdfFile.getBuffer((buffer) => {
            var blob = new Blob([buffer], { type: 'application/pdf' });
     
            // Save the PDF to the data Directory of our App
            this.file.writeFile(this.file.dataDirectory, 'myletter.pdf', blob, { replace: true }).then(fileEntry => {
            })
          }); */
          // On a browser simply use download!
          this.pdfFile.download(this.order.orderNumber+ this.order.madeAt+'pdf');
          //https://github.com/imTigger/webapp-hardware-bridge
        
      }
   }
