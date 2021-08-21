import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from '../../providers/store/store';
import { AdminOrder } from '../../models/adminOrder';
import { Store } from '../../models/store';
import { AdminPaymentsProvider } from '../../providers/adminOrders/adminPayments';
import { AdminPayment } from '../../models/adminPayment';
import { LoadingProvider } from '../../providers/loading/loading';
import { Events, ModalController } from 'ionic-angular';
import * as Enums from '../../app/enums';
import { CashRegisterProvider } from '../../providers/cashRegister/cashRegister';
import { UserProvider } from '../../providers/user/user';
import * as Error from '../../providers/errors';


@Component({
  selector: 'adminPaymentForm',
  templateUrl: 'adminPaymentForm.html',
})
export class AdminPaymentFormComponent {
  @Input() adminOrder: AdminOrder;
  @Input() payment: AdminPayment;
  @Output() paymentConfirmed = new EventEmitter<any>();
  isAdminTable: boolean;
  formDisabled: boolean = false;
  store: Store;
  tip: number = 0;
  payMethod: any;
  total: number;
  returnAmount: number;
  payAmount: number = 0;



  constructor(
    public formBuilder: FormBuilder, private storeProvider: StoreProvider,
    private loadingProvider: LoadingProvider, public adminPaymentsProvider: AdminPaymentsProvider,
    private commonProvider: CommonCodeProvider,
    public events: Events, private modalCtrl: ModalController,
    private cashRegisterProvider: CashRegisterProvider,
    private userProvider: UserProvider,
  ) {
    this.store = this.storeProvider.getCurrent();
    if (!this.store.payMethods || this.store.payMethods.length == 0) this.store.payMethods = [{ cash: true, acquirer: null, method: null, cardName: null }];
  }


  calculateReturn() {
    if (this.payAmount && !isNaN(this.payAmount)) {
      this.returnAmount = this.payAmount - this.total;
    }
  }


  ngOnInit() {
    setTimeout(() => {
      if (this.adminOrder) {
        this.isAdminTable = this.adminOrder.type == Enums.AdminOrderType.TABLE;
      }
      this.total = this.payment.total;
    }, 500);
  }

  async pay() {
    try {
      this.loadingProvider.present("creando pago...");
      if (!this.payMethod) throw 'Seleccione un método de pago';
      if (this.tip) {
        this.payment.tip = Number(this.tip);
        this.commonProvider.validateNaturalNumber(this.tip);
      }
      this.payment.payMethod = this.payMethod;
      let data: any = {
        paymentData: this.payment,
        adminOrderData: this.adminOrder,
      }
      if (this.store.moduleCashRegister) {
        let cashRegister = this.cashRegisterProvider.getCurrentCashRegister();
        if (cashRegister && this.store.currentCashRegister) {
          if (cashRegister.isClosing) throw Error.ERROR_CASH_REGISTER_IS_CLOSING;
          data.cashRegisterId = cashRegister.id;
          data.userId = this.userProvider.getCurrentUser().id;
          data.globalRegisterRef = this.store.currentCashRegister.id;
        } else {
          throw Error.ERROR_NO_CASH_REGISTER_PAY
        }
      }
      await this.adminPaymentsProvider.transactionSetPaidStatus(data).catch(err => {
        throw 'No se pudo crear el pago';
      });
      this.loadingProvider.dismiss();
      this.paymentConfirmed.emit();
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
      this.loadingProvider.dismiss();
    }
  }




}
