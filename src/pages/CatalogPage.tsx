import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Heart, Filter, ChevronRight, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

interface DesignItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  imageUrl: string;
  description: string;
}

const CATEGORIES = ['All', 'Sofas', 'Beds', 'Cabinets', 'Tables', 'Chairs'];

const SAMPLE_DESIGNS: DesignItem[] = [
  { id: '1', title: 'Modern L-Shape Sofa', subtitle: 'Contemporary Design', category: 'Sofas', imageUrl: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&q=80', description: 'A sleek, space-saving L-shaped sofa with premium grey velvet upholstery.' },
  { id: '2', title: 'King Size Teak Bed', subtitle: 'Classic Wooden Bed', category: 'Beds', imageUrl: 'https://images.unsplash.com/photo-1505693419148-db306597aa38?auto=format&fit=crop&q=80', description: 'Handcrafted teak wood bed with a semi-gloss finish and intricate headboard carvings.' },
  { id: '3', title: 'Kitchen Wall Cabinet', subtitle: 'Modern Storage', category: 'Cabinets', imageUrl: 'https://images.unsplash.com/photo-1556912176-12bb59634a02?auto=format&fit=crop&q=80', description: 'Modular kitchen wall units with frosted glass doors and soft-close hinges.' },
  { id: '4', title: 'Solid Oak Dining Table', subtitle: '8-Seater Large', category: 'Tables', imageUrl: 'https://images.unsplash.com/photo-1577146333195-7c0f3c66f76c?auto=format&fit=crop&q=80', description: 'Robust solid oak dining table, naturally oiled for a long-lasting finish.' },
];

export default function CatalogPage() {
  const { user } = useAuth();
  const [designs, setDesigns] = useState<DesignItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<DesignItem | null>(null);

  useEffect(() => {
    // Seed and Load Designs
    const loadDesigns = async () => {
      const q = query(collection(db, 'design_catalog'));
      const querySnapshot = await getDocs(q);
      
      let data: DesignItem[] = [];
      if (querySnapshot.empty) {
        // Seed initial data
        for (const item of SAMPLE_DESIGNS) {
          const docRef = doc(db, 'design_catalog', item.id);
          await setDoc(docRef, { ...item, createdAt: new Date().toISOString() });
        }
        data = SAMPLE_DESIGNS;
      } else {
        data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DesignItem));
      }
      setDesigns(data);
      setLoading(false);
    };

    const unsubscribeFavs = onSnapshot(
      query(collection(db, 'favorites'), where('userId', '==', user?.uid)),
      (snapshot) => {
        setFavorites(snapshot.docs.map(doc => doc.data().designId));
      }
    );

    loadDesigns();
    return () => unsubscribeFavs();
  }, [user]);

  const toggleFavorite = async (e: React.MouseEvent, designId: string) => {
    e.stopPropagation();
    if (!user) return;
    
    const favId = `${user.uid}_${designId}`;
    const docRef = doc(db, 'favorites', favId);
    
    if (favorites.includes(designId)) {
      await deleteDoc(docRef);
    } else {
      await setDoc(docRef, {
        userId: user.uid,
        designId: designId,
        timestamp: new Date().toISOString()
      });
    }
  };

  const filteredDesigns = designs.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="mb-8 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Design Catalog</h1>
          <div className="relative flex-1 max-w-xs ml-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search designs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap",
                selectedCategory === cat 
                  ? "bg-amber-900 text-white" 
                  : "bg-white text-slate-600 border border-slate-200 hover:border-amber-200"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="aspect-[4/5] bg-slate-100 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredDesigns.map((item) => (
            <motion.div
              layoutId={item.id}
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="group bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer relative"
            >
              <div className="aspect-[4/5] relative">
                <img 
                  src={item.imageUrl} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-transform group-hover:scale-105" 
                />
                <button 
                  onClick={(e) => toggleFavorite(e, item.id)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur shadow-sm flex items-center justify-center text-slate-400 transition-colors"
                >
                  <Heart size={18} className={cn(favorites.includes(item.id) && "fill-orange-500 text-orange-500")} />
                </button>
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <p className="text-white font-bold text-sm leading-tight">{item.title}</p>
                  <p className="text-white/70 text-[10px] uppercase font-medium tracking-wider mt-1">{item.subtitle}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Detail Overlay */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div 
              layoutId={selectedItem.id}
              className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="relative h-64 md:h-96">
                <img src={selectedItem.imageUrl} className="w-full h-full object-cover" alt={selectedItem.title} />
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-colors"
                >
                  <X />
                </button>
              </div>
              <div className="p-8">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{selectedItem.title}</h2>
                    <p className="text-slate-500 font-medium">{selectedItem.subtitle}</p>
                  </div>
                  <button className="flex items-center gap-2 text-amber-900 font-bold bg-amber-50 px-4 py-2 rounded-xl">
                    <Heart size={20} className={cn(favorites.includes(selectedItem.id) && "fill-orange-500 text-orange-500")} />
                    Favorite
                  </button>
                </div>
                <div className="mt-6 space-y-4">
                  <h4 className="font-bold text-slate-800 uppercase text-xs tracking-widest border-b pb-2">Description</h4>
                  <p className="text-slate-600 leading-relaxed">{selectedItem.description}</p>
                </div>

                <div className="mt-8 flex gap-3">
                  <button className="flex-1 bg-amber-900 text-white py-4 rounded-2xl font-bold hover:bg-amber-800 transition-colors shadow-lg shadow-amber-900/20">
                    Request Quote
                  </button>
                  <button className="flex-1 bg-white border-2 border-slate-100 text-slate-700 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-colors">
                    Share Design
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
