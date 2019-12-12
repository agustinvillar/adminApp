import { Component, NgModule, ViewChild } from '@angular/core';
import { Base64 } from '@ionic-native/base64';
import { FileUploader, FileLikeObject } from 'ng2-file-upload'; 
import { forEach } from '@firebase/util';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { PopoverController } from 'ionic-angular';
import { PhotopopoverPage } from '../../pages/photopopover/photopopover';
@Component({
  selector: 'app-components-multi-file-upload',
  templateUrl: 'components-multi-file-upload.html'
})
export class ComponentsMultiFileUploadComponent {
  public uploader: FileUploader = new FileUploader({});
  public hasBaseDropZoneOver: boolean = false;
  public store: Store;
  @ViewChild(ComponentsMultiFileUploadComponent) fileField: ComponentsMultiFileUploadComponent;
  constructor(private storeProvider: StoreProvider, public popoverCtrl: PopoverController) { 
    this.store = storeProvider.getCurrent()
  }
  fileOverBase(ev): void {
    this.hasBaseDropZoneOver = ev;
  }

  reorderFiles(reorderEvent: CustomEvent): void {
    let element = this.uploader.queue.splice(reorderEvent.detail.from, 1)[0];
    this.uploader.queue.splice(reorderEvent.detail.to, 0, element);
  }
  presentPopover(myEvent, photo) {
    let popover = this.popoverCtrl.create(PhotopopoverPage, { photo: photo });
    popover.present({
      ev: myEvent,
    })
  }
  upload(){
    if(this.store.photos == undefined){
      this.store.photos = [];
    }
      for(let i=0; i< this.uploader.queue.length; i++){
        const toBase64 = file => new Promise((resolve, reject) =>{
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
          reader.onerror = error => reject(error);
        });
        if(this.uploader.queue[i].file.type == "image/jpeg" || this.uploader.queue[i].file.type == "image/png"){
          toBase64(this.uploader.queue[i].file.rawFile).then(res =>{
            let ph: any = res;
            this.store.photos.push(ph)
            this.storeProvider.updatePhotos(this.store)
          })
          Swal({
            title:'Subida con exito!',
            type: 'success'
          });
        }
        else{
          Swal({
            title:'Eror al subir imagenes',
            titleText:'Asegurese de que el formato de la imagen es adecuado, solo se pueden subir archivos JPG o PNG',
            type: 'error'
          });
        }
    }
    this.uploader.queue = [];
  }
}
