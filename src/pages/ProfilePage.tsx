import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Phone, MapPin, LogOut, Settings, Bell, Palette, Ruler, Shield, Info, ChevronRight, Edit3 } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { cn } from '../lib/utils';

export default function ProfilePage() {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ portfolio: 0, quotes: 0, favorites: 0 });

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const pSnap = await getDocs(query(collection(db, 'portfolio'), where('userId', '==', user.uid)));
      const qSnap = await getDocs(query(collection(db, 'price_quotes'), where('userId', '==', user.uid)));
      const fSnap = await getDocs(query(collection(db, 'favorites'), where('userId', '==', user.uid)));
      
      setStats({
        portfolio: pSnap.size,
        quotes: qSnap.size,
        favorites: fSnap.size
      });
    };
    fetchStats();
  }, [user]);

  const handleLogout = async () => {
    if (!confirm('Are you sure you want to logout?')) return;
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <header className="flex flex-col items-center text-center py-8">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full border-4 border-white shadow-xl overflow-hidden bg-amber-100 flex items-center justify-center">
            {profile?.profilePicUrl ? (
              <img src={profile.profilePicUrl} className="w-full h-full object-cover" />
            ) : (
              <User size={64} className="text-amber-900/20" />
            )}
          </div>
          <button className="absolute bottom-1 right-1 bg-amber-900 text-white p-2 rounded-full shadow-lg hover:bg-amber-800 transition-colors">
            <Edit3 size={18} />
          </button>
        </div>
        <h2 className="mt-6 text-2xl font-bold text-slate-900">{profile?.name}</h2>
        <p className="text-slate-500 font-medium flex items-center gap-1 justify-center mt-1">
          <span className="px-2 py-0.5 bg-amber-50 text-amber-900 text-[10px] font-bold rounded uppercase tracking-widest">{profile?.userType}</span>
        </p>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: 'Projects', value: stats.portfolio },
          { label: 'Quotes', value: stats.quotes },
          { label: 'Favorites', value: stats.favorites },
        ].map((stat) => (
          <div key={stat.label} className="bg-white p-4 rounded-2xl border border-slate-100 text-center shadow-sm">
            <p className="text-xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* User Info */}
      <section className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm mb-8">
        <div className="p-4 bg-slate-50 border-b flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Personal Information</h3>
          <button className="text-amber-900 text-xs font-bold">Edit</button>
        </div>
        <div className="divide-y divide-slate-50">
          <InfoItem icon={Mail} label="Email Address" value={profile?.email || 'Not shared'} />
          <InfoItem icon={Phone} label="Phone Number" value={profile?.phone || 'Not linked'} />
          <InfoItem icon={MapPin} label="Workshop Address" value={profile?.address || 'Set your location'} />
        </div>
      </section>

      {/* Settings & Tools */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-4">Settings & Preferences</h3>
        <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
          <SettingsItem icon={Bell} label="Notifications" />
          <SettingsItem icon={Palette} label="App Theme" value="Light" />
          <SettingsItem icon={Ruler} label="Measurement Units" value="Feet" />
          <SettingsItem icon={Shield} label="Privacy & Security" />
          <SettingsItem icon={Info} label="About Carpentry Pro" border={false} />
        </div>
      </section>

      <button 
        onClick={handleLogout}
        className="mt-12 w-full flex items-center justify-center gap-2 py-4 bg-red-50 text-red-600 rounded-2xl font-bold hover:bg-red-100 transition-colors"
      >
        <LogOut size={20} />
        Logout Session
      </button>

      <p className="text-center mt-8 text-slate-400 text-xs font-medium">Version 1.2.0 • Build 42</p>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="p-4 flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 mt-0.5">
        <Icon size={18} />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
        <p className="text-slate-700 font-medium">{value}</p>
      </div>
    </div>
  );
}

function SettingsItem({ icon: Icon, label, value, border = true }: { icon: any, label: string, value?: string, border?: boolean }) {
  return (
    <button className={cn(
      "w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors text-left",
      border && "border-b border-slate-50"
    )}>
      <div className="flex items-center gap-4">
        <div className="text-slate-400">
          <Icon size={20} />
        </div>
        <span className="font-bold text-slate-700 text-sm">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {value && <span className="text-xs font-bold text-amber-900 bg-amber-50 px-2 py-1 rounded">{value}</span>}
        <ChevronRight size={16} className="text-slate-300" />
      </div>
    </button>
  );
}
