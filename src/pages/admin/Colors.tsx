import { useEffect, useState } from 'react';
import { useAuth } from '../../components/admin/AuthProvider';
import { Loader2, Edit, Trash2 } from 'lucide-react';

export default function Colors() {
  const [colors, setColors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', hex: '#000000' });

  const fetchColors = async () => {
    try {
      const res = await fetch('/api/admin/colors', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setColors(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColors();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/admin/colors/${editingId}` : '/api/admin/colors';
      const method = editingId ? 'PUT' : 'POST';

      const slug = formData.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `color-${Date.now()}`;

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: formData.name.trim(), slug, hex: formData.hex })
      });

      if (res.ok) {
        setFormData({ name: '', hex: '#000000' });
        setEditingId(null);
        fetchColors();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || 'Error saving color');
      }
    } catch (err) {
      alert('Error saving color');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete color "${name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/colors/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchColors();
    } catch (e) {
      alert('Error deleting');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-white">Colors Management</h1>
        <p className="text-sm text-cyan-400 mt-1">Note: Colors added here will be available to select when entering a new product.</p>
      </div>

      <div className="flex flex-col gap-6">
        <div className="bg-cyan-900 rounded-2xl border border-cyan-800 p-6">
          <h2 className="text-lg font-medium text-white mb-4">
            {editingId ? 'Edit Color' : 'Add Color'}
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row items-end gap-4">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-cyan-300 mb-1">Name</label>
              <input
                required
                placeholder="e.g. Space Gray"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-cyan-950 border border-cyan-700 rounded-xl px-4 py-2 text-white focus:border-cyan-500 outline-none"
              />
            </div>
            <div className="w-full md:w-44">
              <label className="block text-sm font-medium text-cyan-300 mb-1">Color Code</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(formData.hex) ? formData.hex : '#000000'}
                  onChange={e => setFormData({ ...formData, hex: e.target.value })}
                  className="h-10 w-12 rounded-xl bg-cyan-950 border border-cyan-700 p-1 cursor-pointer shrink-0"
                />
                <input
                  required
                  value={formData.hex}
                  onChange={e => setFormData({ ...formData, hex: e.target.value })}
                  placeholder="#000000"
                  className="w-full bg-cyan-950 border border-cyan-700 rounded-xl px-3 py-2 text-white text-sm focus:border-cyan-500 outline-none"
                />
              </div>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <button type="submit" className="flex-1 md:w-32 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
                {editingId ? 'Update' : 'Add'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setFormData({ name: '', hex: '#000000' }); }}
                  className="flex-1 md:w-32 bg-cyan-800 hover:bg-cyan-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="bg-cyan-900 rounded-2xl border border-cyan-800 overflow-hidden">
          {loading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-cyan-500 animate-spin" /></div>
          ) : colors.length === 0 ? (
            <div className="text-center py-12 text-cyan-400 text-sm">
              No colors added yet. Use the form above to add your first color.
            </div>
          ) : (
            <table className="w-full text-left text-sm text-cyan-300">
              <thead className="bg-cyan-900/50 text-cyan-400 border-b border-cyan-800 font-medium">
                <tr>
                  <th className="px-6 py-4">Color</th>
                  <th className="px-6 py-4">Hex</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-800/50">
                {colors.map(c => (
                  <tr key={c.id} className="hover:bg-cyan-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-5 h-5 rounded-full border border-white/20 shrink-0 shadow-sm"
                          style={{ backgroundColor: c.hex || '#000000' }}
                        />
                        <span>{c.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-cyan-400 font-mono text-xs">{c.hex}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => { setEditingId(c.id); setFormData({ name: c.name, hex: c.hex || '#000000' }); }}
                          className="p-2 text-cyan-400 hover:bg-cyan-700 rounded-lg"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id, c.name)}
                          className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
