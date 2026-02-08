
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProductManagement from './components/ProductManagement';
import InventoryForm from './components/InventoryForm';
import HistoryList from './components/HistoryList';
import { Product, Inventory, Unit } from './types';

// Mock Initial Data
const INITIAL_PRODUCTS: Product[] = [
  { code: 'M101', name: 'Leite Integral 1L', category: 'Laticínios', defaultUnit: Unit.L, factorBox: 12, factorPacket: 1, factorUnit: 1, active: true },
  { code: 'M102', name: 'Arroz Agulhinha 5kg', category: 'Grãos', defaultUnit: Unit.KG, factorBox: 6, factorPacket: 1, factorUnit: 5, active: true },
  { code: 'M103', name: 'Óleo de Soja 900ml', category: 'Óleos', defaultUnit: Unit.L, factorBox: 20, factorPacket: 1, factorUnit: 0.9, active: true },
];

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('inv_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [inventories, setInventories] = useState<Inventory[]>(() => {
    const saved = localStorage.getItem('inv_data');
    return saved ? JSON.parse(saved) : [];
  });

  const [editingInventory, setEditingInventory] = useState<Inventory | null>(null);

  useEffect(() => {
    localStorage.setItem('inv_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('inv_data', JSON.stringify(inventories));
  }, [inventories]);

  const handleSaveInventory = (inventory: Inventory) => {
    setInventories(prev => {
      const exists = prev.find(i => i.id === inventory.id);
      if (exists) {
        return prev.map(i => i.id === inventory.id ? inventory : i);
      }
      return [...prev, inventory];
    });
    setEditingInventory(null);
    alert("✅ Inventário salvo com sucesso!");
  };

  const handleDeleteInventory = (id: string) => {
    if (confirm("⚠️ Ação irreversível! Tem certeza que deseja excluir esta contagem?")) {
      setInventories(prev => prev.filter(i => i.id !== id));
    }
  };

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={
            <InventoryFormWrapper 
              products={products} 
              onSave={handleSaveInventory} 
              inventories={inventories}
              editingInventory={editingInventory}
              onCancelEdit={() => setEditingInventory(null)}
            />
          } />
          <Route path="/history" element={
            <HistoryListWrapper 
              inventories={inventories} 
              onDelete={handleDeleteInventory}
              onEdit={(inv) => setEditingInventory(inv)}
            />
          } />
          <Route path="/products" element={
            <ProductManagement products={products} setProducts={setProducts} />
          } />
        </Routes>
      </Layout>
    </Router>
  );
};

// Helper components for navigation behavior
const InventoryFormWrapper: React.FC<any> = (props) => {
  return <InventoryForm {...props} />;
};

const HistoryListWrapper: React.FC<any> = ({ inventories, onDelete, onEdit }) => {
  const navigate = useNavigate();
  const handleEdit = (inv: Inventory) => {
    onEdit(inv);
    navigate('/');
  };
  return <HistoryList inventories={inventories} onDelete={onDelete} onEdit={handleEdit} />;
};

export default App;
