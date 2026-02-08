
import React from 'react';
import { Inventory } from '../types';
import { FileDown, Trash2, Edit, Calendar, MapPin, User, Clock } from 'lucide-react';
import { exportInventoryToExcel } from '../utils/excelExport';

interface HistoryListProps {
  inventories: Inventory[];
  onDelete: (id: string) => void;
  onEdit: (inventory: Inventory) => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ inventories, onDelete, onEdit }) => {
  const sortedInventories = [...inventories].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime() ||
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <Calendar className="text-orange-500" />
        Histórico de Contagens
      </h2>

      {sortedInventories.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-dashed border-gray-300 text-center text-gray-400">
          Nenhum inventário registrado até o momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedInventories.map(inv => (
            <div key={inv.id} className="bg-white border-l-8 border-orange-500 rounded-xl shadow-md overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 text-red-600 font-bold text-lg">
                      <MapPin size={18} />
                      {inv.store}
                    </div>
                    <div className="text-sm font-medium text-gray-500">{new Date(inv.date).toLocaleDateString('pt-BR')}</div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => exportInventoryToExcel(inv)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded transition"
                      title="Exportar Excel"
                    >
                      <FileDown size={20} />
                    </button>
                    <button 
                      onClick={() => onEdit(inv)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                      title="Reabrir/Editar"
                    >
                      <Edit size={20} />
                    </button>
                    <button 
                      onClick={() => onDelete(inv.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                      title="Excluir"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-gray-400" />
                    <span className="truncate">{inv.responsible}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-gray-400" />
                    <span>{inv.items.length} Itens</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 px-5 py-2 text-[10px] text-gray-400 flex justify-between border-t border-gray-100">
                <span>Criado: {new Date(inv.createdAt).toLocaleString('pt-BR')}</span>
                {inv.updatedAt && (
                  <span className="font-bold text-red-400">Editado: {new Date(inv.updatedAt).toLocaleString('pt-BR')}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryList;
