import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { tableDiscounts } from '../../app/enums';
import { CommonCodeProvider } from '../../providers/common-code/common-code';


/**
 * Generated class for the AddDiscountsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'addDiscounts',
  templateUrl: 'add-discounts.html',
})
export class AddDiscountsComponent {
  @Input() isOnline: boolean;
  @Input() discounts: Array<
    {
      name: string,
      type: tableDiscounts,
      number: number,
    }>;
  @Output() setDiscounts = new EventEmitter<Array<
    {
      name: string,
      type: tableDiscounts,
      number: number,
    }>>();
  discountName: string;
  discountValue: number;
  discountType: tableDiscounts = tableDiscounts.PERCENT;
  discountTypes = tableDiscounts;
  MAX_DISCOUNT = 100;



  constructor(public navCtrl: NavController, public navParams: NavParams,
    public commonProvider: CommonCodeProvider) {
  }

  ngOnInit() {
    if (this.isOnline) this.MAX_DISCOUNT = 99;
  }

  addDiscount() {
    try {
      this.commonProvider.validateExists(this.discountName, 'nombre del descuento');
      this.commonProvider.validateExists(this.discountType, 'tipo de descuento');
      this.commonProvider.validatePositiveNumber(this.discountValue, 'valor de descuento');
      if (this.discountType == this.discountTypes.PERCENT && this.discountValue && this.discountValue > this.MAX_DISCOUNT) throw 'El porcentaje no debe ser mayor a ' + this.MAX_DISCOUNT;
      if (this.discountValue <= 0) throw 'El descuento debe ser mayor a 0';
      this.discounts.push({
        name: this.discountName,
        type: this.discountType,
        number: Number(this.discountValue),
      });
      this.setDiscounts.emit(this.discounts);
    } catch (err) {
      this.commonProvider.showErrorMsg(err);
    }
  }

  removeDiscount(i) {
    this.discounts.splice(i, 1);
    this.setDiscounts.emit(this.discounts);
  }
}
