import { Component, ViewChild } from '@angular/core';
import firebase from 'firebase';
import { Events, IonicPage, NavController, NavParams } from 'ionic-angular';
import { DragulaService } from 'ng2-dragula';
import { FileUploader } from 'ng2-file-upload';
import swal from 'sweetalert2';
import { fileType } from '../../app/enums';
import { MultiFileUploadComponent } from '../../components/multi-file-upload/multi-file-upload';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { PATH_IMG } from '../../providers/constants';
import { ERROR_IMAGE_FORMAT } from '../../providers/errors';
import { SUCCESS_REMOVAL, SUCCESS_UPLOAD, TITLE_ERROR_IMAGE } from '../../providers/message';
import { StoreProvider } from '../../providers/store/store';

@IonicPage()
@Component({
  selector: 'page-photo-resto-upload',
  templateUrl: 'photo-resto-upload.html',
})
export class PhotoRestoUploadPage {
  public uploader: FileUploader = new FileUploader({});
  public hasBaseDropZoneOver: boolean = false;
  public photoArray: any;
  public store: Store;
  public counter: number = 0;
  modalEdit;
  @ViewChild(MultiFileUploadComponent) fileField: MultiFileUploadComponent;
  constructor(
      public navCtrl: NavController,
      public navParams: NavParams,
      public storeProvider: StoreProvider,
      private drag: DragulaService,
      private commonCodeProvider: CommonCodeProvider,
      public events: Events
  ) {}
  ionViewDidEnter() {
      this.getGalleryStore();
  }
  onDrop(val: any): void {
      this.photoArray = [];
      val.childNodes.forEach((item) => {
          if (item.id !== undefined) {
              this.photoArray.push({
                  checked: false,
                  photoUrl: item.id
              });
          }
      });
      this.storeProvider.updatePhotos(this.store, this.photoArray);
  }
  /**
   * Get images resto
   */
  getGalleryStore() {
      this.store = this.storeProvider.getCurrent();
      console.log(this.store);
      this.photoArray = [];
      if (!this.store.photos) {
          this.store.photos = [];
      }
      for (let photo of this.store.photos) {
          this.photoArray.push({
              photoUrl: photo,
              checked: false,
          });
      }
      this.drag.drop().subscribe((val) => {
          this.onDrop(val.target);
      });
  }
  updateCheck(photo) {
      photo.checked = !photo.checked;
      if (photo.checked) {
          this.counter++;
      } else {
          this.counter--;
      }
  }
  updateCheckCheck(photo) {
      if (photo.checked) {
          this.counter++;
      } else {
          this.counter--;
      }
  }
  /**
   * Remove images
   */
  async deletePhoto() {
      this.photoArray = this.photoArray.filter((item) =>
          !item.checked ? item : false
      );
      await this.storeProvider.updatePhotos(this.store, this.photoArray);

      swal({
        title: SUCCESS_REMOVAL,
        type: 'success',
      });
  }
  /**
   * Uploads images 
   * @returns 
   */
  async upload() {
      let files = this.fileField.getFiles();
      for (let i = 0; i < files.length; i++) {
          const file = files[i];
          if (file.type == fileType.JPG || file.type == fileType.PNG) {
              const fileName = this.commonCodeProvider.cleanFileName(file.name);
              let imgId = new Date().getTime();
              let path = PATH_IMG + imgId + fileName;
              let storageRef = firebase.storage().ref(path);
              storageRef.put(file.rawFile).then((snapshot) => {
                  this.photoArray.push({
                    checked: false,
                    photoUrl: snapshot.downloadURL
                  });
                  this.storeProvider.updatePhotos(this.store, this.photoArray);
              });
          } else {
              swal({
                  title: TITLE_ERROR_IMAGE,
                  titleText: ERROR_IMAGE_FORMAT,
                  type: 'error',
              });
              return false;
          }
      }
      swal({
          title: SUCCESS_UPLOAD,
          type: 'success',
      });
      this.events.publish('images-uploaded');
  }
}