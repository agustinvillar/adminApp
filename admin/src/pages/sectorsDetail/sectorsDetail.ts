import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { NavController, NavParams, Loading } from 'ionic-angular';

import { PrintEvent } from '../../models/printEvent';
import { Sector } from '../../models/sector';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { StoreProvider } from "../../providers/store/store";
import { SettingProvider } from '../../providers/setting/setting';
import { LoadingProvider } from '../../providers/loading/loading';
import Swal from 'sweetalert2';
declare var JSPM: any;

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
  store: Store;
  loading:Loading;
  formGroup: FormGroup;
  printers: Array<string>;
  printEvents: Array<{id: string, label: string}>;

  constructor(
    public nav: NavController, public navParams: NavParams, public storeProvider: StoreProvider,
    public formBuilder: FormBuilder, public loadingProvider: LoadingProvider,
    public settingProvider: SettingProvider, public commonCodeProvider: CommonCodeProvider
  ) {
    this.sector = navParams.get('sector');

    this.settingProvider.getPrintEvents().subscribe((printEvents: PrintEvent) => {
      this.printEvents = printEvents.events;
    });

    if (this.sector) {
      this.isEditing = true;
      this.sectorOriginal = this.commonCodeProvider.cloneObject(this.sector);
    } else {
      this.sector = this.defaultSector;
    }
    this.store = this.storeProvider.getCurrent();
    
    this.formGroup = formBuilder.group({
      name: new FormControl(this.sector.name, Validators.compose([Validators.required])),
      allowPrinting: new FormControl(this.sector.allowPrinting),
      printer: new FormControl(this.sector.printer),
      printEvents: new FormControl(this.sector.printEvents)
    });    
    this.getPrinters();
  }

  save() {
    try {
      this.validateForm();
      // this.storeProvider.update(this.store).then(() => {
      //   Swal({
      //     title: '¡Cambios Guardados!',
      //     type: 'success',
      //     timer: 2000,
      //     showCloseButton: false,
      //     showCancelButton: false,
      //     showConfirmButton: false
      //   });
      // });
    } catch (error) {
      return Swal({ type: 'error', text: error });
    }
  }

  validateForm() {
    const controls = this.formGroup.controls;
    if (controls.tableNumber.hasError('tableExists'))
      throw 'Número de mesa ya existe.';
    else if (controls.tableNumber.hasError('required'))
      throw 'Número de mesa es requerida.';
    else if (!controls.name.valid)
      throw 'Nombre no es válido';

    if (this.formGroup.valid) {
      this.sector.name = controls.name.value;
      this.sector.allowPrinting = controls.allowPrinting.value;
      this.sector.printer = controls.printer.value;
      this.sector.printEvents = controls.printEvents.value;
    }
  }

  async getPrinters() {
    try {
      if (!this.formGroup.controls.allowPrinting.value) return;
  
      this.loadingProvider.present('Cargando impresoras...');
      await JSPM.JSPrintManager.start();
      this.printers = await JSPM.JSPrintManager.getPrinters();
    } catch (e) {
      this.formGroup.controls.allowPrinting.setValue(false);
      Swal({
        type: 'error',
        text: 'Error: Consulte al soporte técnico de Menoo para configurar su impresora.'
      });
    }
    this.loadingProvider.dismiss();
  }

}
