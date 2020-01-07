import { ErrorLog } from './../../models/errorlog';
import { LoadingProvider } from './../../providers/loading/loading';
import { Payment } from './../../models/payment';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Events } from 'ionic-angular';
import Swal from 'sweetalert2'
import moment from 'moment';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { User } from '../../models/user';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';

@Component({
  selector: 'page-refunds',
  templateUrl: 'refunds.html',
})
export class RefundsPage {

  payments: Payment[];
  from: string;
  to: string;
  pinMenu: boolean;
  store: Store;

  constructor(public navCtrl: NavController, public navParams: NavParams, private paymentProvider: PaymentProvider,
    private loading: LoadingProvider, private menu: MenuController,public events:Events, public userProvider:UserProvider,
    public logProvider: LogProvider, public generalProvider: GeneralProvider, public storeProvider: StoreProvider) {
      this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.from = moment().format("YYYYMMDD");
    this.to = moment().format("YYYYMMDD");
    this.store = storeProvider.getCurrent();

    this.paymentProvider.getPaymentsByStore(this.from, this.to).then(payments => {
      this.payments = payments;
    }).catch(error => {
      this.generalProvider.getServerIncremental().then(time =>{
        let errors : ErrorLog = {
          error: error,
          date: time,
          userId:this.store.id,
          page:"RefundsPage",
          function:"completeTakeAway L224",
          module:"adminApp"
        }
        this.logProvider.addError(
          errors
        )
          this.generalProvider.logErrors(errors).then(res =>{
              return true;
          });
          this.generalProvider.sendErrorViaEmail(errors).then(res =>{
            return true;
          });
        });
    });
  }

  showItems(paymentId, type) {
    this.loading.present('Cargando...');
    this.paymentProvider.getPaymentItems(paymentId, type).then(items => {
      let html = '<table class="items-table"><tr><th>Nombre</th><th>Precio</th></tr>';
      for (const item of items)
        html += `<tr><td>${item.Name}</td><td>$${item.Price}</td></tr>`
      html += '</table>';
      Swal({
        html: html,
        title: 'Detalle',
        confirmButtonClass: 'swal-ok'
      });
      this.loading.dismiss();
    }).catch(error => {
      this.generalProvider.getServerIncremental().then(time =>{
        let errors : ErrorLog = {
          error: error,
          date: time,
          userId:this.store.id,
          page:"RefundsPage",
          function:"showItems L76",
          module:"adminApp"
        }
        this.logProvider.addError(
          errors
        )
          this.generalProvider.logErrors(errors).then(res =>{
              return true;
          });
          this.generalProvider.sendErrorViaEmail(errors).then(res =>{
            return true;
          });
        });
      this.loading.dismiss();
      console.error(error);
    });
  }

  openMenu() {
    this.menu.open();
  }

  refund(paymentId, amount) {
    Swal({
      title: 'Devolución $' + amount,
      html: '<p>¿Confirma devolucion?</p><div class="swalButtonContainer"><button id="btnCancelRefund" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Cancelar' + '</button>' +
        '<button id="btnConfirmRefund" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Confirmar Devolución' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });

    let btnCancel = document.getElementById("btnCancelRefund");
    btnCancel.addEventListener('click', () => {
      Swal.close();
    });
    let btnConfirm = document.getElementById("btnConfirmRefund");
    btnConfirm.addEventListener('click', () => {
      this.loading.present('Devolucion en proceso...');
      Swal.close();
      this.paymentProvider.refund(paymentId).then(response => {
        this.loading.dismiss();
        this.paymentProvider.getPaymentsByStore(this.from, this.to).then(payments => {
          Swal({ title: 'La devolucion se ha generado correctamente.', type: 'success', showConfirmButton: true });
          this.payments = payments;
        }).catch(error => {
          this.generalProvider.getServerIncremental().then(time =>{
            let errors : ErrorLog = {
              error: error,
              date: time,
              userId:this.store.id,
              page:"RefundsPage",
              function:"refund L127",
              module:"adminApp"
            }
            this.logProvider.addError(
              errors
            )
              this.generalProvider.logErrors(errors).then(res =>{
                  return true;
              });
              this.generalProvider.sendErrorViaEmail(errors).then(res =>{
                return true;
              });
            });
        });
      }).catch(error => {
        this.generalProvider.getServerIncremental().then(time =>{
          let errors : ErrorLog = {
            error: error,
            date: time,
            userId:this.store.id,
            page:"RefundsPage",
            function:"refund L148",
            module:"adminApp"
          }
          this.logProvider.addError(
            errors
          )
            this.generalProvider.logErrors(errors).then(res =>{
                return true;
            });
            this.generalProvider.sendErrorViaEmail(errors).then(res =>{
              return true;
            });
          });
        this.loading.dismiss();
        Swal({ title: 'No se ha generado la devolucion.', type: 'warning', showConfirmButton: true });
      });
    });

  }

}
