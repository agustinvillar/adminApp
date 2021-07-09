import { Injectable, Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'upperCaseFirstPipe',
})
@Injectable()
export class UpperCaseFirstPipe implements PipeTransform {
  transform(text: string): string {
    return text && typeof text === 'string'
      ? text[0].toUpperCase() + text.substring(1)
      : '';
  }
}
