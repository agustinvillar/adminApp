import { Component, NgModule, ViewChild } from '@angular/core';
import { Base64 } from '@ionic-native/base64';
import { FileUploader, FileLikeObject } from 'ng2-file-upload'; 
import { forEach } from '@firebase/util';
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { PopoverController, ViewController } from 'ionic-angular';
import { Photos } from '../../models/photos';
@Component({
  selector: 'app-multi-file-upload',
  templateUrl: 'multi-file-upload.html'
})
export class MultiFileUploadComponent {
  public uploader: FileUploader = new FileUploader({});
  public hasBaseDropZoneOver: boolean = false;
  public photoArray: any;
  public store: Store;
  public counter: number = 0;
  @ViewChild(MultiFileUploadComponent) fileField: MultiFileUploadComponent;
  constructor(private storeProvider: StoreProvider, public popoverCtrl: PopoverController, public viewCtrl: ViewController) { 
    this.store = storeProvider.getCurrent()

    this.photoArray = [];
    if(!this.store.photos){
      this.store.photos = [];
    }
    for(let photo of this.store.photos){
      this.photoArray.push({
        photoUrl: photo,
        checked: false,
      });
    }
  }
  fileOverBase(ev): void {
    this.hasBaseDropZoneOver = ev;
  }

  updateCheck(photo){
    photo.checked = !photo.checked;
    if(photo.checked){
      this.counter++;
    }
    else{
      this.counter--;
    }
  }
  updateCheckCheck(photo){
    if(photo.checked){
      this.counter++;
    }
    else{
      this.counter--;
    }
  }

  reorderFiles(reorderEvent: CustomEvent): void {
    let element = this.uploader.queue.splice(reorderEvent.detail.from, 1)[0];
    this.uploader.queue.splice(reorderEvent.detail.to, 0, element);
  }

  deletePhoto() {
    for(let i=0; i<this.photoArray.length; i++){
      if(this.photoArray[i].checked){
        this.storeProvider.removePhoto(this.photoArray[i].photoUrl);
        Swal({
          title:'Eliminacion con exito!',
          type: 'success'
        });

      }
    }
    this.photoArray = this.photoArray.filter( photo => { return !photo.checked });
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
            this.photoArray.push({
              photoUrl: ph,
              checked: false,
            })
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
