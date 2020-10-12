import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Validators, ValidatorFn, AbstractControl } from '@angular/forms';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, NavParams, Events, LoadingController } from 'ionic-angular';
import { Table } from "../../models/table";
import { StoreProvider } from "../../providers/store/store";
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { UserProvider } from '../../providers/user/user';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CANT_EDIT_TABLE_WHEN_BUSY } from '../../providers/errors';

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
    numberToShow:1,
    isBusy: false
  };
  checkAvailability = false;
  tablesDetailForm: FormGroup;
  tables: Array<Table>;
  tableOriginal:Table;
  isBusyForValidation: boolean;
  tablesCollectionFamily: Array<TableOpeningFamily>;
  store: Store;
  prevResto: Store;

  constructor(
    public nav: NavController, public navParams: NavParams, public storeProvider: StoreProvider,
    public formBuilder: FormBuilder, public tableMovementsProvider: TableMovementsProvider,
    public events: Events, public loadingCtrl: LoadingController, public userProvider: UserProvider,
    public commonCodeProvider: CommonCodeProvider
  ) {
    // set current editing table
    this.table = navParams.get('table');
    if (this.table) {
      this.isEditing = true;
      this.tableOriginal = this.commonCodeProvider.cloneObject(this.table);
      this.tables = null;
    } else {
      this.tables = navParams.get('tables');
      this.table = this.defaultTable;
      this.table.numberId = this.tables.length + 1;
      this.table.storeId = this.storeProvider.getCurrent().id;
    }
    this.storeProvider.getStoreSubject().subscribe(res=>{
      this.tables =  this.storeProvider.getCurrent().tables;
    });
    this.store = this.storeProvider.getCurrent();
    this.prevResto = Object.assign({}, this.store);
    let numericPattern = /^[0-9]+$/;
    this.tablesDetailForm = formBuilder.group({
      tableNumber: new FormControl(this.table.numberToShow?this.table.numberToShow:this.table.numberId, Validators.compose([Validators.pattern(numericPattern), Validators.required, this.checkTablesExists()])),
    });
    this.isBusyForValidation = this.table.isBusy;
    this.tablesCollectionFamily = tableMovementsProvider.getFamilyInitiated();
    events.subscribe('LoadedAllTableMovements', (movements) => {
      this.tablesCollectionFamily = movements;
      events.unsubscribe('LoadedAllTableMovements');
    });

    this.events.subscribe('submitTables', () => { this.submit(); });
  }

  ionViewWillLeave() {
    this.events.unsubscribe('submitTables');
  }

  validateForm() {
    if (this.tablesDetailForm.valid) {
      this.table.numberToShow = parseInt(this.tablesDetailForm.controls.tableNumber.value);
    }
    else if (this.tablesDetailForm.controls.tableNumber.hasError('tableExists'))
      throw 'Número de mesa ya existe.';
    else if (this.tablesDetailForm.controls.tableNumber.hasError('pattern'))
      throw 'Número de mesa incorrecto.';
    else if (this.tablesDetailForm.controls.tableNumber.hasError('required'))
      throw 'Número de mesa es requerida.';
  }

  checkTablesExists(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
      return !this.tables || !this.tables.some(t => (t.numberToShow?t.numberToShow:t.numberId) == parseInt(control.value)) ? null : { 'tableExists': 'Table already exists' };
    };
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
        let loading = this.loadingCtrl.create({
          content: 'Actualizando restaurante, por favor no cierre esta ventana ...',
          duration: 2000,
        });
        if (!this.isEditing) {
          this.storeProvider.addTable(this.table);
        } else {
          if(!this.table.isBusy){
            this.storeProvider.updateTable(this.table);
          }else{
            this.table.numberToShow = this.tableOriginal.numberToShow;
            Swal({
              type: 'error',
              title: 'Error',
              html: CANT_EDIT_TABLE_WHEN_BUSY +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
              showCancelButton: false,
              showConfirmButton: false,
            });
            let btn3 = document.getElementById("btnGiveOptionsAccept");
            btn3.addEventListener("click", (e: Event) => {
              Swal.close();
            });
          }
        }
        loading.present();
      this.nav.pop();
    }
  }
}
