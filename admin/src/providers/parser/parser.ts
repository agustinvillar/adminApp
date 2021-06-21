import { Injectable } from '@angular/core';

@Injectable()
export class ParserProvider {

  generateDataCSV(data) {
    let dataArray = new Array;
    for (let d in data) {
      let innerValue = !data[d] ? '' : data[d].toString();
      var result = innerValue.replace(/"/g, '""');
      result = result;
      dataArray.push(result);
    }
    return dataArray.join('|') + '\r\n';
  }

  exportToCSV(dataArray){
    return new Promise<any>((resolve)=>{
      let filteredArrayData = [];
      let filteredObject = null;
      let opciones: string;
      if(!dataArray)
        console.error('array vacio');
      for (let i = 0; i < dataArray.length; i++) {
        const obj = dataArray[i];
        opciones = "";
        if (obj.options.length > 0) {
          for (let n = 0; n < obj.options.length; n++) {
            const option = obj.options[n];
            if (option.options.length > 0 && option.active) {
              for (let y = 0; y < option.options.length; y++) {
                const opt = option.options[y];
                if(opt.active)
                  opciones += y > 0 ? " - " + opt.name : opt.name; 
              }
            }
          }
        }
        filteredObject = {
          Id_Store: obj.storeId,
          Id_Item: obj.id,
          Nombre: obj.name,
          SoftId: obj.softId ? obj.softId : "",
          Opcionales: opciones,
          Precio_TakeAway: obj.priceTA ? obj.priceTA : 0,
          Precio_Mesa: obj.price ? obj.price : 0,
          Estado: obj.isActive ? 'ACTIVO' : 'INACTIVO'
        }
        filteredArrayData.push(filteredObject);
      }
      let csvContent = "data:text/csv;charset=utf-8,";
      if(filteredArrayData.length > 0){
        csvContent += this.generateDataCSV(Object.keys(filteredArrayData[0]));
        for (let i = 0; i < filteredArrayData.length; i++) {
          const item = filteredArrayData[i];
          csvContent += this.generateDataCSV(item);
        }
        resolve(csvContent);
      }
      else{
        throw 'No hay datos';
      }
    })

  }
}
