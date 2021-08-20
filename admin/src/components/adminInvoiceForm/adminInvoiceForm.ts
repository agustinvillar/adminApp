import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';
import { AdminOrder } from '../../models/adminOrder';
import { Store } from '../../models/store';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { AdminDiscounts, AdminPayment, Invoice } from '../../models/adminPayment';
import { LoadingProvider } from '../../providers/loading/loading';
import { Events, ModalController } from 'ionic-angular';
import { CartItem } from '../../models/cart-item';
import * as Enums from '../../app/enums';
import { AdminTableOrder } from '../../models/adminTableOrder';
import { ModalSelectItemsToPayPage } from '../../pages/modal-select-items-to-pay/modal-select-items-to-pay';
import { AdminOrdersProvider } from '../../providers/adminOrders/adminOrders';
import * as error from '../../providers/errors';
import { AdminCustomer } from '../../models/adminCustomer';
import { DocType, InvoiceDto, RecieverDto } from '../../providers/API/model/InvoiceDto';
import { InvoiceProvider } from '../../providers/API/invoice/invoice';
import { PrintProvider } from '../../providers/print/print';
import { ADMIN_PAGES } from '../../providers/pages';


@Component({
  selector: 'adminInvoiceForm',
  templateUrl: 'adminInvoiceForm.html',
})
export class AdminInvoiceFormComponent {
  @Input() adminOrder: AdminOrder;
  @Input() adminCustomer: AdminCustomer;
  @Input() discounts: Array<AdminDiscounts> = [];
  @Output() payment = new EventEmitter<any>();
  itemsToPay: Array<CartItem> = [];
  itemsLeftToPay: Array<CartItem> = [];
  adminForm: FormGroup;
  formDisabled: boolean = false;
  store: Store;
  user: User;
  discountTotal: number;
  adminOrderTable: AdminTableOrder;
  prevCutleryNum: any = 0;
  cutleryNum: any = 0;
  prevArtisticCutleryNum: any = 0;
  artisticCutleryNum: any = 0;
  preEstablishedAsPartial: boolean;
  subTotal: number;
  total: number;
  cutleryTotal: number;
  artistiCutleryTotal: number;
  cutleryNumText = error.cutleryNumText;
  artisticCutleryNumText = error.artisticCutleryNumText;
  type = Enums.AdminOrderType;
  deliveryFee: any = 0;
  prevDeliveryFee: any = 0;



  constructor(
    public formBuilder: FormBuilder,
    private storeProvider: StoreProvider, private userProvider: UserProvider,
    private loadingProvider: LoadingProvider, public adminPaymentsProvider: AdminPaymentsProvider,
    private generalProvider: GeneralProvider, private commonProvider: CommonCodeProvider,
    public events: Events, private modalCtrl: ModalController,
    private adminOrdersProvider: AdminOrdersProvider, private invoiceProvider: InvoiceProvider,
    private printProvider: PrintProvider
  ) {
    this.store = this.storeProvider.getCurrent();
    if (!this.store.payMethods || this.store.payMethods.length == 0) this.store.payMethods = [{ cash: true, acquirer: null, method: null, cardName: null }];
    this.user = this.userProvider.getCurrentUser();
    this.adminForm = formBuilder.group({
      parcialPayment: new FormControl(false),
    });
  }

  selectItemsToPay() {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_SELECT_ITEMS_TO_PAY_PAGE, { itemList: this.itemsLeftToPay, itemsToPay: this.itemsToPay }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
      if (res) {
        if (res.itemsToPay) this.itemsToPay = res.itemsToPay;
        if (res.oldItemList) this.itemsLeftToPay = res.oldItemList;
        this.calculateTotals();
      }
    });
    modal.present();
  }

  ngOnInit() {
    setTimeout(() => {
      if (this.adminOrder) {
        if (this.adminOrder.type == Enums.AdminOrderType.TABLE) {
          this.adminOrderTable = this.adminOrder;
          this.itemsLeftToPay = this.commonProvider.cloneArray(this.adminOrder.items);
          this.changePartialPayment();
        }
      }
      this.calculateTotals();
    }, 500);
  }

  ngOnChanges() {
    if (this.adminOrder) this.calculateTotals();
  }

  calculateTotals() {
    if (this.adminOrder.type == Enums.AdminOrderType.TABLE) {
      if (this.adminOrderTable) {
        let result = this.commonProvider.calculatePartialPaymentTotal(this.adminForm.controls.parcialPayment.value ? this.itemsToPay : this.adminOrder.items, this.store, this.cutleryNum, this.artisticCutleryNum, this.discounts);
        this.total = result.total;
        this.subTotal = result.subTotal;
        this.discountTotal = result.discount;
        this.cutleryTotal = result.cutleryTotal;
        this.artistiCutleryTotal = result.artisticTotal;
      }
    } else {
      this.commonProvider.calculateAdminOrderTotal(this.adminOrder, Number(this.deliveryFee));
      this.total = this.adminOrder.total;
      this.subTotal = this.adminOrder.subTotal;
      if (this.discounts) this.discountTotal = this.adminOrder.totalDiscounts;
    }
  }

  changePartialPayment() {
    if (this.adminForm.controls.parcialPayment.value) this.itemsToPay = [];
    else this.itemsToPay = this.adminOrder.items;
    this.itemsLeftToPay = this.commonProvider.cloneArray(this.adminOrder.items);
    this.calculateTotals();
  }

  async bill() {
    try {
      let controls = this.adminForm.controls;
      if (this.adminForm.valid) {
        this.loadingProvider.present("creando factura...");
        if (this.adminOrderTable) {
          await this.tablePayment(controls);
        } else {
          await this.orderPayment(controls);
        }
      } else {
        if (!controls.tip.valid) throw 'Ingrese propina';
        if (!controls.payMethod.valid) throw 'Seleccione un método de pago';
      }
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      this.loadingProvider.dismiss();
    }
  }

  async tablePayment(controls) {
    let partial = controls.parcialPayment.value;
    if (partial) {
      if (!this.itemsToPay || this.itemsToPay.length == 0) throw 'Seleccione items a pagar'
    } else {
      this.itemsToPay = this.commonProvider.cloneArray(this.adminOrder.items);
      this.itemsLeftToPay = [];
    }
    this.commonProvider.validateCutlery(this.store.mandatoryCutlery, this.cutleryNum, error.cutleryNumText);
    this.commonProvider.validateCutlery(this.store.mandatoryArtisticCutlery, this.artisticCutleryNum, error.artisticCutleryNumText);
    let payment = this.createPayment(controls);
    try {
      payment.invoice = await this.createInvoice(payment);
      this.adminPaymentsProvider.transactionCreatePaymentMultiple(payment, this.itemsToPay, this.itemsLeftToPay, partial).then(res => {
        this.printProvider.startJspmWSAndPrintInvoice(payment.invoice.UrlPdf);
        this.payment.emit(res);
      }).catch(err => {
        this.commonProvider.showErrorMsg(err);
        this.adminOrdersProvider.getAdminOrder(this.adminOrder).take(1).subscribe(res => {
          this.itemsToPay = [];
          this.adminOrder = res;
          if (this.adminOrderTable) this.adminOrderTable = res;
          this.loadingProvider.dismiss();
        })
      })
    } catch (err) {
      console.log(err);
      this.loadingProvider.dismiss();
      this.commonProvider.showErrorMsg("Error al procesar la factura: " + err.msg ? err.msg : "");
    }
  }

  async orderPayment(controls) {
    try {
      let payment = this.createPayment(controls);
      payment.invoice = await this.createInvoice(payment);
      this.adminPaymentsProvider.transactionCreatePayment(payment).then(res => {
        this.printProvider.startJspmWSAndPrintInvoice(payment.invoice.UrlPdf);
        this.payment.emit(res);
        this.loadingProvider.dismiss();
      })
    } catch (err) {
      console.log(err);
      this.loadingProvider.dismiss();
      this.commonProvider.showErrorMsg("Error al procesar la factura: " + err.msg ? err.msg : "");
    }
  }

  createPayment(controls) {
    let payment: AdminPayment = {
      adminOrder: this.adminOrder,
      subTotal: this.subTotal,
      total: this.total,
      paymentDate: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
      adminUser: this.user,
    };
    if (this.adminOrderTable) {
      payment.totalCutlery = this.cutleryTotal;
      payment.totalArtisticCutlery = this.artistiCutleryTotal;
      payment.cutlery = this.cutleryNum;
      payment.artisticCutlery = this.artisticCutleryNum;
      payment.totalDiscounts = this.discountTotal;
      payment.discounts = this.discounts;
      payment.items = this.itemsToPay;
    } else {
      if (this.adminOrder.discounts) {
        payment.discounts = this.adminOrder.discounts;
        payment.totalDiscounts = this.discountTotal;
      }
      if(this.adminOrder.type == Enums.AdminOrderType.DELIVERY) payment.deliveryFee = this.deliveryFee;
      payment.items = this.adminOrder.items;
    }
    payment.status = Enums.AdminPaymentStatus.INVOICE_ISSUED;
    if (this.adminCustomer) payment.adminCustomer = this.adminCustomer;
    return payment;
  }

  async createInvoice(payment: AdminPayment) {
    let date = this.generalProvider.getCalculatedTime();
    let invoice: InvoiceDto = this.invoiceProvider.createInvoice(date);
    let result;
    invoice.Emisor.storeId = this.store.id;
    invoice.Totals.TotalAmount = payment.total;
    for (let item of payment.items) {
      invoice.Items.push({
        Quantity: item.quantity,
        ItemName: item.name,
        UnitPrice: item.subTotal,
      })
    }
    // if (this.discounts) {
    //   for (let discount of this.discounts) {
    //     invoice.Items.push({
    //       Quantity: 1,
    //       ItemName: discount.name,
    //       UnitPrice: (discount.total) * -1,
    //     })
    //   }
    // }
    if (this.cutleryNum) {
      invoice.Items.push({
        Quantity: this.cutleryNum,
        ItemName: "Costo de cubiertos",
        UnitPrice: Number(this.store.culteryPrice),
      })
    }
    if (this.artisticCutleryNum) {
      invoice.Items.push({
        Quantity: this.artisticCutleryNum,
        ItemName: "Cubierto artístico",
        UnitPrice: Number(this.store.artisticCutlery),
      })
    }
    if (payment.adminCustomer && payment.adminCustomer.rut) {
      invoice.Reciever = new RecieverDto();
      invoice.Reciever.BusinessName = payment.adminCustomer.name;
      invoice.Reciever.Address = payment.adminCustomer.address;
      invoice.Reciever.City = "Montevideo";
      invoice.Reciever.Department = "Montevideo";
      invoice.Reciever.DocumentType = DocType.Ruc;
      invoice.Reciever.DocumentNumber = payment.adminCustomer.rut;
      result = await this.invoiceProvider.issueInvoice(invoice).catch(err => {
        throw err;
      })
    } else {
      payment.isTicket = true;
      result = await this.invoiceProvider.issueETicket(invoice).catch(err => {
        throw err;
      })
    }
    return result;
  }


  substractArtisticQuantity() {
    if (isNaN(this.artisticCutleryNum) || this.artisticCutleryNum < 0) this.artisticCutleryNum = 0;
    this.artisticCutleryNum = Number(this.artisticCutleryNum);
    if (this.artisticCutleryNum > 0) this.artisticCutleryNum--;
    this.calculateTotals();
  }

  addArtisticQuantity() {
    if (isNaN(this.artisticCutleryNum) || this.artisticCutleryNum < 0) this.artisticCutleryNum = 0;
    this.artisticCutleryNum = Number(this.artisticCutleryNum);
    this.artisticCutleryNum++;
    this.calculateTotals();
  }

  substractCutleryQuantity() {
    if (isNaN(this.cutleryNum) || this.cutleryNum < 0) this.cutleryNum = 0;
    this.cutleryNum = Number(this.cutleryNum);
    if (this.cutleryNum > 0) this.cutleryNum--;
    this.calculateTotals();
  }

  addCutleryQuantity() {
    if (isNaN(this.cutleryNum) || this.cutleryNum < 0) this.cutleryNum = 0;
    this.cutleryNum = Number(this.cutleryNum);
    this.cutleryNum++;
    this.calculateTotals();
  }

  cutleryIonChange() {
    if (isNaN(this.cutleryNum) || this.cutleryNum < 0) this.cutleryNum = this.prevCutleryNum;
    else if (this.cutleryNum && this.cutleryNum != "") this.prevCutleryNum = this.cutleryNum;
    this.calculateTotals();
  }

  artisticIonChange() {
    if (isNaN(this.artisticCutleryNum) || this.artisticCutleryNum < 0) this.artisticCutleryNum = this.prevArtisticCutleryNum;
    else if (this.artisticCutleryNum && this.artisticCutleryNum != "") this.prevArtisticCutleryNum = this.artisticCutleryNum;
    this.calculateTotals();
  }

  deliveryFeeIonChange() {
    if (isNaN(this.deliveryFee) || this.deliveryFee < 0) this.deliveryFee = this.prevDeliveryFee;
    else if (this.deliveryFee && this.deliveryFee != "") this.prevDeliveryFee = this.deliveryFee;
    this.calculateTotals();
  }


}
