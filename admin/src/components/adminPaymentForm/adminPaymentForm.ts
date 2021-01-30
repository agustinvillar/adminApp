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
import { AdminPayment } from '../../models/adminPayment';
import { LoadingProvider } from '../../providers/loading/loading';
import { Events } from 'ionic-angular';


@Component({
  selector: 'adminPaymentForm',
  templateUrl: 'adminPaymentForm.html',
})
export class AdminPaymentFormComponent {
  @Input() adminOrder: AdminOrder;
  @Output() payment = new EventEmitter<any>();
  adminForm: FormGroup;
  formDisabled: boolean = false;
  store: Store;
  tip: number = 0;
  payMethod: string;
  user: User;
  discountTotal: number;



  constructor(
    public formBuilder: FormBuilder,
    private storeProvider: StoreProvider, private userProvider: UserProvider,
    private loadingProvider: LoadingProvider, public adminPaymentsProvider: AdminPaymentsProvider,
    private generalProvider: GeneralProvider, private commonProvider: CommonCodeProvider,
    public events: Events
  ) {
    this.store = this.storeProvider.getCurrent();
    if(!this.store.payMethods || this.store.payMethods.length ==0) this.store.payMethods = [{cash:true, acquirer:null, method:null}];
    this.user = this.userProvider.getCurrentUser();
    this.adminForm = formBuilder.group({
      tip: new FormControl(this.tip, Validators.compose([Validators.required, Validators.pattern('^[0-9]+$')])),
      payMethod: new FormControl(this.payMethod, Validators.compose([Validators.required])),
    });
  }

  ngOnInit() {
    setTimeout(() => {
      if (this.adminOrder) this.commonProvider.calculateAdminOrderTotal(this.adminOrder, this.store);
      if (this.adminOrder.discounts) this.discountTotal = this.commonProvider.getDiscountTotal(this.adminOrder, this.adminOrder.subTotal);
    }, 500);
  }

  pay() {
    try {
      let controls = this.adminForm.controls;
      if (this.adminForm.valid) {
        this.loadingProvider.present("creando pago...");
        let payment: AdminPayment = {
          adminOrder: this.adminOrder,
          subTotal: this.adminOrder.subTotal,
          total: this.adminOrder.total,
          paymentDate: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
          adminUser: this.user,
          tip: Number(controls.tip.value),
          payMethod:controls.payMethod.value,
        };
        this.adminPaymentsProvider.transactionCreatePayment(payment).then(res=>{
         this.payment.emit(res);
        })
      } else {
        if (!controls.tip.valid) throw 'Ingrese propina';
        if (!controls.payMethod.valid) throw 'Seleccione un método de pago';
      }
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
    }
  }





}
