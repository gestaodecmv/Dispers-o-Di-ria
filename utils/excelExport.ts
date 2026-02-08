
import * as XLSX from 'xlsx';
import { Inventory } from '../types';

export const exportInventoryToExcel = (inventory: Inventory) => {
  const data = inventory.items.map(item => ({
    'Código do Material': item.productCode,
    'Produto': item.productName,
    'Unidade Padrão': item.unit,
    'Caixas': item.boxes,
    'Pacotes': item.packets,
    'Unidades Avulsas': item.units,
    'Total Consolidado': item.totalConsolidated,
    'Data do Inventário': inventory.date, 
    'Responsável': inventory.responsible,
    'Loja': inventory.store
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Excel serial date logic
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  for (let r = range.s.r + 1; r <= range.e.r; ++r) {
    const cellAddress = XLSX.utils.encode_cell({ r, c: 7 }); // Column H is 'Data do Inventário'
    const cell = worksheet[cellAddress];
    if (cell && cell.v) {
      const dateParts = String(cell.v).split('-');
      if (dateParts.length === 3) {
        // Create date in UTC to avoid timezone shifts
        const date = new Date(Date.UTC(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2])));
        
        // Excel serial date: days since 1899-12-30
        const excelEpoch = new Date(Date.UTC(1899, 11, 30));
        const diffInMs = date.getTime() - excelEpoch.getTime();
        const excelSerialDate = diffInMs / (24 * 60 * 60 * 1000);

        cell.t = 'n';
        cell.v = excelSerialDate;
        cell.z = 'dd/mm/yyyy'; // Numeric formatting for Excel
      }
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventário');

  XLSX.writeFile(workbook, `Inventario_${inventory.store}_${inventory.date}.xlsx`);
};
