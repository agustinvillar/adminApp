import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { paymentMethodsICG } from '../../models/paymentMethodsICG';
import { ICGProvider } from '../../providers/icg/icg';
import { SettingProvider } from '../../providers/setting/setting';
import Swal from 'sweetalert2';
import { LoadingProvider } from '../../providers/loading/loading';
import { paymentsICG } from '../../models/paymentsICG';
import { LOADER, REMOVING, SAVING, UPDATING, BUTTON_SAVE, BUTTON_UPDATE, TITLE_ERROR } from '../../providers/message';
import { ERROR_SELECT_PAYMENT_METHOD } from '../../providers/errors';



@IonicPage()
@Component({
  selector: 'page-icg-payment-methods',
  templateUrl: 'icg-payment-methods.html',
})
export class IcgPaymentMethodsPage {
  /**
   * Declare restaurant
   */
  public storeId: string;
  /**
   * Declare restaurant
   */
  public id: string = '';
  /**
   * Delcare payments ICG
   */
  public paymentsICG: paymentsICG;
  /**
   * Declare form
   */
  public form: FormGroup;
  /**
   * Initialize input paymentMethod.
   * @public
   */
  public paymentMethod: string = '';
  /**
   * Initialize input pcode.
   * @public
   */
  public code: string = '';
  /**
   * Declare mapping payment methods
   */
  public mapping: paymentMethodsICG[] = [];
  /**
   * Initialize name button 
   */
  public button = BUTTON_SAVE;
  constructor(
      public navCtrl: NavController,
      public navParams: NavParams,
      private formBuilder: FormBuilder,
      public settingsProv: SettingProvider,
      public icgProvider: ICGProvider,
      public loadingProvider: LoadingProvider
  ) {
      this.storeId = this.navParams.get('storeId');
      this.form = this.formBuilder.group({
          paymentMethod: ['', [Validators.required]],
          code: ['', [Validators.required]]
      });
  }
  async ionViewDidLoad() {
      this.loadingProvider.present(LOADER);
      this.getPaymentsICG();
      this.get();
  }
  /**
   * Bring list of means of payment
   */
  async getPaymentsICG() {
      this.settingsProv.getPaymentsICG().then(res => {
          this.paymentsICG = res;
      });
  }
  /**
   * Get the code of the type of payment loaded in the restaurant
   * @param id
   * @returns 
   */
  async get() {
      this.icgProvider.get(this.storeId).then((data) => {
          this.mapping = data;
          this.loadingProvider.dismiss();
      });
  }
  /**
   * Save form changes
   */
  async save(data: paymentMethodsICG) {
      data.storeId = this.storeId;
      if (!this.id) {
          if (!this.mapping.filter(item =>
                  item.paymentMethod == data.paymentMethod ? true : false)[0]) {
              this.loadingProvider.present(SAVING);
              this.icgProvider.addPayment(data);
          } else {
              this.error();
              return false;
          }
      } else {
          if (!this.mapping.filter(item =>
                  item.paymentMethod == data.paymentMethod && item.id != this.id ? true : false)[0]) {
              this.loadingProvider.present(UPDATING);
              this.icgProvider.updatePayment(this.id, data);
          } else {
              this.error();
              return false;
          }
      }
      this.id = '';
      this.paymentMethod = '';
      this.code = '';
      this.button = BUTTON_SAVE;
      this.get();
  }
  /**
   * Edit 
   * @param id 
   */
  async edit(payment: paymentMethodsICG) {
    if(payment.id){
      this.id = payment.id;
      this.paymentMethod = payment.paymentMethod;
      this.code = payment.code;
      this.button = BUTTON_UPDATE;
    }
  }
  /**
   * remove item
   * @param id 
   */
  async remove(id: string) {
      this.loadingProvider.present(REMOVING);
      this.icgProvider.deletePayment(id);
      this.get();
  }
  /**
   * Show alert error
   */
  error() {
      Swal({
          type: 'error',
          title: TITLE_ERROR,
          text: ERROR_SELECT_PAYMENT_METHOD,
      })
  }
  /**
   * get label payment method
   * @param item 
   * @returns 
   */
  getLabel(item: paymentMethodsICG) {
      return this.paymentsICG[item.paymentMethod].label;
  }
}