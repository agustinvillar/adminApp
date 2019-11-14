import { LoadingProvider } from './../../providers/loading/loading';
import { Payment } from './../../models/payment';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { NavController, NavParams, MenuController } from 'ionic-angular';
import Swal from 'sweetalert2'

@Component({
  selector: 'page-refunds',
  templateUrl: 'refunds.html',
})
export class RefundsPage {

  payments: Payment[];
  days: number = 3;

  constructor(public navCtrl: NavController, public navParams: NavParams, private paymentProvider: PaymentProvider,
    private loading: LoadingProvider, private menu: MenuController) {
    this.paymentProvider.getPaymentsByStore(this.days).then(payments => {
      this.payments = payments;
    }).catch(error => {
      console.log(error);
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
        this.paymentProvider.getPaymentsByStore(this.days).then(payments => {
          Swal({ title: 'La devolucion se ha generado correctamente.', type: 'success', showConfirmButton: true });
          this.payments = payments;
        }).catch(error => {
          console.log(error);
        });
      }).catch(error => {
        this.loading.dismiss();
        Swal({ title: 'No se ha generado la devolucion.', type: 'warning', showConfirmButton: true });
      });
    });

  }

}
