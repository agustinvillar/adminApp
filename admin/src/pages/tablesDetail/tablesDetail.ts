import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Validators, ValidatorFn, AbstractControl } from '@angular/forms';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, NavParams, ActionSheetController, Events, LoadingController } from 'ionic-angular';
import { Table } from "../../models/table";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from '../../providers/table/table';
import { ItemProvider } from '../../providers/item/item';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { BookingProvider } from '../../providers/booking/booking';
import moment from 'moment';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { LogProvider } from '../../providers/log/log';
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
  tablesDetailForm: FormGroup;
  tables: Array<Table>;
  isBusyForValidation: boolean;
  tablesCollectionFamily: Array<TableOpeningFamily>;
  store: Store;
  prevResto: Store;
  pinMenu: boolean;

  constructor(public nav: NavController, public navParams: NavParams, public actionSheetCtrl: ActionSheetController,
    public itemProvider: ItemProvider, public tableProvider: TableProvider,
    public storeProvider: StoreProvider,
    public formBuilder: FormBuilder, public bookingProvider: BookingProvider, public commonCodeProvider: CommonCodeProvider, public tableMovementsProvider: TableMovementsProvider,
    public events: Events, public loadingCtrl: LoadingController, public userProvider: UserProvider, public logProvider: LogProvider) {
    this.pinMenu = this.userProvider.getPinUnPin();
    this.events.subscribe("pinUnPin", value => {
      this.pinMenu = value;
    });
    // set current editing table
    if (navParams.get('table')) {
      this.isEditing = true;
      this.table = navParams.get('table');
      this.tables = null;
    } else {
      this.tables = navParams.get('tables');
      this.table = this.defaultTable;
      this.table.numberId = this.tables.length + 1;
      this.table.storeId = this.storeProvider.getCurrent().id;
    }
    this.store = this.storeProvider.getCurrent();
    this.prevResto = Object.assign({}, this.store);
    let numericPattern = /^[0-9]+$/;
    this.tablesDetailForm = formBuilder.group({
      tableNumber: new FormControl(this.table.numberId, Validators.compose([Validators.pattern(numericPattern), Validators.required, this.checkTablesExists()])),
      tableCapacity: new FormControl(this.table.capacity, Validators.compose([Validators.pattern(numericPattern), Validators.required, this.checkTableCapacity()])),
    });
    this.isBusyForValidation = this.table.isBusy;
    this.tablesCollectionFamily = tableMovementsProvider.getFamilyInitiated();
    events.subscribe('LoadedAllTableMovements', (movements) => {
      this.tablesCollectionFamily = movements;
      events.unsubscribe('LoadedAllTableMovements');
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
    else if (this.tablesDetailForm.controls.tableCapacity.hasError('invalidCapacity'))
      throw 'Capacidad no puede ser menor a 1';
  }
  tableHasActivity(tableNumber) {
    if (this.tablesCollectionFamily)
      return this.tablesCollectionFamily.filter(t => t.tableNumberId == tableNumber && t.storeId == this.table.storeId && !t.closed).length == 1;
    return false;
  }

  checkTablesExists(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
      return !this.tables || !this.tables.some(t => t.numberId == parseInt(control.value)) ? null : { 'tableExists': 'Table already exists' };
    };
  }
  checkTableCapacity(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
      if(control.value < 1){
        return false ? null : {'invalidCapacity' : 'Capacity below 0'};
      }
    }
  }


  // handle form submit
  submit() {
    try {
      this.validateForm();
    } catch (error) {
      Swal({
        type: 'error',
        title: 'Error',
        html: error +
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
        showCancelButton: false,
        showConfirmButton: false,
      });
      let btn3 = document.getElementById("btnGiveOptionsAccept");
      btn3.addEventListener("click", (e: Event) => {
        Swal.close();
      });
    }
    if (this.tablesDetailForm.valid) {
      if (this.isEditing) {
        if (!this.table.isBusy) {
          //va a chequear la disponibilidad
          this.storeProvider.updateTable(this.table);
        }
        else{
          Swal({
            title:'Error',
            type: 'error',
            html: 'No puede modificar una mesa que este ocupada'
          })
        }
      } else {
        let loading = this.loadingCtrl.create({
          content: 'Actualizando restaurante por favor no cierre esta ventana ...',
          duration: 2000,
        });
        this.storeProvider.addTable(this.table);
        loading.present();
      }
      this.nav.pop();
    }
  }
}
