import { UserModel } from "./../../providers/API/model/PaymentDto";
import { ErrorLog } from "./../../models/errorlog";
import { LoadingProvider } from "./../../providers/loading/loading";
import {
  PaymentDto,
  StatusEnum,
  MethodEnum,
} from "../../providers/API/model/PaymentDto";
import { PaymentProvider } from "./../../providers/payment/payment";
import { Component } from "@angular/core";
import { AlertController, Events, IonicPage } from "ionic-angular";
import Swal from "sweetalert2";
import { UserProvider } from "../../providers/user/user";
import { LogProvider } from "../../providers/log/log";
import { GeneralProvider } from "../../providers/API/general/general";
import { StoreProvider } from "../../providers/store/store";
import { Store } from "../../models/store";
import * as Enums from "../../app/enums";
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import { OrderProvider } from "../../providers/order/order";
import { MatTableDataSource } from "@angular/material";
import { CommonCodeProvider } from "../../providers/common-code/common-code";
import { SettingProvider } from "../../providers/setting/setting";
import * as Error from "../../providers/errors";
import moment from "moment";
import { CashRegisterProvider } from "../../providers/cashRegister/cashRegister";
import { PricesProvider } from '../../providers/prices/prices';
import { Order } from "../../models/order";

@IonicPage()
@Component({
  selector: "page-refunds",
  templateUrl: "refunds.html",
})
export class RefundsPage {
  get paymentStatus() {
    return StatusEnum;
  }
  get paymentMethod() {
    return MethodEnum;
  }
  from: Date;
  to: Date;
  store: Store;
  hasError: boolean;
  lastUpdated: string;
  selectedIndex: number = -1;
  dataAux: PaymentDto[];
  searchTerm: string;
  orders: any;
  dataSource: MatTableDataSource<PaymentDto>;
  displayedColumns = [
    "Method",
    "Card",
    "Type",
    "Status",
    "DateCreated",
    "Refund",
    "ShowItems",
    "Total",
    "Billed",
  ];
  waiting = false;
  constructor(
    private paymentProvider: PaymentProvider,
    private loading: LoadingProvider,
    public events: Events,
    public userProvider: UserProvider,
    public logProvider: LogProvider,
    public generalProvider: GeneralProvider,
    public storeProvider: StoreProvider,
    public commonProvider: CommonCodeProvider,
    public tableMovementsProvider: TableMovementsProvider,
    public orderProvider: OrderProvider,
    public alertCtrl: AlertController,
    public settingsProvider: SettingProvider,
    public priceServ: PricesProvider,
    private cashRegisterProvider: CashRegisterProvider
  ) {
    this.store = storeProvider.getCurrent();
    this.from = new Date();
    this.to = new Date();
    this.find();
  }

  find() {
    this.waiting = true;
    this.paymentProvider
      .getPaymentsByStore({
        from: this.from,
        to: this.to
      })
      .then((payments) => {
        payments.sort(function (a, b) {
          if (
            moment(a.DateCreated, "DD/MM/YYYY HH:mm") <
            moment(b.DateCreated, "DD/MM/YYYY HH:mm")
          ) {
            return 1;
          }
          if (
            moment(a.DateCreated, "DD/MM/YYYY HH:mm") >
            moment(b.DateCreated, "DD/MM/YYYY HH:mm")
          ) {
            return -1;
          }
          return 0;
        });
        this.dataAux = payments;
        this.dataSource = new MatTableDataSource(payments);
        this.waiting = false;
        this.lastUpdated = this.generalProvider
          .getCalculatedTime()
          .format("DD/MM/YYYY HH:mm");
      })
      .catch((e) => {
        this.waiting = false;
        this.hasError = true;
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.store.id,
          page: "RefundsPage",
          function: "completeTakeAway L224",
          module: "adminApp",
        };
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
  }

  showItems(paymentId) {
    this.waiting = true;
    this.paymentProvider
      .getPaymentItemsFirebase(paymentId)
      .then((res) => {
        this.waiting = false;
        const payment = res.payment;
        const tOpening: any = res.entity;
        tOpening.orders ? (this.orders = tOpening.orders) : (this.orders = []);
        this.createDetailToShow(tOpening, payment);
      })
      .catch(() => {
        this.waiting = false;
        Swal({
          type: "error",
          title: "No se pudo cargar los datos del pago",
          confirmButtonClass: "swal-ok",
        });
      });
  }

  highlight(row) {
    this.selectedIndex = row.PaymentId;
  }


  createDetailToShow(tOpening, payment) {
    console.log(payment);
    let items = [];
    let extras = [];
    this.orders.forEach((order) => {
      if (
        order.status != Enums.orderStatus.Cancelado &&
        order.status != Enums.orderStatus.Reembolsado
      ) {
        order.items.forEach((item) => {
          item.isMarket = order.isMarket;
          items.push(item);
        });
        if (order.extras) {
          order.extras.forEach((extra) => {
            extras.push(extra);
          });
        }
      }
    });
    let html =
      '<table class="items-table">';
    for (const item of items) {
      html += `<tr>
                    <td> ${item.quantity} x ${item.name}</td>
                    <td  style="text-align:right">$ ${Number(this.priceServ.recalculateSubtotal(item)).toFixed(2)}</td>
               </tr>`;
      if (item.options) {

        let optionalsHtml = '';

        for (let optional of item.options) {
          optionalsHtml += `<tr>
                  <td> ${optional.qty} x  ${optional.name} </td>`;
          if (optional.price <= 0) {
            optionalsHtml += `<td> </td>`;
          } else {
            optionalsHtml += `<td  style="text-align:right"> $ ${Number(optional.price).toFixed(2)}  </td>`;
          }
          optionalsHtml += `</tr>`;

        }
        html += optionalsHtml;
      }
    }
    for (const extra of extras) {
      html += `<tr>
                    <td>${extra.name}</td>
                    <td>$ ${Number(extra.price).toFixed(2)} </td>
               </tr>`;
    }
    if (tOpening.propina) {
      html += `<tr>
    <td>Propina:</td>
    <td  style="text-align:right">$ ${tOpening.propina.toFixed(2)}</td>
   </tr>`;
    }
    if (tOpening.artisticCutleryTotal && tOpening.artisticCutleryTotal > 0) {
      html += `<tr>
    <td>${tOpening.artisticCutleryNumber} x Cubiertos artisticos: </td>
    <td  style="text-align:right">$ ${tOpening.artisticCutleryTotal.toFixed(2)}</td>
   </tr>`;
    }



    if (
      tOpening.cutleryPriceTotal &&
      tOpening.cutleryPriceTotal > 0
    ) {
      html += `<tr>
    <td>${tOpening.culteryPriceAmount} x Cubiertos:</td>
    <td  style="text-align:right">$ ${tOpening.cutleryPriceTotal.toFixed(2)}</td>
   </tr>`;
    }

    if (payment.surcharge && payment.surcharge > 0) {
      html += `<tr>
    <td>Adicional por servicio:</td>
    <td  style="text-align:right">$ ${payment.surcharge.toFixed(2)}</td>
   </tr>`;
    }

    
    if (payment.discounts) {
      for (const discount of payment.discounts) {
        html += `<tr>
      <td>${discount.name}:</td>
      <td style="text-align:right">-$${discount.amount.toFixed(2)}</td>
      </tr>`;
      }
    }

    const discount = this.getDiscount(tOpening, payment);
    if (discount) {
      html += `<tr>
    <td>Cupón ${discount.code}:</td>
    <td  style="text-align:right" >-$ ${discount.amount.toFixed(2)}</td>
   </tr>`;
    }

    html += `<tr>
  <td>Total:</td>
  <td  style="text-align:right">$ ${payment.totalToPay.toFixed(2)}</td>
 </tr>`;

    html += '</table>';
    Swal({
      html: html,
      title: "Detalle",
      confirmButtonClass: "swal-ok",
    });
  }

  async refund(payment: PaymentDto) {
    if (!this.userProvider.getCurrentUser().isSuperUser) {
      let serverTime = await this.generalProvider.getServerTime();
      let now = moment(serverTime);
      let paymentDate = moment(payment.DateCreated, "DD/MM/YYYY HH:mm");
      let diff = now.diff(paymentDate, "hours");
      if (diff < 24) {
        this.refundFlow(payment);
      } else {
        this.commonProvider.showErrorMsg(Error.ERROR_REFOUND_NOT_AVAILABLE);
      }
    } else {
      this.refundFlow(payment);
    }
  }

  refundFlow(payment) {
    this.commonProvider.showConfirmationSwal(Error.WARNING_REFUND_QUESTION, () => {
      let sub = this.userProvider.getCurrent().subscribe(async (user) => {
        try {
          if (user.isSuperUser) await this.checkPassword();
          this.loading.present('Devolución en proceso ...');
          try {
            let data: any = null;
            if (this.store.moduleCashRegister && payment.MethodName == 'Efectivo') {
              let cashRegister =
                this.cashRegisterProvider.getCurrentCashRegister();
              if (cashRegister && this.store.currentCashRegister) {
                if (cashRegister.isClosing)
                  throw Error.ERROR_CASH_REGISTER_IS_CLOSING;
                data = {};
                data.cashRegisterId = cashRegister.id;
                data.userId = this.userProvider.getCurrentUser().id;
                data.globalRegisterRef = this.store.currentCashRegister.id;
                data.total = payment.TotalPayedByClient;
              } else {
                throw Error.ERROR_NO_CASH_REGISTER_PAY;
              }
            }
            await this.paymentProvider.refund(payment.PaymentId);
            if (data)
            await this.tableMovementsProvider.createMovementRefund(data);
            this.storeProvider.updateTakeAwayStatus(
              payment.EntityFirebaseId,
              Enums.orderStatus.Reembolsado
            );
            let order: Order =
              await this.orderProvider.getOrderByTableOpeningId(
                payment.EntityFirebaseId
              );
            if (order.orderType == Enums.orderType.Mesa)
              await this.tableMovementsProvider.updateCancelTableOpeningFamilyStatus(
                order.tableOpeningFamilyId
              );
            const payments = await this.paymentProvider.getPaymentsByStore({
              from: this.from,
              to: this.to,
            });
            payments.sort(function (a, b) {
              if (
                moment(a.DateCreated, 'DD/MM/YYYY HH:mm') <
                moment(b.DateCreated, 'DD/MM/YYYY HH:mm')
              ) {
                return 1;
              }
              if (
                moment(a.DateCreated, 'DD/MM/YYYY HH:mm') >
                moment(b.DateCreated, 'DD/MM/YYYY HH:mm')
              ) {
                return -1;
              }
              return 0;
            });
            this.loading.dismiss();
            Swal({
              title: 'La devolución se ha generado correctamente.',
              type: 'success',
              showConfirmButton: true,
            });
            this.dataSource = new MatTableDataSource(payments);
          } catch (e) {
            const error: ErrorLog = {
              error: JSON.stringify(e),
              userId: this.store.id,
              page: 'RefundsPage',
              function: 'refund L148',
              module: 'adminApp',
            };
            this.logProvider.addError(error);
            this.logProvider.logErrors(error);
            this.logProvider.sendErrorViaEmail(error);
            this.loading.dismiss();
            Swal({
              title: 'No se ha generado la devolución.',
              type: 'warning',
              showConfirmButton: true,
            });
          }
        } catch (error) {
          this.loading.dismiss();
          if (error != 'cancel') return this.showErrorMsg(error);
        }
        sub.unsubscribe();
      });
    });
  }

  getDiscount(tOpening: any, payment) {
    if (tOpening.offerCupon && tOpening.discountAmmount) {
      return {
        code: tOpening.offerCupon.code,
        amount: tOpening.discountAmmount,
      };
    } else if (
      tOpening.payingForAll &&
      payment.tableOpeningFamily &&
      payment.tableOpeningFamily.offerCupon
    ) {
      return {
        code: payment.tableOpeningFamily.offerCupon.code,
        amount: payment.tableOpeningFamily.discountAmmount,
      };
    }
    return null;
  }
  cleanSearch(): void {
    this.searchTerm = "";
    this.dataSource = new MatTableDataSource(this.dataAux);
  }
  onSearchChange() {
    const search = this.searchTerm.trim();
    if (search == "") return this.cleanSearch();
    const result = this.dataAux.filter((d) => {
      return (
        (d.User && d.User.Email && d.User.Email.includes(search)) ||
        (d.User && d.User.Name && d.User.Name.includes(search)) ||
        (d.User && d.User.Phone && d.User.Phone.includes(search))
      );
    });
    this.dataSource = new MatTableDataSource(result);
  }

  async showUser(user: UserModel) {
    this.loading.present("cargando");
    let usr: any = await this.userProvider.getCustomerByEmail(user.Email);
    let html = `<p>Email: ${user.Email}</p><p>Teléfono: ${user.Phone}</p><p>Nombre: ${user.Name}</p>`;
    if (usr) {
      html = `<p>Email: ${usr.email}</p><p>Teléfono: ${usr.phone}</p><p>Nombre: ${user.Name}</p>`;
    }
    this.loading.dismiss();
    return Swal({
      title: "Cliente",
      html: html,
      type: "info",
      showConfirmButton: true,
      confirmButtonText: "OK",
    });
  }

  async checkPassword() {
    const res = await Swal({
      title: "Ingrese contraseña",
      input: "password",
      showCancelButton: true,
      cancelButtonText: "Cancelar",
      heightAuto: false,
    });
    if (!res.dismiss) {
      if (!res.value) throw "Ingrese contraseña";
      return await this.settingsProvider.checkPassword(
        res.value,
        "discountCreation"
      );
    } else throw "cancel";
  }

  showErrorMsg(error: string) {
    Swal({
      type: "error",
      title: error,
      heightAuto: false,
    });
  }
}