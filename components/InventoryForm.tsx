
import React, { useState, useEffect } from 'react';
import { Product, Inventory, InventoryItem, Store } from '../types';
import { STORES } from '../constants';
import { Save, AlertCircle, CheckCircle2, X, ClipboardList, Tag, Layers, Info } from 'lucide-react';
import { calculateTotal } from '../utils/calculations';

interface InventoryFormProps {
  products: Product[];
  onSave: (inventory: Inventory) => void;
  inventories: Inventory[];
  editingInventory?: Inventory | null;
  onCancelEdit?: () => void;
}

const InventoryForm: React.FC<InventoryFormProps> = ({ 
  products, 
  onSave, 
  inventories, 
  editingInventory,
  onCancelEdit
}) => {
  const [responsible, setResponsible] = useState(editingInventory?.responsible || '');
  const [date, setDate] = useState(editingInventory?.date || new Date().toISOString().split('T')[0]);
  const [store, setStore] = useState<Store>(editingInventory?.store || Store.ATIBAIA_44);
  const [counts, setCounts] = useState<Record<string, { boxes: number, packets: number, units: number }>>({});
  const [showConfirm, setShowConfirm] = useState(false);

  // Ordenação prioritária: 1. Categoria (A-Z), 2. Nome do Produto (A-Z)
  const activeProducts = [...products]
    .filter(p => p.active)
    .sort((a, b) => {
      const catA = a.category || 'SEM CATEGORIA';
      const catB = b.category || 'SEM CATEGORIA';
      const catCompare = catA.localeCompare(catB, 'pt-BR');
      if (catCompare !== 0) return catCompare;
      return a.name.localeCompare(b.name, 'pt-BR');
    });

  useEffect(() => {
    if (editingInventory) {
      setResponsible(editingInventory.responsible);
      setDate(editingInventory.date);
      setStore(editingInventory.store);
      const newCounts: Record<string, any> = {};
      editingInventory.items.forEach(item => {
        newCounts[item.productCode] = {
          boxes: item.boxes,
          packets: item.packets,
          units: item.units
        };
      });
      setCounts(newCounts);
    } else {
      setResponsible('');
      setDate(new Date().toISOString().split('T')[0]);
      setStore(Store.ATIBAIA_44);
      setCounts({});
    }
  }, [editingInventory]);

  const handleInputChange = (productCode: string, field: 'boxes' | 'packets' | 'units', value: string) => {
    // Se o valor for vazio, deixamos como undefined para mostrar o placeholder, 
    // mas a lógica de cálculo tratará como 0.
    const numValue = value === '' ? 0 : Math.max(0, parseFloat(value) || 0);
    setCounts(prev => ({
      ...prev,
      [productCode]: {
        ...prev[productCode] || { boxes: 0, packets: 0, units: 0 },
        [field]: numValue
      }
    }));
  };

  const validateAndTriggerConfirm = () => {
    if (!responsible.trim()) {
      alert("⚠️ O campo Nome do Responsável é obrigatório!");
      return;
    }

    if (!store) {
      alert("⚠️ O campo Loja é obrigatório!");
      return;
    }

    const isDuplicate = inventories.some(inv => 
      inv.date === date && 
      inv.store === store && 
      inv.id !== editingInventory?.id
    );

    if (isDuplicate) {
      alert(`❌ Erro: Já existe uma contagem registrada para a loja ${store} no dia ${date}.`);
      return;
    }

    setShowConfirm(true);
  };

  const handleFinalSave = () => {
    const items: InventoryItem[] = activeProducts.map(p => {
      const c = counts[p.code] || { boxes: 0, packets: 0, units: 0 };
      return {
        productCode: p.code,
        productName: p.name,
        unit: p.defaultUnit,
        boxes: c.boxes || 0,
        packets: c.packets || 0,
        units: c.units || 0,
        totalConsolidated: calculateTotal(p, c.boxes || 0, c.packets || 0, c.units || 0)
      };
    });

    const newInventory: Inventory = {
      id: editingInventory?.id || crypto.randomUUID(),
      date,
      responsible,
      store,
      items,
      createdAt: editingInventory?.createdAt || new Date().toISOString(),
      updatedAt: editingInventory ? new Date().toISOString() : undefined
    };

    onSave(newInventory);
    setShowConfirm(false);
  };

  let lastCategory = "";

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-orange-500 p-4 text-white font-bold flex justify-between items-center">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={20} />
            {editingInventory ? '✏️ Editando Contagem' : '📋 Lançar Nova Contagem'}
          </span>
          {editingInventory && (
            <button onClick={onCancelEdit} className="text-white hover:text-red-200">
              <X size={20} />
            </button>
          )}
        </div>
        
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700 uppercase tracking-tight">Loja (Menu Suspenso) *</label>
            <select
              value={store}
              onChange={e => setStore(e.target.value as Store)}
              className="border p-3 rounded bg-gray-100 focus:ring-2 focus:ring-orange-500 font-medium text-black"
            >
              {STORES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700 uppercase tracking-tight">Nome Completo *</label>
            <input
              type="text"
              placeholder="Digite o nome do responsável"
              value={responsible}
              onChange={e => setResponsible(e.target.value)}
              className="border p-3 rounded bg-gray-100 focus:ring-2 focus:ring-orange-500 text-black placeholder:text-gray-400"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700 uppercase tracking-tight">Data *</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="border p-3 rounded bg-gray-100 focus:ring-2 focus:ring-orange-500 font-mono text-black"
            />
          </div>
        </div>

        <div className="overflow-x-auto border-t border-gray-100">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">Produto</th>
                <th className="px-6 py-3 text-center">Caixas</th>
                <th className="px-6 py-3 text-center">Pacotes</th>
                <th className="px-6 py-3 text-center">Avulsos</th>
                <th className="px-6 py-3 text-right">Consolidado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {activeProducts.map(p => {
                const currentCategory = p.category || "SEM CATEGORIA";
                const isNewCategory = currentCategory !== lastCategory;
                lastCategory = currentCategory;

                const itemCounts = counts[p.code] || { boxes: 0, packets: 0, units: 0 };
                const total = calculateTotal(p, itemCounts.boxes || 0, itemCounts.packets || 0, itemCounts.units || 0);
                
                return (
                  <React.Fragment key={p.code}>
                    {isNewCategory && (
                      <tr className="bg-gray-100">
                        <td colSpan={5} className="px-6 py-3 font-black text-gray-800 text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                          <Layers size={14} className="text-orange-500" />
                          {currentCategory}
                        </td>
                      </tr>
                    )}
                    <tr className="hover:bg-orange-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-black text-base">{p.name}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">{p.code} • {p.defaultUnit}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="0"
                          value={itemCounts.boxes === 0 ? '' : itemCounts.boxes}
                          onChange={e => handleInputChange(p.code, 'boxes', e.target.value)}
                          className="w-full text-center p-2 rounded border border-gray-200 bg-gray-100 focus:outline-orange-500 text-black font-semibold"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="0"
                          value={itemCounts.packets === 0 ? '' : itemCounts.packets}
                          onChange={e => handleInputChange(p.code, 'packets', e.target.value)}
                          className="w-full text-center p-2 rounded border border-gray-200 bg-gray-100 focus:outline-orange-500 text-black font-semibold"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          min="0"
                          step="0.001"
                          placeholder="0,000"
                          value={itemCounts.units === 0 ? '' : itemCounts.units}
                          onChange={e => handleInputChange(p.code, 'units', e.target.value)}
                          className="w-full text-center p-2 rounded border border-gray-200 bg-gray-100 focus:outline-orange-500 text-black font-semibold"
                        />
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-orange-600">
                        {total.toFixed(3)} <span className="text-[10px] text-gray-400">{p.defaultUnit}</span>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-6 bg-gray-50 flex justify-end">
          <button
            onClick={validateAndTriggerConfirm}
            className="bg-orange-500 text-white px-10 py-4 rounded-xl font-black shadow-lg hover:bg-orange-600 transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-wider"
          >
            <Save size={20} />
            {editingInventory ? 'Salvar Edição' : 'Salvar Inventário'}
          </button>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in duration-300">
            <div className="bg-red-600 p-6 text-white flex items-center gap-3">
              <AlertCircle size={28} />
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight">Confirmar Registro</h3>
                <p className="text-xs opacity-80">Campos não preenchidos serão salvos com valor 0.</p>
              </div>
            </div>
            <div className="p-8 max-h-[60vh] overflow-y-auto">
              <div className="mb-6 p-5 bg-orange-50 rounded-2xl border border-orange-100 grid grid-cols-2 gap-4 text-sm">
                <div className="flex flex-col"><span className="text-[10px] uppercase text-orange-400 font-bold">Loja</span><strong className="text-orange-900">{store}</strong></div>
                <div className="flex flex-col"><span className="text-[10px] uppercase text-orange-400 font-bold">Data</span><strong className="text-orange-900">{new Date(date + "T12:00:00").toLocaleDateString('pt-BR')}</strong></div>
                <div className="col-span-2 flex flex-col"><span className="text-[10px] uppercase text-orange-400 font-bold">Responsável</span><strong className="text-orange-900">{responsible}</strong></div>
              </div>
              
              <h4 className="font-black text-gray-900 mb-4 border-b pb-2 uppercase text-xs tracking-widest flex items-center gap-2">
                <ClipboardList size={14} className="text-red-500" />
                Itens com Movimentação Registrada
              </h4>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="text-left py-2 px-3">Produto</th>
                    <th className="text-right py-2 px-3">Total Consolidado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {activeProducts.map(p => {
                    const c = counts[p.code] || { boxes: 0, packets: 0, units: 0 };
                    const total = calculateTotal(p, c.boxes || 0, c.packets || 0, c.units || 0);
                    // Apenas para visualização na modal: ocultamos o que é zero absoluto para não poluir
                    if (total === 0) return null;
                    return (
                      <tr key={p.code} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-3 text-black font-bold">
                          {p.name}
                          <div className="text-[9px] text-gray-400 font-normal uppercase">{p.category || 'Sem Categoria'}</div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-black text-red-600">
                          {total.toFixed(3)} <span className="text-[10px] text-gray-400 uppercase">{p.defaultUnit}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              
              <div className="mt-6 flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <Info size={16} className="text-gray-400 mt-1 shrink-0" />
                <p className="text-[11px] text-gray-500 leading-relaxed italic">
                  Observação: Os produtos ativos que não aparecem na lista acima (total zerado) serão devidamente registrados no banco de dados com valor <strong>0,000</strong>.
                </p>
              </div>
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-4">
              <button onClick={() => setShowConfirm(false)} className="flex-1 bg-white border-2 border-gray-300 text-gray-600 font-black py-4 rounded-2xl hover:bg-gray-100 transition shadow-sm uppercase text-sm">
                Revisar
              </button>
              <button onClick={handleFinalSave} className="flex-1 bg-red-600 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-red-700 transition flex items-center justify-center gap-2 transform active:scale-95 uppercase text-sm">
                <CheckCircle2 size={20} />
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryForm;
