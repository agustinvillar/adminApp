import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import * as papa from 'papaparse';

@Injectable()

export class ExportProvider {

  /**
   * Excel Report
   * @param data 
   * @param filename 
   */
  async excel(data, filename) {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, filename);
    XLSX.writeFile(wb, filename + '.xlsx');

  }

  async csv(data, filename) {
    let csv = papa.unparse(data);
    var blob = new Blob([csv]);
    var a = window.document.createElement("a");
    a.href = window.URL.createObjectURL(blob);
    a.download = `${filename}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

}