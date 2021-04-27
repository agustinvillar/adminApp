import { Pipe, PipeTransform, Injectable } from '@angular/core';

@Pipe({
  name: 'roundNumberPipe',
})
@Injectable()
export class RoundNumberPipe implements PipeTransform {

  transform(num: string | number, decimals: number): number {
    return num ? Number(Number(num).toFixed(decimals)) : 0;
  }
}
