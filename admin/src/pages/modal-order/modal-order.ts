import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { AngularFirestore } from 'angularfire2/firestore';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TableOpening } from '../../models/tableOpening';
import firebase from 'firebase';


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
   takeAwayOpening: any;
   tableOpening: any;
   closed: boolean;

   constructor(public viewCtrl: ViewController, public navParams: NavParams, public tableOpeningProvider: TableMovementsProvider,
    public afs: AngularFirestore) {
       this.order = navParams.get('order');
       this.getCurrentTA(this.order.tableOpeningId, this.takeAwayOpening).then(res =>{
        this.takeAwayOpening = res;
      });
      this.getCurrentTableOpening(this.order.tableOpeningId, this.tableOpening).then(res =>{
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

     getCurrentTA(tableOpeningId: string, ta: Array<TakeAwayOpening>){
       let tableop;
       const db = firebase.firestore();
       const collection = db.collection('tableOpenings');
       let query = collection.where('tableOpeningId', '==', tableOpeningId);
       return new Promise((resolve,reject) =>{
         query.get().then(snapshot =>{
           snapshot.forEach(doc =>{
            tableop = doc.data();
            tableop.id = doc.id;
           });
           resolve(ta);
         });
       });
     }

     getCurrentTableOpening(tableOpeningId: string, to: Array<TableOpening>){
      let tableop;
      const db = firebase.firestore();
      const collection = db.collection('tableOpenings');
      let query = collection.where('tableOpeningId', '==', tableOpeningId);
      return new Promise((resolve,reject) =>{
        query.get().then(snapshot =>{
          snapshot.forEach(doc =>{
           tableop = doc.data();
           tableop.id = doc.id;
          });
          resolve(to);
        });
      });
     }
     // dismiss modal
     dismiss() {
       this.viewCtrl.dismiss();
     }
   }
