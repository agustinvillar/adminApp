import { Pipe, PipeTransform, Injectable } from '@angular/core';
import moment from 'moment';

@Pipe({
  name: 'datePipe',
})
@Injectable()
export class DatePipe implements PipeTransform {

  transform(date: any, format: string): any {
    if (date) {
      return moment(date).format(format);
     }
  }
}
