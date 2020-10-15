import { Component, Input } from '@angular/core';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";

@Component({
  selector: 'resizableImage',
  templateUrl: 'resizableImage.html'
})
export class ResizableImageComponent {
  @Input('src') imgUrl: string;
  @Input('size') size: number;
  @Input('class') class: string = '';
  @Input('alt') alt: string = '';
  imageSrc: string = '';

  constructor(public commonCodeProvider: CommonCodeProvider) {}

  async ngOnInit() {
    this.imageSrc = await this.commonCodeProvider.getResizedImg(this.imgUrl, this.size);
  }

  handleImgError(ev) {
    let source = ev.srcElement;
    source.src = DEFAULT_ITEM_THUMB;
  }
}
