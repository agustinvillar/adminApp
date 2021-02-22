import { Component } from '@angular/core';
import { ViewController, NavParams, Events } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { Order } from "../../models/order";
import { AngularFirestore } from 'angularfire2/firestore';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { TableOpening } from '../../models/tableOpening';
import * as Enums from '../../app/enums';
import { ModalPage } from '../abstracts/modal';
import { OrderProvider } from '../../providers/order/order';
import { GeneralProvider } from '../../providers/API/general/general';
import { LoadingProvider } from '../../providers/loading/loading';
import swal from 'sweetalert2';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { Store } from '../../models/store';
import { StoreProvider } from '../../providers/store/store';
import { PaymentProvider } from '../../providers/payment/payment';

 @Component({
   selector: 'page-modal-order',
   templateUrl: 'modal-order.html',
 })

 export class ModalOrderPage extends ModalPage{
   order: Order;
   takeAwayOpening: Array<TakeAwayOpening>;
   tableOpening: Array<TableOpening>;
   closed: boolean;
   userUsername: string;
   store: Store;

   constructor(public viewCtrl: ViewController, public navParams: NavParams, public tableOpeningProvider: TableMovementsProvider,
    public afs: AngularFirestore, public events:Events, public orderProvider: OrderProvider,
    public generalProvider: GeneralProvider, public loadingProvider: LoadingProvider, public srIntegrationProvider: SRIntegrationProvider,
    public storeProvider: StoreProvider, public paymentProvider: PaymentProvider) {
      super(viewCtrl, events)
       this.order = navParams.get('order');
       this.userUsername = this.order.userName;
       this.store = storeProvider.getCurrent();

       let subs = this.getCurrentTA(this.order.tableOpeningId).subscribe(res =>{
        subs.unsubscribe();
        this.takeAwayOpening = res;
      });
      let subs2 = this.getCurrentTableOpening(this.order.tableOpeningId).subscribe(res =>{
        subs2.unsubscribe();
        this.tableOpening = res;
      })
       this.closed=false;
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

     addExtrasTotal(order: Order) {
      let total = 0;
      if (order.extras) { order.extras.forEach(extra => { total += Number(extra.price); }); }
      return total;
    }

    async changeOrderStatus(status, order){
      this.loadingProvider.present('cargando...');
      let incremental = await this.generalProvider.getServerIncremental();
      if(status == Enums.orderStatus.Cancelado){
        swal({
          type: 'warning',
          title: 'cancelar orden',
          html: '¿Seguro de que desea cancelar la orden?' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar Orden' + '</button>' +
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnGreen">' + 'Volver' + '</button>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnGiveOptionsAccept");
        btn.addEventListener("click", (e: Event) => {
          if(order.orderType == Enums.orderType.Mesa || order.orderType == Enums.orderType.Reserva){
            this.cancelTableBookOrderRefactor().then(res => {
              if (!res.dismiss) {
                this.paymentProvider.refundByOrder(order.id).then(()=>{
                  this.orderProvider.updateStatusCancel(order, Enums.orderStatus.Cancelado, incremental, order.userId, res.value, Enums.cancelSource.restaurant).then(res => {
                    this.srIntegrationProvider.checkCancelSR(this.store, order);
                  });
                });
              }
            });
          }
          else{
            swal({
              title: 'Ingrese motivo de cancelación',
              input: 'textarea',
              allowEnterKey: false,
              allowEscapeKey: false,
              showCancelButton: true,
              inputAttributes: {
                maxLength: '100'
              },
              inputValidator: (value) => {
                if (!value) {
                  return 'Debe ingresar un motivo'
                }
              }
            }).then(motive => {
              this.paymentProvider.refundByOrder(order.id).then(()=>{
                this.orderProvider.updateStatusCancel(order, Enums.orderStatus.Cancelado, incremental, order.userId, motive.value, Enums.cancelSource.restaurant).then(res => {
                  this.srIntegrationProvider.checkCancelSR(this.store, order);
                });
              });
            });
        }
        let btn2 = document.getElementById("btnGiveOptionsCancel");
        btn2.addEventListener("click", (e: Event) => {
          swal.close();
        });
        this.loadingProvider.dismiss();
      });
    }
    else{
      this.orderProvider.updateStatus(order, status, incremental, order.userId, true);
      this.loadingProvider.dismiss();
      swal({
        title: 'Estado de orden cambiado con éxito!',
        timer: 2000,
        type: 'success'
      });
      this.viewCtrl.dismiss();
    }
  }

    cancelTableBookOrderRefactor() {
      return swal({
        title: 'Ingrese motivo de cancelación',
        input: 'textarea',
        allowEnterKey: false,
        allowEscapeKey: false,
        showCancelButton: true,
        inputAttributes: {
          maxLength: '100'
        },
        inputValidator: (value) => {
          if (!value) {
            return 'Debe ingresar un motivo'
          }
        }
      })
    }
   }
