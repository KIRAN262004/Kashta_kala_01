import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Image, Calculator, FileText, Briefcase, Star, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

const features = [
  { id: 'catalog', title: 'Design Catalog', subtitle: 'Browse designs', icon: Image, color: 'text-orange-600', bg: 'bg-orange-50', path: '/catalog' },
  { id: 'estimator', title: 'Material Estimator', subtitle: 'Calculate wood', icon: Calculator, color: 'text-blue-600', bg: 'bg-blue-50', path: '/estimator' },
  { id: 'quotes', title: 'Price Quote', subtitle: 'Generate quotes', icon: FileText, color: 'text-green-600', bg: 'bg-green-50', path: '/quotes' },
  { id: 'portfolio', title: 'My Portfolio', subtitle: 'Your work', icon: Briefcase, color: 'text-purple-600', bg: 'bg-purple-50', path: '/portfolio' },
  { id: 'favorites', title: 'Favorites', subtitle: 'Saved designs', icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-50', path: '/catalog?filter=favorites' },
];

export default function HomePage() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="mb-8">
        <motion.h2 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-slate-900"
        >
          Welcome, {profile?.name || 'Artisan'}! 👋
        </motion.h2>
        <p className="text-slate-500 mt-2">What would you like to build today?</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
        {features.map((feature, index) => (
          <motion.button
            key={feature.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => navigate(feature.path)}
            className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow text-center group"
          >
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", feature.bg, feature.color)}>
              <feature.icon size={24} />
            </div>
            <h3 className="font-semibold text-slate-900">{feature.title}</h3>
            <p className="text-xs text-slate-500 mt-1">{feature.subtitle}</p>
          </motion.button>
        ))}
      </div>

      <section className="mt-12">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">Recent Projects</h3>
          <button onClick={() => navigate('/portfolio')} className="text-amber-900 text-sm font-semibold flex items-center gap-1">
            View All <ChevronRight size={16} />
          </button>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center">
          <p className="text-slate-400 text-sm italic">You haven't added any projects to your portfolio yet.</p>
          <button 
            onClick={() => navigate('/portfolio')}
            className="mt-4 px-6 py-2 bg-amber-900 text-white rounded-lg text-sm font-medium hover:bg-amber-800 transition-colors"
          >
            Showcase Your Work
          </button>
        </div>
      </section>
    </div>
  );
}
