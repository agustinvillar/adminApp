import { TableMovementsProvider } from './../../providers/tableMovements/tableMovements';
import { Validators, ValidatorFn, AbstractControl } from '@angular/forms';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, NavParams, AlertController, ActionSheetController, Events } from 'ionic-angular';
import { Table } from "../../models/table";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from '../../providers/table/table';
import { ItemProvider } from '../../providers/item/item';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { BookingProvider } from '../../providers/booking/booking';
import moment from 'moment';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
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
  isBusyForValidation : boolean;
  tablesCollectionFamily : Array<TableOpeningFamily>;
  store:Store;

  constructor(public nav: NavController, public navParams: NavParams, public actionSheetCtrl: ActionSheetController,
    public itemProvider: ItemProvider, public tableProvider: TableProvider,
    public alertCtrl: AlertController, public storeProvider: StoreProvider,
    public formBuilder: FormBuilder,public bookingProvider:BookingProvider,public commonCodeProvider:CommonCodeProvider, public tableMovementsProvider: TableMovementsProvider,
    public events: Events) {
    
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
    let numericPattern = /^[1-9]+$/;
    this.tablesDetailForm = formBuilder.group({
      tableNumber: new FormControl(this.table.numberId, Validators.compose([Validators.pattern(numericPattern), Validators.required, this.checkTablesExists()])),
      tableCapacity: new FormControl(this.table.capacity, Validators.compose([Validators.pattern(numericPattern), Validators.required])),
    });
    this.isBusyForValidation = this.table.isBusy;
    this.tablesCollectionFamily =  tableMovementsProvider.getFamilyInitiated();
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
        if(this.table.isBusy){
          let date = moment();
          let day = date.date();
          let month = date.month()+1;
          this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month,this.table.capacity).take(1).subscribe(cal => {
            this.bookingProvider.getNextDayCalendar(cal[0]);
            this.events.subscribe("FoundNextCale", (nextCale) => {
              let fits = this.bookingProvider.getIfTimeFits(this.store, date.format("HH:mm"), cal[0],nextCale,false);
              if (fits) {
                  this.commonCodeProvider.occuppyTransaction(cal[0],date,this.store,this.table.numberId,null,true,true);
              }else{
                let alert = this.alertCtrl.create({
                  message: "Hay una reserva para esta mesa, no puede ocuparla",
                  buttons: ['OK']
                });
              }
              this.events.unsubscribe("FoundNextCale");
            });
          });
        }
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
