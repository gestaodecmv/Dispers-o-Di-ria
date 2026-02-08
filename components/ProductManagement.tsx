
import React, { useState } from 'react';
import { Product, Unit } from '../types';
import { Plus, Trash2, Edit3, Save, X, Package, Tag } from 'lucide-react';

interface ProductManagementProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

const ProductManagement: React.FC<ProductManagementProps> = ({ products, setProducts }) => {
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState<Product>({
    code: '',
    name: '',
    category: '',
    defaultUnit: Unit.UN,
    factorBox: 1,
    factorPacket: 1,
    factorUnit: 1,
    active: true
  });

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      category: '',
      defaultUnit: Unit.UN,
      factorBox: 1,
      factorPacket: 1,
      factorUnit: 1,
      active: true
    });
    setIsEditing(null);
  };

  const handleSave = () => {
    if (!formData.code || !formData.name) {
      alert("Código e Nome são obrigatórios.");
      return;
    }

    // Check duplicate code
    if (!isEditing && products.some(p => p.code === formData.code)) {
      alert("Este código de material já está cadastrado.");
      return;
    }

    if (isEditing) {
      setProducts(prev => prev.map(p => p.code === isEditing ? formData : p));
    } else {
      setProducts(prev => [...prev, formData]);
    }
    resetForm();
  };

  const toggleStatus = (code: string) => {
    setProducts(prev => prev.map(p => p.code === code ? { ...p, active: !p.active } : p));
  };

  const deleteProduct = (code: string) => {
    if (confirm("⚠️ Atenção: Deseja realmente excluir este produto permanentemente? Esta ação não pode ser desfeita.")) {
      setProducts(prev => prev.filter(p => p.code !== code));
      if (isEditing === code) {
        resetForm();
      }
    }
  };

  const startEdit = (product: Product) => {
    setFormData(product);
    setIsEditing(product.code);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="bg-orange-500 p-4 text-white font-bold flex items-center gap-2">
          <Plus size={20} />
          {isEditing ? 'Editar Produto' : 'Cadastrar Novo Produto'}
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-bold text-gray-700 uppercase">Código do Material *</label>
            <input
              type="text"
              className="border p-2 rounded bg-gray-100 focus:outline-orange-500 text-black font-semibold"
              value={formData.code}
              onChange={e => setFormData({ ...formData, code: e.target.value })}
              disabled={!!isEditing}
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-sm font-bold text-gray-700 uppercase">Nome do Produto *</label>
            <input
              type="text"
              className="border p-2 rounded bg-gray-100 focus:outline-orange-500 text-black font-semibold"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-bold text-gray-700 uppercase">Categoria</label>
            <input
              type="text"
              className="border p-2 rounded bg-gray-100 focus:outline-orange-500 text-black font-semibold"
              value={formData.category}
              placeholder="Ex: Laticínios"
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-bold text-gray-700 uppercase">Unidade Padrão</label>
            <select
              className="border p-2 rounded bg-gray-100 focus:outline-orange-500 text-black"
              value={formData.defaultUnit}
              onChange={e => setFormData({ ...formData, defaultUnit: e.target.value as Unit })}
            >
              <option value={Unit.UN}>UN (Unidade)</option>
              <option value={Unit.KG}>KG (Quilo)</option>
              <option value={Unit.L}>L (Litro)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-bold text-gray-700 uppercase">Qtd por Caixa</label>
            <input
              type="number"
              className="border p-2 rounded bg-gray-100 focus:outline-orange-500 text-black font-semibold"
              value={formData.factorBox}
              onChange={e => setFormData({ ...formData, factorBox: Number(e.target.value) })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-bold text-gray-700 uppercase">Qtd por Pacote</label>
            <input
              type="number"
              className="border p-2 rounded bg-gray-100 focus:outline-orange-500 text-black font-semibold"
              value={formData.factorPacket}
              onChange={e => setFormData({ ...formData, factorPacket: Number(e.target.value) })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-bold text-gray-700 uppercase">Fator Unidade</label>
            <input
              type="number"
              className="border p-2 rounded bg-gray-100 focus:outline-orange-500 text-black font-semibold"
              value={formData.factorUnit}
              onChange={e => setFormData({ ...formData, factorUnit: Number(e.target.value) })}
            />
          </div>
          <div className="flex items-end gap-2 lg:col-span-4 justify-end">
             {isEditing && (
              <>
                <button
                  onClick={() => deleteProduct(isEditing)}
                  className="bg-red-600 text-white p-2 rounded font-bold hover:bg-red-700 transition flex items-center justify-center gap-2 uppercase tracking-tighter px-6"
                  title="Excluir este produto permanentemente"
                >
                  <Trash2 size={18} /> Excluir
                </button>
                <button
                  onClick={resetForm}
                  className="bg-gray-400 text-white p-2 rounded hover:bg-gray-500 transition px-4"
                  title="Cancelar edição"
                >
                  <X size={18} />
                </button>
              </>
            )}
            <button
              onClick={handleSave}
              className="bg-orange-500 text-white p-2 px-10 rounded font-bold hover:bg-orange-600 transition flex items-center justify-center gap-2 uppercase tracking-tighter"
            >
              <Save size={18} /> {isEditing ? 'Salvar Alterações' : 'Adicionar Produto'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="bg-red-600 p-4 text-white font-bold uppercase tracking-widest text-sm">Listagem de Produtos</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase text-[10px] font-black">
              <tr>
                <th className="px-6 py-3">Código</th>
                <th className="px-6 py-3">Nome</th>
                <th className="px-6 py-3">Categoria</th>
                <th className="px-6 py-3">Unidade</th>
                <th className="px-6 py-3">Caixa/Pkt/Un</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(p => (
                <tr key={p.code} className="hover:bg-orange-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-gray-700">{p.code}</td>
                  <td className="px-6 py-4 text-black font-bold">{p.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-xs font-semibold text-gray-500">
                      <Tag size={12} className="text-orange-400" />
                      {p.category || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4"><span className="bg-gray-200 px-2 py-1 rounded text-xs font-black text-gray-700">{p.defaultUnit}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                    {p.factorBox} / {p.factorPacket} / {p.factorUnit}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleStatus(p.code)}
                      className={`text-[10px] px-3 py-1 rounded-full font-black tracking-widest ${
                        p.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {p.active ? 'ATIVO' : 'INATIVO'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => startEdit(p)} 
                        className="flex items-center gap-1 text-blue-500 hover:text-blue-700 font-bold text-xs uppercase transition-colors p-1 border border-blue-100 rounded bg-blue-50 px-2"
                      >
                        <Edit3 size={14} /> Editar
                      </button>
                      <button 
                        onClick={() => deleteProduct(p.code)} 
                        className="flex items-center gap-1 text-red-500 hover:text-red-700 font-bold text-xs uppercase transition-colors p-1 border border-red-100 rounded bg-red-50 px-2"
                      >
                        <Trash2 size={14} /> Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <Package className="mx-auto mb-2 opacity-20" size={48} />
                    Nenhum produto cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;
