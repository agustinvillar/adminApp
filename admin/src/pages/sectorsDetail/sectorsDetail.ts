import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { Validators } from '@angular/forms';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, NavParams, Events, LoadingController, Loading } from 'ionic-angular';
import { Table } from "../../models/table";
import { StoreProvider } from "../../providers/store/store";
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Store } from '../../models/store';
import { UserProvider } from '../../providers/user/user';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { GeneralProvider } from '../../providers/API/general/general';
import { Sector } from '../../models/sector';

@Component({
  selector: 'page-sectorsDetail',
  templateUrl: 'sectorsDetail.html',
})
export class SectorsDetailPage {
  isEditing = false;
  sector: Sector;
  sectorOriginal: Sector;
  defaultSector: Sector = {
    id: '',
    name: '',
    allowPrinting: true,
    printer: 'default',
    printEvents: null
  };
  checkAvailability = false;
  tablesDetailForm: FormGroup;
  tableConsecutiveForm: FormGroup;
  tables: Array<Table>;
  isBusyForValidation: boolean;
  tablesCollectionFamily: Array<TableOpeningFamily>;
  store: Store;
  prevResto: Store;
  addMultiple: boolean;
  addConsecutive: boolean;
  addNonConsecutive: boolean;
  numbersToAdd: any = [];
  tableNumberFrom: number;
  tableNumberTo: number;
  loading:Loading;
  qrImg: any;

  constructor(
    public nav: NavController, public navParams: NavParams, public storeProvider: StoreProvider,
    public formBuilder: FormBuilder, public tableMovementsProvider: TableMovementsProvider,
    public events: Events, public loadingCtrl: LoadingController, public userProvider: UserProvider,
    public commonCodeProvider: CommonCodeProvider, public generalProvider: GeneralProvider
  ) {
    this.sector = navParams.get('sector');
    if (this.sector) {
      this.isEditing = true;
      this.sectorOriginal = this.commonCodeProvider.cloneObject(this.sector);
    } else {
      this.sector = this.defaultSector;
    }
    this.store = this.storeProvider.getCurrent();
    
    this.tablesDetailForm = formBuilder.group({
      name: new FormControl(this.sector.name, Validators.compose([Validators.required])),
    });    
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
}
