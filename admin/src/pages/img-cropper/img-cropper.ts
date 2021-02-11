import { Component, ViewChild } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { AngularCropperjsComponent } from 'angular-cropperjs';
import firebase from 'firebase';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { Observable, Observer } from 'rxjs';
import { storage } from 'firebase/app';
import { FileLikeObject } from 'ng2-file-upload';
import swal from 'sweetalert2';


@Component({
  selector: 'page-img-cropper',
  templateUrl: 'img-cropper.html',
})
export class ImgCropperPage {
  @ViewChild('angularCropper') public angularCropper: AngularCropperjsComponent;
  cropperOptions: any;
  croppedImage = null;
  scaleValX = 1;
  scaleValY = 1;
  myImg = null;
  imgCopy = null;

  constructor(public navCtrl: NavController, public navParams: NavParams, public commonCodeProvider: CommonCodeProvider,
    public viewCtrl: ViewController) {
    this.myImg = this.navParams.get('img');
    this.imgCopy = this.navParams.get('img');
    console.log(this.imgCopy);
  }

  async ngOnInit(){
    this.cropperOptions = {
      dragMode: 'crop',
      aspectRatio: 1,
      autoCrop: false,
      movable: true,
      zoomable: true,
      scalable: true
    };
    this.myImg = await this.getImgUrl();
  }

  getImgUrl(){
    return new Promise((resolve)=>{
      let imgUrl;
      let reader = new FileReader();
      reader.onloadend = ()=>{
        imgUrl = reader.result;
        resolve(imgUrl)
      }
      reader.readAsDataURL(this.myImg.rawFile);
    })

  }
   
  reset() {
    this.angularCropper.cropper.reset();
  }
 
  clear() {
    this.angularCropper.cropper.clear();
  }
 
  rotate() {
    this.angularCropper.cropper.rotate(90);
  }
 
  zoom(zoomIn: boolean) {
    let factor = zoomIn ? 0.1 : -0.1;
    this.angularCropper.cropper.zoom(factor);
  }
 
  scaleX() {
    this.scaleValX = this.scaleValX * -1;
    this.angularCropper.cropper.scaleX(this.scaleValX);
  }
 
  scaleY() {
    this.scaleValY = this.scaleValY * -1;
    this.angularCropper.cropper.scaleY(this.scaleValY);
  }
 
  move(x, y) {
    this.angularCropper.cropper.move(x, y);
  }
 
  async save() {
    let croppedImg = this.angularCropper.cropper.getCroppedCanvas().toDataURL();
    let processedFile = await this.srcToFile(croppedImg, this.imgCopy.name, this.imgCopy.type);
    let finalFile = {
      name: this.imgCopy.name,
      rawFile: processedFile,
      size: processedFile.size,
      type: this.imgCopy.type
    }
    swal({
      title: 'Imagen editada con éxito!',
      type: 'success',
    })
    this.viewCtrl.dismiss(finalFile);
  }

  srcToFile(src, fileName, mimeType){
    return (fetch(src)
        .then(function(res){return res.arrayBuffer();})
        .then(function(buf){return new File([buf], fileName, {type:mimeType});})
    );
  }
}
