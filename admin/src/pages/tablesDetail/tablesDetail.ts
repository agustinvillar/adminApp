import { Validators, ValidatorFn, AbstractControl } from '@angular/forms';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, NavParams, ActionSheetController, AlertController } from 'ionic-angular';
import { ItemDetailPage } from "../item-detail/item-detail";
import * as firebase from 'firebase';
import { ItemProvider } from "../../providers/item/item";
import { TableProvider } from "../../providers/table/table";
import { Table } from "../../models/table";
import { StoreProvider } from "../../providers/store/store";
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";
import { NgxQRCodeModule } from 'ngx-qrcode3';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-tablesDetail',
  templateUrl: 'tablesDetail.html',
})
export class TablesDetailPage {
  table: Table;
  isEditing = false;
  defaultTable: Table = {
    storeId: '',
    numberId: 1,
    capacity: 2,
    isBusy: false
  };
  checkAvailability = false;
  tablesDetailForm : FormGroup;
  tables : Array<Table>;


  constructor(public nav: NavController, public navParams: NavParams, public actionSheetCtrl: ActionSheetController,
              public itemProvider: ItemProvider, public tableProvider: TableProvider,
              public alertCtrl: AlertController, public storeProvider: StoreProvider,
              public formBuilder : FormBuilder) {

    // set current editing table
    if (navParams.get('table')) {
      this.isEditing = true;
      this.table = navParams.get('table');
    } else {
      this.tables = navParams.get('tables');
      this.table = this.defaultTable;
      this.table.numberId = this.tables.length + 1;
      this.table.storeId = this.storeProvider.getCurrent().id;
    }
    let numericPattern = /^[1-9]+$/;
    this.tablesDetailForm = formBuilder.group({
      tableNumber: new FormControl(this.table.numberId, Validators.compose([Validators.pattern(numericPattern), Validators.required, this.checkTablesExists()])),
      tableCapacity: new FormControl(this.table.capacity, Validators.compose([Validators.pattern(numericPattern), Validators.required])),
    });
  }
  validateForm() {
    if (this.tablesDetailForm.valid) {
      this.table.numberId = parseInt(this.tablesDetailForm.controls.tableNumber.value);
      this.table.capacity = parseInt(this.tablesDetailForm.controls.tableCapacity.value);
    } 
    else if (this.tablesDetailForm.controls.tableNumber.hasError('tableExists'))
      throw 'Número de mesa ya existe';
    else if (this.tablesDetailForm.controls.tableNumber.hasError('pattern'))
      throw 'Número de mesa debe ser un número';
    else if (this.tablesDetailForm.controls.tableNumber.hasError('required'))
      throw 'Número de mesa es requerida';
    else if (this.tablesDetailForm.controls.tableCapacity.hasError('pattern'))
      throw 'Capacidad debe ser un número';
    else if (this.tablesDetailForm.controls.tableCapacity.hasError('required'))
      throw 'Capacidad es requerida';
  }

  checkTablesExists(): ValidatorFn {
    console.log(this.tables);
    return (control: AbstractControl): { [key: string]: any } => {
      console.log(control.value);
      return !this.tables.some(t => t.numberId == parseInt(control.value)) ? null : { 'tableExists': 'Table already exists' };
    };
  }
  

  // handle form submit
  submit() {

    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
     
    if (this.isEditing) {
      this.storeProvider.updateTable(this.table);
      this.storeProvider.checkStoreAvailability();

      if (this.checkAvailability){
        //va a chequear la disponibilidad

      }
    } else {
      this.storeProvider.addTable(this.table);
      
    }
    this.nav.pop();
  }

  public verifyRestoAvailability() {
    this.checkAvailability = this.table.isBusy;
  }
}
