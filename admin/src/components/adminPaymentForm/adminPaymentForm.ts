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
  @Input() payment: AdminPayment;
  @Output() paymentConfirmed = new EventEmitter<any>();
  isAdminTable:boolean;
  adminForm: FormGroup;
  formDisabled: boolean = false;
  store: Store;
  tip: number = 0;
  payMethod: string;
  total: number;



  constructor(
    public formBuilder: FormBuilder, private storeProvider: StoreProvider,
    private loadingProvider: LoadingProvider, public adminPaymentsProvider: AdminPaymentsProvider,
    private commonProvider: CommonCodeProvider,
    public events: Events, private modalCtrl: ModalController,
  ) {
    this.store = this.storeProvider.getCurrent();
    if (!this.store.payMethods || this.store.payMethods.length == 0) this.store.payMethods = [{ cash: true, acquirer: null, method: null, cardName: null }];
    this.adminForm = formBuilder.group({
      tip: new FormControl(this.tip, Validators.compose([Validators.required, Validators.pattern('^[0-9]+$')])),
      payMethod: new FormControl(this.payMethod, Validators.compose([Validators.required])),
    });
  }


  ngOnInit() {
    setTimeout(() => {
      if(this.adminOrder){
        this.isAdminTable = this.adminOrder.type == Enums.AdminOrderType.TABLE;
      }
    }, 500);
  }

  async pay() {
    try {
      let controls = this.adminForm.controls;
      this.loadingProvider.present("creando pago...");
      if (this.adminForm.valid) {
        this.payment.tip = Number(controls.tip.value);
        this.payment.payMethod = controls.payMethod.value;
        await this.adminPaymentsProvider.transactionSetPaidStatus(this.payment, this.adminOrder).catch(err => {
          throw 'No se pudo crear el pago';
        });
        this.loadingProvider.dismiss();
        this.paymentConfirmed.emit();
      } else {
        if (!controls.tip.valid) throw 'Ingrese propina';
        if (!controls.payMethod.valid) throw 'Seleccione un método de pago';
      }
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      this.loadingProvider.dismiss();
    }
  }



}
