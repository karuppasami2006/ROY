import React, { useState } from 'react';
import { Plus, Trash2, Box, Home, Edit2 } from 'lucide-react';
import { getRestaurants } from '../../services/reservation';
import { saveData, STORAGE_KEYS } from '../../services/storage';
import { useAuth } from '../../hooks/useAuth';
import { DiningSpace, Restaurant } from '../../types';

export const SpaceManagement = ({ adminMode = false }: { adminMode?: boolean }) => {
  const { user } = useAuth();
  
  // Initialize with a single read so we don't fetch on every render block
  const [allRestaurants, setAllRestaurants] = useState<Restaurant[]>(getRestaurants());
  
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>(
    adminMode ? allRestaurants[0]?.id : user?.restaurantId || ''
  );
  
  const [partyHalls, setPartyHalls] = useState<DiningSpace[]>([]);
  const [tables, setTables] = useState<DiningSpace[]>([]);

  // Only run when the selected restaurant actually changes
  React.useEffect(() => {
    const rawRestaurants = getRestaurants();
    setAllRestaurants(rawRestaurants);
    const activeRest = rawRestaurants.find(r => r.id === selectedRestaurantId);
    
    if (activeRest) {
      setPartyHalls(activeRest.partyHalls || []);
      setTables(activeRest.tables || []);
    } else {
      setPartyHalls([]);
      setTables([]);
    }
  }, [selectedRestaurantId]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    capacity: 4,
    type: 'Hut' as 'Hall' | 'Hut'
  });

  const handleOpenEdit = (space: DiningSpace) => {
    setFormData({ name: space.name, capacity: space.capacity, type: space.type });
    setEditingId(space.id);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setFormData({ name: '', capacity: 4, type: 'Hut' });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const currentRestaurants = getRestaurants();
    let updatedHalls = [...partyHalls];
    let updatedTables = [...tables];

    if (editingId) {
      if (formData.type === 'Hall') {
        updatedHalls = updatedHalls.map(h => h.id === editingId ? { ...h, ...formData } : h);
      } else {
        updatedTables = updatedTables.map(t => t.id === editingId ? { ...t, ...formData } : t);
      }
    } else {
      const newSpace: DiningSpace = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        capacity: formData.capacity,
        type: formData.type
      };
      if (formData.type === 'Hall') {
        updatedHalls.push(newSpace);
      } else {
        updatedTables.push(newSpace);
      }
    }

    setPartyHalls([...updatedHalls]);
    setTables([...updatedTables]);

    const updatedRestaurants = currentRestaurants.map(r => 
      r.id === selectedRestaurantId ? { ...r, partyHalls: updatedHalls, tables: updatedTables } : r
    );
    saveData(STORAGE_KEYS.RESTAURANTS, updatedRestaurants);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, type: 'Hall' | 'Hut') => {
    if (window.confirm('Are you sure you want to delete this space?')) {
      const allRests = getRestaurants();
      let updatedHalls = [...partyHalls];
      let updatedTables = [...tables];

      if (type === 'Hall') {
        updatedHalls = updatedHalls.filter(h => h.id !== id);
        setPartyHalls([...updatedHalls]);
      } else {
        updatedTables = updatedTables.filter(h => h.id !== id);
        setTables([...updatedTables]);
      }

      const updatedRestaurants = allRests.map(r => 
        r.id === selectedRestaurantId ? { ...r, partyHalls: updatedHalls, tables: updatedTables } : r
      );
      saveData(STORAGE_KEYS.RESTAURANTS, updatedRestaurants);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Dining Spaces</h2>
        <button
          onClick={handleOpenAdd}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-indigo-700 transition-all shadow-md"
        >
          <Plus size={20} />
          <span>Add Space</span>
        </button>
      </div>

      {adminMode && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <label className="font-bold text-slate-700">Select Restaurant:</label>
          <select 
            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            value={selectedRestaurantId}
            onChange={(e) => setSelectedRestaurantId(e.target.value)}
          >
            {allRestaurants.map(r => (
              <option key={r.id} value={r.id}>{r.name} - {r.city}</option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-slate-400 mb-2">
            <Box size={20} />
            <h3 className="font-bold uppercase tracking-wider text-sm">Party Halls</h3>
          </div>
          <div className="grid gap-4">
            {partyHalls.map(hall => (
              <div key={hall.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex justify-between items-center shadow-sm">
                <div>
                  <p className="font-bold text-slate-900">{hall.name}</p>
                  <p className="text-sm text-slate-500">Capacity: {hall.capacity} Guests</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button onClick={() => handleOpenEdit(hall)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit Space">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(hall.id, 'Hall')} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete Space">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-slate-400 mb-2">
            <Home size={20} />
            <h3 className="font-bold uppercase tracking-wider text-sm">Tables</h3>
          </div>
          <div className="grid gap-4">
            {tables.map(table => (
              <div key={table.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex justify-between items-center shadow-sm">
                <div>
                  <p className="font-bold text-slate-900">{table.name}</p>
                  <p className="text-sm text-slate-500">Capacity: {table.capacity} Guests</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button onClick={() => handleOpenEdit(table)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit Space">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(table.id, 'Hut')} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete Space">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-6">{editingId ? 'Edit Space' : 'Add New Space'}</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Space Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g., VIP Hall, Table 4"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Capacity</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.capacity || ''}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'Hall' | 'Hut' })}
                  disabled={!!editingId}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="Hall">Party Hall</option>
                  <option value="Hut">Table</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all"
                >
                  {editingId ? 'Save Changes' : 'Add Space'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
