import { Component, ViewChild } from '@angular/core';
import { FileUploader } from 'ng2-file-upload'; 
import { StoreProvider } from '../../providers/store/store';
import { Store } from '../../models/store';
import Swal from 'sweetalert2';
import { NavController, PopoverController, ViewController } from 'ionic-angular';
import firebase from 'firebase';
import { LogProvider } from '../../providers/log/log';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DragulaService } from 'ng2-dragula';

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

  constructor(
    private storeProvider: StoreProvider, public popoverCtrl: PopoverController,
    public viewCtrl: ViewController, public logProvider:LogProvider, public userProvider:UserProvider, 
    private generalProvider:GeneralProvider, public commonCodeProvider: CommonCodeProvider, private drag : DragulaService
  ) { 
    this.store = storeProvider.getCurrent()
    this.photoArray = [];
    if (!this.store.photos) { this.store.photos = []; }
    for(let photo of this.store.photos){
      this.photoArray.push({
        photoUrl: photo,
        checked: false,
      });
    }

    this.drag.drop().subscribe((val) =>
      {
         this.onDrop(val.target);
      });
  }

  onDrop(val : any) : void
   {

      this.photoArray = [];

      val.childNodes.forEach((item) =>
      {
         if(item.id !== undefined)
         {
            this.photoArray.push({checked: false, photoUrl: item.id});
            
         }
      });
      this.store.photos = [];
      this.photoArray.forEach(photo => {
        this.store.photos.push(photo.photoUrl)
      });
      this.storeProvider.updatePhotos(this.store);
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
    this.uploader.queue.forEach(element => {
      let storageRef = firebase.storage().ref();

      if(element.file.type == "image/jpeg" || element.file.type == "image/png"){
        const filename = this.commonCodeProvider.cleanFileName(element.file.name)
        let path = '/images/' + new Date().getTime() + '-' + filename;
        let iRef = storageRef.child(path);
        iRef.put(element._file).then((snapshot) => {
          this.store.photos.push(snapshot.downloadURL)
          this.photoArray.push({
            photoUrl: snapshot.downloadURL,
            checked: false,
          })
          this.storeProvider.updatePhotos(this.store)
          this.logProvider.addError({
            newStore:this.store,
            storeId:this.store.id,
            userMail:this.userProvider.getCurrentUser().email,
            timeStamp:new Date(),
            page:'multi-file-upload',
            time:this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
          });
        })
        Swal({
          title:'Subida con exito!',
          type: 'success'
        });
      } else {
        Swal({
          title:'Eror al subir imagenes',
          titleText:'Asegurese de que el formato de la imagen es adecuado, solo se pueden subir archivos JPG o PNG',
          type: 'error'
        });
      }
    });
    this.uploader.queue = [];
  }
}
