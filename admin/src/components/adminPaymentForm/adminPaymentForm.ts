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
import { DocType, InvoiceDto } from '../../providers/API/model/InvoiceDto';
import { InvoiceProvider } from '../../providers/API/invoice/invoice';


@Component({
  selector: 'adminPaymentForm',
  templateUrl: 'adminPaymentForm.html',
})
export class AdminPaymentFormComponent {
  @Input() adminOrder: AdminOrder;
  @Input() adminCustomer: AdminCustomer;
  @Input() discounts: Array<AdminDiscounts> = [];
  @Output() payment = new EventEmitter<any>();
  itemsToPay: Array<CartItem> = [];
  itemsLeftToPay: Array<CartItem> = [];
  adminForm: FormGroup;
  formDisabled: boolean = false;
  store: Store;
  tip: number = 0;
  payMethod: string;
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



  constructor(
    public formBuilder: FormBuilder,
    private storeProvider: StoreProvider, private userProvider: UserProvider,
    private loadingProvider: LoadingProvider, public adminPaymentsProvider: AdminPaymentsProvider,
    private generalProvider: GeneralProvider, private commonProvider: CommonCodeProvider,
    public events: Events, private modalCtrl: ModalController,
    private adminOrdersProvider: AdminOrdersProvider, private invoiceProvider: InvoiceProvider
  ) {
    this.store = this.storeProvider.getCurrent();
    if (!this.store.payMethods || this.store.payMethods.length == 0) this.store.payMethods = [{ cash: true, acquirer: null, method: null, cardName: null }];
    this.user = this.userProvider.getCurrentUser();
    this.adminForm = formBuilder.group({
      tip: new FormControl(this.tip, Validators.compose([Validators.required, Validators.pattern('^[0-9]+$')])),
      payMethod: new FormControl(this.payMethod, Validators.compose([Validators.required])),
      parcialPayment: new FormControl(false),
    });
  }

  selectItemsToPay() {
    let modal = this.modalCtrl.create(ModalSelectItemsToPayPage, { itemList: this.itemsLeftToPay, itemsToPay: this.itemsToPay }, { enableBackdropDismiss: true });
    modal.onDidDismiss(res => {
      if (res) {
        if (res.itemsToPay) this.itemsToPay = res.itemsToPay;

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
        }
        this.itemsLeftToPay = this.commonProvider.cloneArray(this.adminOrder.items);
        this.changePartialPayment();
        this.calculateTotals();
      }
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
      this.commonProvider.calculateAdminOrderTotal(this.adminOrder);
      this.total = this.adminOrder.total;
      this.subTotal = this.adminOrder.subTotal;
      if (this.adminOrder.discounts) this.discountTotal = this.commonProvider.getDiscountTotal(this.adminOrder.discounts, this.adminOrder.subTotal);
    }
  }

  changePartialPayment() {
    if (this.adminForm.controls.parcialPayment.value) this.itemsToPay = [];
    else this.itemsToPay = this.adminOrder.items;
    this.itemsLeftToPay = this.commonProvider.cloneArray(this.adminOrder.items);
    this.calculateTotals();
  }

  pay() {
    try {
      let controls = this.adminForm.controls;
      if (this.adminForm.valid) {
        let payment;
        this.loadingProvider.present("creando pago...");
        if (this.adminOrderTable) {
          this.tablePayment(controls);
        } else {
          this.orderPayment(controls);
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

  tablePayment(controls) {
    let partial = controls.parcialPayment.value;
    if (partial) {
      if (!this.itemsToPay || this.itemsToPay.length == 0) throw 'Seleccione items a pagar'
    } else {
      this.itemsToPay = this.commonProvider.cloneArray(this.adminOrder.items);
      this.adminOrder.items = [];
    }
    this.commonProvider.validateCutlery(this.store.mandatoryCutlery, this.cutleryNum, error.cutleryNumText);
    this.commonProvider.validateCutlery(this.store.mandatoryArtisticCutlery, this.artisticCutleryNum, error.artisticCutleryNumText);
    let payment = this.createPayment(controls);
    this.createInvoice(payment);
    payment.adminOrder.items = this.itemsLeftToPay;
    this.adminPaymentsProvider.transactionCreatePaymentMultiple(payment, this.itemsToPay, partial).then(res => {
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
  }

  orderPayment(controls) {
    let payment = this.createPayment(controls);
    this.adminPaymentsProvider.transactionCreatePayment(payment).then(res => {
      this.payment.emit(res);
    })
  }

  createPayment(controls) {
    let payment: AdminPayment = {
      adminOrder: this.adminOrder,
      subTotal: this.subTotal,
      total: this.total,
      paymentDate: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
      adminUser: this.user,
      tip: Number(controls.tip.value),
      payMethod: controls.payMethod.value,
    };
    if (this.adminOrderTable) {
      payment.totalCutlery = this.cutleryTotal;
      payment.totalArtisticCutlery = this.artistiCutleryTotal;
      payment.cutlery = this.cutleryNum;
      payment.artisticCutlery = this.artisticCutleryNum;
      payment.totalDiscounts = this.discountTotal;
      payment.discounts = this.discounts;
      payment.items = this.itemsToPay;
      payment.status = Enums.AdminPaymentStatus.INVOICE_ISSUED;
      if (this.adminCustomer) payment.adminCustomer = this.adminCustomer;
    } else {
      payment.discounts = this.adminOrder.discounts;
      payment.totalDiscounts = this.discountTotal;
    }
    return payment;
  }

  createInvoice(payment: AdminPayment) {
    let invoice: InvoiceDto = this.invoiceProvider.createInvoice()
    if (payment.adminCustomer && payment.adminCustomer.rut) {
      invoice.Reciever.BusinessName = payment.adminCustomer.name;
      invoice.Reciever.Address = payment.adminCustomer.address;
      invoice.Reciever.City = "Montevideo";
      invoice.Reciever.Department = "Montevideo";
      invoice.Reciever.DocumentType = DocType.Ruc;
      invoice.Reciever.DocumentNumber = payment.adminCustomer.rut;
    } else {
      invoice.Reciever = null;
    }
    invoice.Emisor.storeId = this.store.id;
    invoice.Totals.TotalAmount = payment.total;
    for (let item of payment.items) {
      invoice.Detail.push({
        Quantity: item.quantity,
        ItemName: item.name,
        UnitPrice: item.subTotal,
      })
    }
    if (this.discounts) {
      for (let discount of this.discounts) {
        invoice.Detail.push({
          Quantity: 1,
          ItemName: discount.name,
          UnitPrice: (discount.total) * -1,
        })
      }
    }
    if (this.cutleryNum) {
      invoice.Detail.push({
        Quantity: this.cutleryNum,
        ItemName: "Costo de cubiertos",
        UnitPrice: this.store.culteryPrice,
      })
    }
    if (this.artisticCutleryNum) {
      invoice.Detail.push({
        Quantity: this.artisticCutleryNum,
        ItemName: "Cubierto artístico",
        UnitPrice: this.store.artisticCutlery,
      })
    }
    console.log(JSON.stringify(invoice));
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



}
