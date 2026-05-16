import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, Plus, X, Trash2, Calendar, User, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { cn, formatDate } from '../lib/utils';

interface PortfolioItem {
  id: string;
  title: string;
  clientName: string;
  description: string;
  imageUrl: string;
  dateCompleted: string;
  timestamp: string;
}

export default function PortfolioPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    clientName: '',
    description: '',
    imageUrl: '',
    dateCompleted: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'portfolio'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PortfolioItem)));
    });

    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await addDoc(collection(db, 'portfolio'), {
        userId: user.uid,
        ...form,
        timestamp: new Date().toISOString()
      });
      setShowForm(false);
      setForm({ title: '', clientName: '', description: '', imageUrl: '', dateCompleted: new Date().toISOString().split('T')[0] });
    } catch (error) {
      console.error('Error adding portfolio item:', error);
    }
  };

  const deleteItem = async (id: string) => {
    if (!confirm('Delete this project?')) return;
    await deleteDoc(doc(db, 'portfolio', id));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Portfolio</h1>
          <p className="text-slate-500 mt-1">Showcase your best craftsmanship to potential clients.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-amber-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-amber-800 transition-shadow shadow-lg shadow-amber-900/20"
        >
          <Plus size={20} />
          Add Project
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((item) => (
          <motion.div 
            key={item.id}
            layoutId={item.id}
            className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all"
          >
            <div className="aspect-video relative overflow-hidden">
              <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
              <button 
                onClick={() => deleteItem(item.id)}
                className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur rounded-full text-white hover:bg-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-1 bg-amber-50 text-amber-700 text-[10px] font-bold rounded uppercase tracking-widest">Completed</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Calendar size={10} /> {formatDate(item.dateCompleted)}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                <User size={14} className="text-slate-400" />
                <span className="font-medium italic">Client: {item.clientName}</span>
              </div>
              <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{item.description}</p>
              
              <button className="mt-6 w-full flex items-center justify-center gap-2 py-3 bg-slate-50 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors">
                <ExternalLink size={16} />
                View Details
              </button>
            </div>
          </motion.div>
        ))}
        {items.length === 0 && (
          <div className="col-span-full py-24 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <Briefcase className="mx-auto text-slate-200 mb-4" size={64} />
            <h3 className="text-xl font-bold text-slate-400">Empty Portfolio</h3>
            <p className="text-slate-400 mt-2">Display your work here to professionalize your business.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden"
            >
              <div className="p-6 bg-slate-50 border-b flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Add New Project</h3>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="group relative aspect-video bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors overflow-hidden">
                  {form.imageUrl ? (
                    <img src={form.imageUrl} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <ImageIcon className="text-slate-300 mb-2" size={48} />
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center px-4">Paste Image URL or select photo</p>
                      <input 
                        type="url" 
                        placeholder="Image URL (Unsplash or similar)" 
                        value={form.imageUrl}
                        onChange={e => setForm({...form, imageUrl: e.target.value})}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </>
                  )}
                  {form.imageUrl && (
                    <button type="button" onClick={() => setForm({...form, imageUrl: ''})} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"><X size={16} /></button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-full">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-widest">Project Title</label>
                    <input required type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Victorian Wardrobe" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-widest">Client Name</label>
                    <input required type="text" value={form.clientName} onChange={e => setForm({...form, clientName: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-widest">Completion Date</label>
                    <input required type="date" value={form.dateCompleted} onChange={e => setForm({...form, dateCompleted: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-widest">Project Description</label>
                  <textarea rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500 resize-none" />
                </div>

                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-colors">Cancel</button>
                  <button type="submit" className="flex-1 px-6 py-4 bg-amber-900 text-white rounded-2xl font-bold hover:bg-amber-800 transition-colors shadow-lg">Save Project</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
