import React, { useState } from 'react';
import { Plus, Trash2, Edit2, MapPin, Leaf } from 'lucide-react';
import { getRestaurants } from '../../services/reservation';
import { getData, saveData, STORAGE_KEYS } from '../../services/storage';
import { Restaurant, City, User } from '../../types';

export const RestaurantManagement = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>(getRestaurants());
  const cities = getData<City>(STORAGE_KEYS.CITIES);
  const users = getData<User>(STORAGE_KEYS.USERS);
  const managers = users.filter(u => u.role === 'MANAGER');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    city: cities[0]?.name || '',
    type: 'Non-Veg (Multi-cuisine)',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    managerId: managers[0]?.id || ''
  });

  const handleOpenEdit = (res: Restaurant) => {
    setFormData({
      name: res.name,
      city: res.city,
      type: res.type,
      image: res.image,
      managerId: res.managerId
    });
    setEditingId(res.id);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      city: cities[0]?.name || '',
      type: 'Non-Veg (Multi-cuisine)',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      managerId: managers[0]?.id || ''
    });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const currentRestaurants = getRestaurants();
    let updated;
    
    if (editingId) {
      updated = currentRestaurants.map(r => r.id === editingId ? { ...r, ...formData } : r);
    } else {
      const newRestaurant: Restaurant = {
        ...formData,
        id: Math.random().toString(36).substr(2, 9),
        partyHalls: [],
        tables: []
      };
      updated = [...currentRestaurants, newRestaurant];
    }
    
    setRestaurants(updated);
    saveData(STORAGE_KEYS.RESTAURANTS, updated);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this restaurant?')) {
      const currentRestaurants = getRestaurants();
      const updated = currentRestaurants.filter(r => r.id !== id);
      setRestaurants([...updated]);
      saveData(STORAGE_KEYS.RESTAURANTS, updated);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Manage Restaurants</h2>
        <button
          onClick={handleOpenAdd}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-indigo-700 transition-all shadow-md"
        >
          <Plus size={20} />
          <span>Add Restaurant</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurants.map((res) => (
          <div key={res.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden group">
            <div className="h-48 relative overflow-hidden">
              <img src={res.image} alt={res.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
                <Leaf size={12} className={res.type.toLowerCase().includes('non-veg') ? 'text-rose-500' : 'text-emerald-500'} />
                <span>{res.type}</span>
              </div>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{res.name}</h3>
                  <div className="flex items-center text-slate-500 text-sm mt-1">
                    <MapPin size={14} className="mr-1" />
                    <span>{res.city}</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleOpenEdit(res)}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Edit Restaurant"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(res.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-50 flex justify-between text-xs text-slate-500">
                <span>{res.partyHalls?.length || 0} Party Halls</span>
                <span>{res.tables?.length || 0} Tables</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-6">{editingId ? 'Edit Restaurant' : 'Add New Restaurant'}</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Restaurant Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {cities.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Non-Veg (Multi-cuisine)">Non-Veg (Multi-cuisine)</option>
                  <option value="veg (multi - cuisine)">veg (multi - cuisine)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Assign Manager</label>
                <select
                  value={formData.managerId}
                  onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {managers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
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
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
