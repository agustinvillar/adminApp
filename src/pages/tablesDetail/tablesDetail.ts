import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  Events,
  IonicPage,
  Loading,
  LoadingController,
  NavController,
  NavParams,
} from 'ionic-angular';
import Swal from 'sweetalert2';
import { Store } from '../../models/store';
import { Table } from '../../models/table';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { CANT_EDIT_TABLE_WHEN_BUSY } from '../../providers/errors';
import { StoreProvider } from '../../providers/store/store';
import { TableMovementsProvider } from '../../providers/tableMovements/tableMovements';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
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
    numberToShow: 1,
    isBusy: false,
  };
  checkAvailability = false;
  tablesDetailForm: FormGroup;
  tableConsecutiveForm: FormGroup;
  tables: Array<Table>;
  tableOriginal: Table;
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
  loading: Loading;
  qrImg: any;

  constructor(
    public nav: NavController,
    public navParams: NavParams,
    public storeProvider: StoreProvider,
    public formBuilder: FormBuilder,
    public tableMovementsProvider: TableMovementsProvider,
    public events: Events,
    public loadingCtrl: LoadingController,
    public userProvider: UserProvider,
    public commonCodeProvider: CommonCodeProvider,
    public generalProvider: GeneralProvider
  ) {
    // set current editing table
    this.table = navParams.get('table');
    if (this.table) {
      this.isEditing = true;
      this.tableOriginal = this.commonCodeProvider.cloneObject(this.table);
      this.tables = null;
    } else {
      this.tables = navParams.get('tables');
      this.addMultiple = navParams.get('multiple');
      this.table = this.defaultTable;
      this.table.numberId = this.tables.length + 1;
      this.table.storeId = this.storeProvider.getCurrent().id;
    }
    this.storeProvider.getStoreSubject().subscribe((res) => {
      this.tables = this.storeProvider.getCurrent().tables;
    });
    this.store = this.storeProvider.getCurrent();
    this.prevResto = Object.assign({}, this.store);
    let numericPattern = /^[0-9]+$/;
    this.tablesDetailForm = formBuilder.group({
      tableNumber: new FormControl(
        this.table.numberToShow ? this.table.numberToShow : this.table.numberId,
        Validators.compose([
          Validators.pattern(numericPattern),
          Validators.required,
          this.checkTablesExists(),
        ])
      ),
    });
    this.tableConsecutiveForm = formBuilder.group({
      tableNumberFrom: new FormControl(
        this.tableNumberFrom,
        Validators.compose([
          Validators.pattern(numericPattern),
          Validators.required,
        ])
      ),
      tableNumberTo: new FormControl(
        this.tableNumberTo,
        Validators.compose([
          Validators.pattern(numericPattern),
          Validators.required,
        ])
      ),
    });

    this.isBusyForValidation = this.table.isBusy;
    this.tablesCollectionFamily = tableMovementsProvider.getFamilyInitiated();
    events.subscribe('LoadedAllTableMovements', (movements) => {
      this.tablesCollectionFamily = movements;
      events.unsubscribe('LoadedAllTableMovements');
    });
    this.events.subscribe('submitTables', () => {
      this.submit();
    });
  }

  ionViewWillLeave() {
    this.events.unsubscribe('submitTables');
  }

  async createImageFromBlob(image: Blob) {
    let reader = new FileReader();
    reader.addEventListener(
      'load',
      async () => {
        this.qrImg = await reader.result;
        if (
          this.qrImg &&
          this.table.qrCode &&
          this.table.qrCode.startsWith('h', 0)
        ) {
          this.table.qrCode = this.qrImg;
          this.storeProvider.updateTable(this.table);
        }
      },
      false
    );
    if (image) {
      await reader.readAsDataURL(image);
    }
  }

  async getImageFromService(qrUrl) {
    let data = await this.generalProvider.getImage(qrUrl);
    this.createImageFromBlob(data).then(() => {
      this.loading.dismiss();
    });
  }

  ionViewWillEnter() {
    if (this.table.qrCode && this.table.qrCode.startsWith('h', 0))
      this.showLoading();
  }

  showLoading() {
    this.loading = this.loadingCtrl.create({
      content: 'Cargando mesa...',
    });
    this.loading.present();
    this.getImageFromService(this.table.qrCode);
  }

  validateForm() {
    if (this.tablesDetailForm.valid) {
      this.table.numberToShow = parseInt(
        this.tablesDetailForm.controls.tableNumber.value
      );
    } else if (
      this.tablesDetailForm.controls.tableNumber.hasError('tableExists')
    )
      throw 'Número de mesa ya existe.';
    else if (this.tablesDetailForm.controls.tableNumber.hasError('pattern'))
      throw 'Número de mesa incorrecto.';
    else if (this.tablesDetailForm.controls.tableNumber.hasError('required'))
      throw 'Número de mesa es requerida.';
  }

  validateConsecutiveForm() {
    let numFrom = parseInt(this.tableConsecutiveForm.controls.tableNumberFrom.value);
    let numTo = parseInt(this.tableConsecutiveForm.controls.tableNumberTo.value);
    if (this.tableConsecutiveForm.controls.tableNumberFrom.hasError('pattern'))
      throw 'Número inicial de mesa incorrecto.';
    else if (
      this.tableConsecutiveForm.controls.tableNumberFrom.hasError('required')
    )
      throw 'Número inicial de mesa es requerido.';
    else if (
      this.tableConsecutiveForm.controls.tableNumberTo.hasError('pattern')
    )
      throw 'Número final de mesa incorrecto.';
    else if (
      this.tableConsecutiveForm.controls.tableNumberTo.hasError('required')
    )
      throw 'Número final de mesa es requerido.';
    else if (numFrom >= numTo) {
      throw 'Número inicial de mesa debe ser menor al numero final';
    } else if (numTo - numFrom > 100) {
      throw 'No puede ingresar mas de 100 mesas por vez';
    } else if (!this.checkTablesArray(numFrom, numTo)) {
      throw 'Algun número comprendido en el rango ya existe';
    }
    this.tableNumberFrom = numFrom;
    this.tableNumberTo = numTo;
  }

  validateNonConsecutiveForm() {
    let number;
    let i = 0;
    for (let num of this.numbersToAdd) {
      number = num.num;
      if (!number) throw 'Número de mesa es requerido.';
      else if (isNaN(Number(number)) || number == 'e')
        throw 'Número de mesa ' + number + ' incorrecto.';
      else if (Number(number) <= 0)
        throw 'Número de mesa ' + number + ' debe ser mayor a 0.';
      else if (
        !this.checkTableExistsNonControl(Number(number)) ||
        !this.checkNumbersToAddRepetition(number, i)
      )
        throw 'Mesa número ' + number + ' ya existe.';
      i++;
    }
  }

  checkTableExistsNonControl(table) {
    for (let t of this.tables) {
      if ((t.numberToShow ? t.numberToShow : t.numberId) == table) return false;
    }
    return true;
  }

  checkNumbersToAddRepetition(table, index) {
    let i = 0;
    for (let n of this.numbersToAdd) {
      if (n.num == table && i != index) return false;
      i++;
    }
    return true;
  }

  checkTablesExists(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
      return !this.tables ||
        !this.tables.some(
          (t) =>
            (t.numberToShow ? t.numberToShow : t.numberId) ==
            parseInt(control.value)
        )
        ? null
        : { tableExists: 'Table already exists' };
    };
  }

  checkTablesArray(start, finish) {
    for (let i = start; i <= finish; i++) {
      if (!this.checkTableExistsNonControl(i)) return false;
    }
    return true;
  }
  // handle form submit
  submit() {
    if (this.addMultiple) {
      if (this.addConsecutive) {
        try {
          this.validateConsecutiveForm();
          this.showLoader();
          this.storeProvider
            .addMultipleTable(this.tableNumberFrom, this.tableNumberTo)
            .then((res) => {
              this.loading.dismiss();
              this.showSuccessSwal();
              this.nav.pop();
            });
        } catch (error) {
          this.showErrorSwal(error);
        }
      } else {
        try {
          this.validateNonConsecutiveForm();
          this.showLoader();
          this.storeProvider
            .addMultipleTable(null, null, this.numbersToAdd)
            .then((res) => {
              this.loading.dismiss();
              this.showSuccessSwal();
              this.nav.pop();
            });
        } catch (error) {
          this.showErrorSwal(error);
        }
      }
    } else {
      try {
        this.validateForm();
      } catch (error) {
        this.showErrorSwal(error);
      }
      if (this.tablesDetailForm.valid) {
        this.showLoader();
        if (!this.isEditing) {
          this.storeProvider.addTable(this.table);
        } else {
          if (!this.table.isBusy) {
            this.storeProvider.updateTable(this.table);
          } else {
            this.table.numberToShow = this.tableOriginal.numberToShow;
            Swal({
              type: 'error',
              title: 'Error',
              html:
                CANT_EDIT_TABLE_WHEN_BUSY +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
                'Aceptar' +
                '</button>',
              showCancelButton: false,
              showConfirmButton: false,
            });
            let btn3 = document.getElementById('btnGiveOptionsAccept');
            btn3.addEventListener('click', (e: Event) => {
              Swal.close();
            });
          }
        }

        this.nav.pop();
      }
    }
  }

  showLoader() {
    this.loading = this.loadingCtrl.create({
      content: 'Actualizando restaurante, por favor no cierre esta ventana ...',
      duration: 2000,
    });
    this.loading.present();
  }

  addNumber() {
    this.numbersToAdd.push({
      num: null,
    });
  }
  addConsecutiveToggle(val) {
    this.addConsecutive = val;
    this.addNonConsecutive = !val;
  }
  addNonConsecutiveToggle(val) {
    this.addConsecutive = !val;
    this.addNonConsecutive = val;
  }

  showErrorSwal(error) {
    Swal({
      type: 'error',
      title: 'Error',
      html:
        error +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        'Aceptar' +
        '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById('btnGiveOptionsAccept');
    btn3.addEventListener('click', (e: Event) => {
      Swal.close();
    });
  }

  showSuccessSwal() {
    Swal({
      title: 'Mesas creadas exitosamente!',
      type: 'success',
      showCancelButton: false,
      showConfirmButton: true,
    });
  }

  removeNum(i) {
    this.numbersToAdd.splice(i, 1);
  }
}
