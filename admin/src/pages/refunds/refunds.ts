import { ErrorLog } from './../../models/errorlog';
import { LoadingProvider } from './../../providers/loading/loading';
import { PaymentDto, StatusEnum, MethodEnum } from '../../providers/API/model/PaymentDto';
import { PaymentProvider } from './../../providers/payment/payment';
import { Component } from '@angular/core';
import { MenuController, Events, ModalController } from 'ionic-angular';
import Swal from 'sweetalert2'
import moment from 'moment';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import * as Enums from '../../app/enums';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ModalmessagesPage } from '../modalmessages/modalmessages';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { OrderProvider } from '../../providers/order/order';

@Component({
  selector: 'page-refunds',
  templateUrl: 'refunds.html',
})
export class RefundsPage {
  get paymentStatus() { return StatusEnum; }
  get paymentMethod() { return MethodEnum; }
  payments: PaymentDto[];
  from: Date;
  to: Date;
  pinMenu: boolean;
  store: Store;
  allBadges: any;
  messageBadge: number = 0;
  hasError: boolean;
  lastUpdated: string;
  orders: any;

  constructor(private paymentProvider: PaymentProvider,
    private loading: LoadingProvider, private menu: MenuController, public events: Events, public userProvider: UserProvider,
    public logProvider: LogProvider, public generalProvider: GeneralProvider, public storeProvider: StoreProvider,
    private commonCodeProvider: CommonCodeProvider, private modalCtrl: ModalController,
    public tableMovementsProvider: TableMovementsProvider, public orderProvider: OrderProvider) {
    this.events.subscribe('badges', (allbadges) => {
      this.allBadges = allbadges;
    });
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    this.store = storeProvider.getCurrent();
    this.getNewMessages();
    this.from = new Date();
    this.to = new Date();
  }

  find() {
    this.loading.present('Cargando ...');
    this.paymentProvider.getPaymentsByStore(this.from, this.to).then(payments => {
      this.payments = payments;
      this.loading.dismiss();
      this.lastUpdated = this.generalProvider.getCalculatedTime().format('DD/MM/YYYY HH:mm');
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
    this.loading.present('Cargando ...');
    this.paymentProvider.getPaymentItemsFirebase(paymentId).then(res => {
      const payment = res.payment;
      const tOpening: any = res.entity;
      if (payment.type == Enums.PaymentType.TABLE_OPENING) {
        this.tableMovementsProvider.getTableMovementsByDates(
          (moment(payment.paymentDate).subtract(1,'months')).unix(),
          moment(payment.paymentDate).unix()
        ).then(res => {
          let fams: any = res;
          fams = fams.filter(fam => {
            return fam.tableOpenings.filter(to => {
              return Number(to.paymentId) == paymentId;
            })
          });
          let family = fams[0];
          if(family){
            this.orderProvider.getOrdersByFamily(family).then(res => {
              let aux: any = res;
              this.orders = [];
              this.orderProvider.sortOrdersIntoFamilyOpenings(family, aux);
              family.tableOpenings.forEach(to => {
                if (Number(to.paymentId) == paymentId) {
                  this.commonCodeProvider.concatArray(this.orders, to.orders);
                }
              });
              this.createDetailToShow(tOpening, payment);
            });
          }else{
            throw 'family not found';
          }
        });
      } else {
        if (tOpening) {
          tOpening.orders ? this.orders = tOpening.orders : this.orders = [];
          this.createDetailToShow(tOpening, payment);
        }
      }
    }).catch(err => {
      Swal({
        type: 'error',
        title: 'No se pudo cargar los datos del pago',
        confirmButtonClass: 'swal-ok'
      });
      this.loading.dismiss();
    })
  }

  createDetailToShow(tOpening, payment) {
    let items = [];
    this.orders.forEach(order => {
      if (order.status != Enums.orderStatus.Cancelado) {
        order.items.forEach(item => {
          items.push(item);
        });
      }
    });
    let html = '<table class="items-table"><tr><th>Nombre</th><th>Precio</th></tr>';
    for (const item of items) {
      html += `<tr>
                      <td>${item.name}</td>
                      <td>$ ${item.subTotal} ${item.quantity == 1 ? '' : 'X'} ${item.quantity == 1 ? '' : item.quantity}</td>
                 </tr>`
    }
    if (tOpening.propina) {
      html += `<tr>
      <td>Propina:</td>
      <td>$ ${tOpening.propina}</td>
     </tr>`
    }
    if (tOpening.culteryPrice && tOpening.culteryPrice > 0) {
      html += `<tr>
      <td>Cubiertos:</td>
      <td>$ ${tOpening.culteryPrice}</td>
     </tr>`
    }
    if (tOpening.payingForAll && tOpening.cutleryPriceTotal && tOpening.cutleryPriceTotal > 0) {
      html += `<tr>
      <td>Cubiertos x${tOpening.culteryPriceAmount}:</td>
      <td>$ ${tOpening.cutleryPriceTotal}</td>
     </tr>`
    }
    if (payment.surcharge && payment.surcharge > 0) {
      html += `<tr>
      <td>Adicional por servicio:</td>
      <td>$ ${payment.surcharge}</td>
     </tr>`
    }
    if (payment.discounts) {
      for (const discount of payment.discounts) {
        html += `<tr>
        <td>${discount.name}:</td>
        <td>-$${discount.amount}</td>
        </tr>`
      }
    }
    html += '</table>';
    Swal({
      html: html,
      title: 'Detalle',
      confirmButtonClass: 'swal-ok'
    });
    this.loading.dismiss();
  }



  openMenu() {
    this.menu.open();
  }

  refund(paymentId, amount, entityFirebaseId) {
    Swal({
      title: 'Devolución $' + amount,
      html: '<p>¿Confirma devolución?</p><div class="swalButtonContainer"><button id="btnCancelRefund" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Cancelar' + '</button>' +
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
      this.loading.present('Devolucion en proceso ...');
      Swal.close();
      this.paymentProvider.refund(paymentId).then(response => {
        this.loading.dismiss();
        this.storeProvider.updateTakeAwayStatus(entityFirebaseId, Enums.orderStatus.Cancelado);
        this.paymentProvider.getPaymentsByStore(this.from, this.to).then(payments => {
          Swal({ title: 'La devolución se ha generado correctamente.', type: 'success', showConfirmButton: true });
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
        Swal({ title: 'No se ha generado la devolución.', type: 'warning', showConfirmButton: true });
      });
    });
  }

  getNewMessages() {
    this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m => {
      this.messageBadge = m.length;
    })
  }

  showMessages() {
    this.messageBadge = 0;
    this.commonCodeProvider.getNewMessages(this.store.id).subscribe(m => {
      m.forEach(mess => {
        this.commonCodeProvider.updateMessageRead(mess);
      })
    })
    let modalMessages = this.modalCtrl.create(ModalmessagesPage, { storeId: this.store.id })
    modalMessages.present();
  }

}
