import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { PrintEvent } from '../../models/printEvent';
import { Sector } from '../../models/sector';
import { Store } from '../../models/store';
import { PLAIN_TEXT_NOT_AVAILABLE } from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { SettingProvider } from '../../providers/setting/setting';
import { StoreProvider } from '../../providers/store/store';

declare var JSPM: any;

@IonicPage()
@Component({
  selector: 'page-sectorsDetail',
  templateUrl: 'sectorsDetail.html',
})
export class SectorsDetailPage {
  isEditing = false;
  sector: Sector;
  defaultSector: Sector = {
    id: '',
    name: '',
    allowPrinting: true,
    printer: 'default',
    printEvents: [],
    printQR: true,
    copies: 1,
    isHTML: true,
    allowLogo: true
  };
  store: Store;
  formGroup: FormGroup;
  printers: Array<string>;
  printEvents: Array<{ id: string; label: string }>;

  constructor(
    public nav: NavController,
    public navParams: NavParams,
    public formBuilder: FormBuilder,
    public storeProvider: StoreProvider,
    public settingProvider: SettingProvider,
    public loadingProvider: LoadingProvider
  ) {
    this.sector = navParams.get('sector');
    this.settingProvider
      .getPrintEvents()
      .subscribe((printEvents: PrintEvent) => {
        this.printEvents = printEvents.events;
      });
    this.store = this.storeProvider.getCurrent();

    this.sector ? (this.isEditing = true) : (this.sector = this.defaultSector);

    this.formGroup = formBuilder.group({
      name: new FormControl(
        this.sector.name,
        Validators.compose([Validators.required, this.checkNameExists()])
      ),
      copies: new FormControl(
        this.sector.copies,
        Validators.compose([
          Validators.required,
          Validators.min(1),
          Validators.max(5),
        ])
      ),
      allowPrinting: new FormControl(this.sector.allowPrinting),
      printQR: new FormControl(this.sector.printQR),
      printer: new FormControl(this.sector.printer),
      printEvents: new FormControl(this.sector.printEvents),
      isHTML: new FormControl(this.sector.isHTML),
      allowLogo: new FormControl(this.sector.allowLogo)
    });

    this.getPrinters();
  }

  async save() {
    try {
      this.validateForm();
      await this.storeProvider.updateStoreSectors(
        this.store,
        this.sector,
        Enums.Actions.UPDATE
      );
      await Swal({
        title: '¡Cambios Guardados!',
        type: 'success',
        timer: 2000,
        showConfirmButton: false,
      });
      this.nav.pop();
    } catch (error) {
      Swal({ type: 'error', text: error });
    }
  }

  validateForm() : void {
    const controls = this.formGroup.controls;
    if (controls.name.hasError('nameExists'))
      throw 'Ya existe un sector con ese nombre.';
    else if (controls.name.hasError('required'))
      throw 'El nombre de sector es requerido.';
    else if (controls.copies.hasError('required'))
      throw 'La cantidad de copias es requerida.';
    else if (controls.copies.hasError('min') || controls.copies.hasError('max'))
      throw 'La cantidad de copias debe ser entre 1 y 5.';

    if (!controls.isHTML.value)
    {
      throw PLAIN_TEXT_NOT_AVAILABLE;
    }
    const sectors = this.store.sectors;
    if (sectors) {
      let isAssigned : boolean = sectors.some(f => f.allowPrinting && f.id !== this.sector.id && f.printer.toLowerCase() === controls.printer.value.toLowerCase());
      if (isAssigned)
      {
        throw PRINTER_ASSIGNED;
      }
    }

    if (this.formGroup.valid) {
      this.sector.name = controls.name.value;
      this.sector.copies = controls.copies.value;
      this.sector.allowPrinting = controls.allowPrinting.value;
      this.sector.printQR = controls.printQR.value;
      this.sector.printer = controls.printer.value;
      this.sector.printEvents = controls.printEvents.value;
      this.sector.isHTML = controls.isHTML.value;
      this.sector.allowLogo = controls.allowLogo.value;
    }    
  }

  async getPrinters() {
    try {
      if (!this.formGroup.controls.allowPrinting.value)
      {
          return;
      } 
      this.loadingProvider.present('Cargando impresoras...');
      if (JSPM.JSPrintManager && JSPM.JSPrintManager.websocket_status === JSPM.WSStatus.Open) {
          JSPM.JSPrintManager.stop();
      }
      await JSPM.JSPrintManager.start();
      this.printers = await JSPM.JSPrintManager.getPrinters();
      console.log(this.printers);
    } catch (e) {
      this.formGroup.controls.allowPrinting.setValue(false);
      Swal({
        type: 'error',
        text: 'Error: Consulte al soporte técnico de Menoo para configurar su impresora.',
      });
    }
    this.loadingProvider.dismiss();
  }

  checkNameExists(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
      const sectors = this.store.sectors;
      if (sectors) {
        for (let i = 0; i < sectors.length; i++) {
          if (
            sectors[i].name.toUpperCase() === control.value.toUpperCase() &&
            sectors[i].id !== this.sector.id
          ) {
            return { nameExists: true };
          }
        }
      }
      return null;
    };
  }
}
