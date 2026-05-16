import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, Save, RefreshCw, ChevronDown, Check } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { cn, formatCurrency } from '../lib/utils';

const FURNITURE_TYPES = [
  { id: 'SOFA', name: 'Sofa', multiplier: 1.35 },
  { id: 'BED', name: 'Bed', multiplier: 1.25 },
  { id: 'CABINET', name: 'Cabinet', multiplier: 1.30 },
  { id: 'TABLE', name: 'Dining Table', multiplier: 1.15 },
  { id: 'CHAIR', name: 'Chair', multiplier: 1.40 },
  { id: 'WARDROBE', name: 'Wardrobe', multiplier: 1.35 },
  { id: 'CUSTOM', name: 'Custom Design', multiplier: 1.25 },
];

const WOOD_TYPES = [
  { id: 'TEAK', name: 'Teak', price: 200 },
  { id: 'OAK', name: 'Oak', price: 180 },
  { id: 'PINE', name: 'Pine', price: 120 },
  { id: 'PLYWOOD', name: 'Plywood', price: 80 },
  { id: 'SHEESHAM', name: 'Sheesham', price: 150 },
];

export default function EstimatorPage() {
  const { user } = useAuth();
  const [furnitureType, setFurnitureType] = useState(FURNITURE_TYPES[0]);
  const [dimensions, setDimensions] = useState({ length: '', width: '', height: '' });
  const [woodType, setWoodType] = useState(WOOD_TYPES[0]);
  const [result, setResult] = useState<{ sqFt: number; cost: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const calculate = () => {
    const l = parseFloat(dimensions.length);
    const w = parseFloat(dimensions.width);
    const h = parseFloat(dimensions.height);

    if (isNaN(l) || isNaN(w) || isNaN(h)) return;

    // Surface Area: 2(lw + lh + wh)
    const surfaceArea = 2 * (l * w + l * h + w * h);
    const totalSqFt = surfaceArea * furnitureType.multiplier;
    const totalCost = totalSqFt * woodType.price;

    setResult({
      sqFt: parseFloat(totalSqFt.toFixed(2)),
      cost: Math.round(totalCost)
    });
    setSaved(false);
  };

  const handleSave = async () => {
    if (!user || !result) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'material_estimates'), {
        userId: user.uid,
        furnitureType: furnitureType.name,
        length: parseFloat(dimensions.length),
        width: parseFloat(dimensions.width),
        height: parseFloat(dimensions.height),
        unit: 'feet',
        woodType: woodType.name,
        squareFeet: result.sqFt,
        estimatedCost: result.cost,
        timestamp: new Date().toISOString()
      });
      setSaved(true);
    } catch (error) {
      console.error('Error saving estimate:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Calculator className="text-amber-900" />
          Material Estimator
        </h1>
        <p className="text-slate-500 mt-1">Calculate wood requirements and estimated costs.</p>
      </header>

      <div className="space-y-6">
        {/* Step 1: Furniture Type */}
        <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Select Furniture Type</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {FURNITURE_TYPES.map((type) => (
              <button
                key={type.id}
                onClick={() => setFurnitureType(type)}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all",
                  furnitureType.id === type.id 
                    ? "bg-amber-900 text-white border-amber-900" 
                    : "bg-white text-slate-600 border-slate-100 hover:border-amber-200"
                )}
              >
                {type.name}
              </button>
            ))}
          </div>
        </section>

        {/* Step 2: Dimensions */}
        <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Dimensions (Feet)</h3>
          <div className="grid grid-cols-3 gap-4">
            {['length', 'width', 'height'].map((dim) => (
              <div key={dim} className="space-y-2">
                <label className="text-xs font-bold text-slate-500 capitalize">{dim}</label>
                <input
                  type="number"
                  placeholder="0.0"
                  value={dimensions[dim as keyof typeof dimensions]}
                  onChange={(e) => setDimensions({ ...dimensions, [dim]: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Step 3: Wood Type */}
        <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Select Wood Type</h3>
          <div className="space-y-2">
            {WOOD_TYPES.map((wood) => (
              <button
                key={wood.id}
                onClick={() => setWoodType(wood)}
                className={cn(
                  "w-full flex items-center justify-between px-6 py-4 rounded-xl border transition-all text-left",
                  woodType.id === wood.id 
                    ? "bg-amber-50 border-amber-200 ring-1 ring-amber-200" 
                    : "bg-white border-slate-100 hover:border-slate-200"
                )}
              >
                <div>
                  <p className="font-bold text-slate-800">{wood.name}</p>
                  <p className="text-xs text-slate-500">Premium quality hardwood</p>
                </div>
                <p className="font-bold text-amber-900">{formatCurrency(wood.price)}/sq ft</p>
              </button>
            ))}
          </div>
        </section>

        <button 
          onClick={calculate}
          className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-lg"
        >
          <RefreshCw size={20} />
          Calculate Estimate
        </button>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-amber-900 text-white p-8 rounded-3xl shadow-xl shadow-amber-900/20 space-y-6"
            >
              <div className="grid grid-cols-2 gap-8 divide-x divide-white/20">
                <div className="space-y-1">
                  <p className="text-amber-200 text-xs font-bold uppercase tracking-widest">Total Area</p>
                  <p className="text-4xl font-bold">{result.sqFt} <span className="text-xl font-normal opacity-70">sq ft</span></p>
                </div>
                <div className="space-y-1 pl-8">
                  <p className="text-amber-200 text-xs font-bold uppercase tracking-widest">Estimated Cost</p>
                  <p className="text-4xl font-bold">{formatCurrency(result.cost)}</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <p className="text-xs text-amber-200/60 leading-relaxed italic">
                  * includes {Math.round((furnitureType.multiplier - 1) * 100)}% wastage & internal parts allowance.
                </p>
                <button 
                  onClick={handleSave}
                  disabled={saving || saved}
                  className={cn(
                    "flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all",
                    saved 
                      ? "bg-green-500 text-white" 
                      : "bg-white text-amber-900 hover:bg-amber-50"
                  )}
                >
                  {saved ? <Check size={18} /> : <Save size={18} />}
                  {saved ? 'Saved' : saving ? 'Saving...' : 'Save for Quotes'}
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
