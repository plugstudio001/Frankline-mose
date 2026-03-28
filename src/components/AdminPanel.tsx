import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, updateDoc, doc, deleteDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Product, Sale, Comment } from '../types';
import { Plus, Trash2, Edit2, X, BarChart3, MessageSquare, Package } from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  onClose: () => void;
}

export default function AdminPanel({ products, onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'sales' | 'feedback'>('products');
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    category: 'Men',
    imageUrl: '',
    sizes: [],
    colors: [],
    ratingCount: 0,
    flashSale: undefined
  });

  useEffect(() => {
    const unsubscribeSales = onSnapshot(query(collection(db, 'sales'), orderBy('createdAt', 'desc')), (snapshot) => {
      setSales(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale)));
    });
    const unsubscribeComments = onSnapshot(query(collection(db, 'comments'), orderBy('createdAt', 'desc')), (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment)));
    });
    return () => {
      unsubscribeSales();
      unsubscribeComments();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), formData);
      } else {
        await addDoc(collection(db, 'products'), {
          ...formData,
          ratingCount: 0
        });
      }
      setIsAdding(false);
      setEditingProduct(null);
      setFormData({ name: '', description: '', price: 0, category: 'Men', imageUrl: '', sizes: [], colors: [], ratingCount: 0 });
    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    }
  };

  const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);

  return (
    <div className="fixed inset-0 bg-black z-[100] overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <h2 className="text-4xl anime-text">ADMIN DASHBOARD</h2>
          <div className="flex flex-wrap gap-4">
            <div className="flex bg-white/5 border border-white/10 p-1">
              <button 
                onClick={() => setActiveTab('products')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'products' ? 'bg-white text-black' : 'text-gray-500 hover:text-white'}`}
              >
                <Package size={14} /> Products
              </button>
              <button 
                onClick={() => setActiveTab('sales')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'sales' ? 'bg-white text-black' : 'text-gray-500 hover:text-white'}`}
              >
                <BarChart3 size={14} /> Sales
              </button>
              <button 
                onClick={() => setActiveTab('feedback')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'feedback' ? 'bg-white text-black' : 'text-gray-500 hover:text-white'}`}
              >
                <MessageSquare size={14} /> Feedback
              </button>
            </div>
            <button onClick={onClose} className="p-2 border border-white/20 hover:border-white">
              <X size={24} />
            </button>
          </div>
        </div>

        {activeTab === 'products' && (
          <>
            <div className="flex justify-end mb-8">
              <button 
                onClick={() => setIsAdding(true)}
                className="bg-white text-black px-6 py-2 font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all flex items-center gap-2 shadow-[4px_4px_0px_var(--accent)]"
              >
                <Plus size={20} /> Add Product
              </button>
            </div>

            {isAdding || editingProduct ? (
              <div className="bg-white/5 p-8 border-2 border-white mb-12">
                <h3 className="text-2xl font-display font-bold uppercase mb-8">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Name</label>
                      <input 
                        required
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-black border border-white/20 px-4 py-2 focus:border-accent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Description</label>
                      <textarea 
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full bg-black border border-white/20 px-4 py-2 focus:border-accent outline-none h-32"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Price (KSH)</label>
                        <input 
                          required
                          type="number" 
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                          className="w-full bg-black border border-white/20 px-4 py-2 focus:border-accent outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Category</label>
                        <select 
                          value={formData.category}
                          onChange={(e) => setFormData({...formData, category: e.target.value as any})}
                          className="w-full bg-black border border-white/20 px-4 py-2 focus:border-accent outline-none"
                        >
                          <option value="Men">Men</option>
                          <option value="Women">Women</option>
                          <option value="Accessories">Accessories</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Image URL</label>
                      <input 
                        required
                        type="text" 
                        value={formData.imageUrl}
                        onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                        className="w-full bg-black border border-white/20 px-4 py-2 focus:border-accent outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Flash Sale %</label>
                        <input 
                          type="number" 
                          value={formData.flashSale?.discountPercentage || 0}
                          onChange={(e) => setFormData({
                            ...formData, 
                            flashSale: { 
                              discountPercentage: Number(e.target.value), 
                              expiresAt: formData.flashSale?.expiresAt || new Date(Date.now() + 86400000).toISOString() 
                            }
                          })}
                          className="w-full bg-black border border-white/20 px-4 py-2 focus:border-accent outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Expiry Date</label>
                        <input 
                          type="datetime-local" 
                          onChange={(e) => setFormData({
                            ...formData, 
                            flashSale: { 
                              discountPercentage: formData.flashSale?.discountPercentage || 0, 
                              expiresAt: new Date(e.target.value).toISOString() 
                            }
                          })}
                          className="w-full bg-black border border-white/20 px-4 py-2 focus:border-accent outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex gap-4 pt-4">
                      <button 
                        type="submit"
                        className="flex-grow bg-accent text-white py-3 font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                      >
                        Save Product
                      </button>
                      <button 
                        type="button"
                        onClick={() => { setIsAdding(false); setEditingProduct(null); }}
                        className="px-6 border border-white/20 hover:border-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4">
              {products.map((product) => (
                <div key={product.id} className="bg-white/5 border border-white/10 p-4 flex items-center gap-6">
                  <img src={product.imageUrl} className="w-20 h-20 object-cover border border-white/10" referrerPolicy="no-referrer" />
                  <div className="flex-grow">
                    <h4 className="font-bold uppercase tracking-tight">{product.name}</h4>
                    <p className="text-xs text-gray-500">{product.category} | KSH {product.price.toLocaleString()}</p>
                    {product.flashSale && <span className="text-[10px] bg-accent text-white px-2 py-0.5 font-bold">FLASH SALE ACTIVE</span>}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { setEditingProduct(product); setFormData(product); }}
                      className="p-2 hover:text-accent transition-colors"
                    >
                      <Edit2 size={20} />
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="p-2 hover:text-accent transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'sales' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white/5 border border-white/10 p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Total Revenue</p>
                <p className="text-4xl font-anime text-accent">KSH {totalRevenue.toLocaleString()}</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Total Sales</p>
                <p className="text-4xl font-anime text-white">{sales.length}</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Pending Refunds</p>
                <p className="text-4xl font-anime text-yellow-500">{sales.filter(s => s.status === 'pending').length}</p>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="p-4 text-xs font-bold uppercase tracking-widest text-gray-500">Date</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-widest text-gray-500">Customer</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-widest text-gray-500">Items</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-widest text-gray-500">Total</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-widest text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map(sale => (
                    <tr key={sale.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4 text-sm text-gray-400">{new Date(sale.createdAt).toLocaleDateString()}</td>
                      <td className="p-4 text-sm font-bold">{sale.userEmail}</td>
                      <td className="p-4 text-sm text-gray-400">{sale.items.length} items</td>
                      <td className="p-4 text-sm font-anime text-accent">KSH {sale.totalAmount.toLocaleString()}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold uppercase px-2 py-1 ${
                          sale.status === 'completed' ? 'bg-green-500/20 text-green-500' : 
                          sale.status === 'refunded' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'
                        }`}>
                          {sale.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {comments.map(comment => {
              const product = products.find(p => p.id === comment.productId);
              return (
                <div key={comment.id} className="bg-white/5 border border-white/10 p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center font-bold">
                        {comment.userName[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold uppercase tracking-tight">{comment.userName}</p>
                        <p className="text-[10px] text-gray-500">{new Date(comment.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <button 
                      onClick={async () => {
                        if (window.confirm("Delete this feedback?")) {
                          await deleteDoc(doc(db, 'comments', comment.id));
                        }
                      }}
                      className="text-gray-600 hover:text-accent"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="bg-black/40 p-3 border-l-2 border-accent">
                    <p className="text-xs text-gray-500 uppercase font-bold mb-1">Product: {product?.name || 'Unknown'}</p>
                    <p className="text-sm text-gray-300 leading-relaxed italic">"{comment.text}"</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
