import { ErrorLog } from './../../models/errorlog';
import { LoadingProvider } from './../../providers/loading/loading';
import { Payment } from './../../models/payment';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { MenuController, Events } from 'ionic-angular';
import Swal from 'sweetalert2'
import moment from 'moment';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import * as Enums from '../../app/enums';
import { PageTypeInterface } from '../interfaces/pageType';

@Component({
  selector: 'page-refunds',
  templateUrl: 'refunds.html',
})
export class RefundsPage implements PageTypeInterface {

  payments: Payment[];
  from: Date;
  to: Date;
  pinMenu: boolean;
  store: Store;
  allBadges: any;
  hasError: boolean;
  lastUpdated: string;

  constructor(private paymentProvider: PaymentProvider,
    private loading: LoadingProvider, private menu: MenuController, public events: Events, public userProvider: UserProvider,
    public logProvider: LogProvider, public generalProvider: GeneralProvider, public storeProvider: StoreProvider) {
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = storeProvider.getCurrent();
    this.from = new Date();
    this.to = new Date();
  }

  find() {
    this.loading.present('Cargando...');
    const from = moment(this.from).format("YYYYMMDD");
    const to = moment(this.to).format("YYYYMMDD");
    this.paymentProvider.getPaymentsByStore(from, to).then(payments => {
      this.payments = payments;
      this.loading.dismiss();
      this.lastUpdated = moment().format('DD/MM/YYYY HH:mm');
    }).catch(e => {
      this.loading.dismiss();
      this.hasError = true;
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.store.id,
        page: "RefundsPage",
        function: "completeTakeAway L224",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    });
  }

  showItems(paymentId, type) {
    this.loading.present('Cargando...');
    this.paymentProvider.getPaymentItems(paymentId, type).then(items => {
      let html = '<table class="items-table"><tr><th>Nombre</th><th>Precio</th></tr>';
      for (const item of items)
        html += `<tr>
                      <td>${item.Name}</td>
                      <td>$${item.Price} ${item.Quantity == 1 ? '' : 'X'} ${item.Quantity == 1 ? '' : item.Quantity}</td>
                 </tr>`
      html += '</table>';
      Swal({
        html: html,
        title: 'Detalle',
        confirmButtonClass: 'swal-ok'
      });
      this.loading.dismiss();
    }).catch(e => {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.store.id,
        page: "RefundsPage",
        function: "showItems L76",
        module: "adminApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      this.loading.dismiss();
    });
  }

  openMenu() {
    this.menu.open();
  }

  refund(paymentId, amount, entityFirebaseId) {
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
        this.storeProvider.updateTakeAwayStatus(entityFirebaseId, Enums.orderStatus.Cancelado);
        const from = moment(this.from).format("YYYYMMDD");
        const to = moment(this.to).format("YYYYMMDD");
        this.paymentProvider.getPaymentsByStore(from, to).then(payments => {
          Swal({ title: 'La devolucion se ha generado correctamente.', type: 'success', showConfirmButton: true });
          this.payments = payments;
        }).catch(error => { throw error; });
      }).catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.store.id,
          page: "RefundsPage",
          function: "refund L148",
          module: "adminApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
        this.loading.dismiss();
        Swal({ title: 'No se ha generado la devolucion.', type: 'warning', showConfirmButton: true });
      });
    });
  }
  getType() {
    return Enums.PageType.Page
  }
}
