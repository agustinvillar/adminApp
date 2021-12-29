import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import Swal from 'sweetalert2';
import { paymentMethodsICG } from '../../models/paymentMethodsICG';
import { Store } from '../../models/store';
import { ERROR_ENTER_CODE_MAPPING } from '../../providers/errors';
import { SettingProvider } from '../../providers/setting/setting';

/**
 * Generated class for the ModalPaymentMethodsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@IonicPage()
@Component({
  selector: 'page-modal-payment-methods',
  templateUrl: 'modal-payment-methods.html',
})
export class ModalPaymentMethodsPage {
  /**
   * Declare restaurant
   */
  public restaurant: Store;
  /**
   * Delcare payments ICG
   */
  public paymentsICG: any;
  /**
   * Declare form
   */
  public form: FormGroup;
  /**
   * Declare mapping payment methods
   */
  public mapping: paymentMethodsICG[] = [];
  /**
   * initialize constructor
   * @param viewCtrl 
   * @param navCtrl 
   * @param navParams 
   * @param formBuilder 
   */
  constructor(
      public viewCtrl: ViewController,
      public navCtrl: NavController,
      public navParams: NavParams,
      private formBuilder: FormBuilder,
      public settingsProv: SettingProvider) {
      this.restaurant = this.navParams.get('restaurant');
      this.form = this.formBuilder.group({
          methods: this.formBuilder.array([]),
      });
      this.setPaymentMethods();
  }
  /**
   * Set payment methods and form
   */
  setPaymentMethods() {

    this.settingsProv.getPaymentsICG().then(res => {

        this.paymentsICG = res;
        /**
         * go through items and reset form
         */
        this.paymentsICG.map((item) => {
            this.addItemForm(item.id);
        });
    });
  }
  /**
   * Get the code of the type of payment loaded in the restaurant
   * @param id
   * @returns 
   */
  getCode(id: string) {
      if (this.restaurant.paymentMethodsICG) {
          let item = this.restaurant.paymentMethodsICG.filter(data =>
              data.id == id ? data : false
          )[0];
          if(item){
            return item.code || ''
          }
          return '';
      }
      return ''
  }
  /**
   * Save form changes
   */
  save() {
    this.mapping=[];
      for (let i = 0; i < this.form.value.methods.length; i++) {
          if (!this.form.value.methods[i].code) {
              Swal({
                  type: 'error',
                  title: ERROR_ENTER_CODE_MAPPING + ' ' + this.paymentsICG[i].label,
                  confirmButtonClass: 'swal-ok',
              });
              return false;
            }
          this.mapping.push({
              payMethod: this.paymentsICG[i].paymethod,
              type: this.paymentsICG[i].type,
              id: this.paymentsICG[i].id,
              code: this.form.value.methods[i].code
          });
      }
      this.restaurant.paymentMethodsICG = this.mapping;
    this.viewCtrl.dismiss({
        restaurant: this.restaurant
    });
 
  }
  /**
   * Close the modal
   */
  dismiss() {
      this.viewCtrl.dismiss();
  }
  /**
   * Add new item into array form
   * @param type 
   */
  addItemForm(type: string) {
      const item = this.formBuilder.group({
          code: [this.getCode(type)]
      });
      this.getItemsArray.push(item);
  }
  /**
   * Gets the items from the form's array
   */
  get getItemsArray() {
      return (<FormArray>this.form.get('methods'));
  }
}