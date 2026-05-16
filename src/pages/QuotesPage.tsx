import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Plus, Trash2, Download, ExternalLink, ChevronRight, Calculator, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { cn, formatCurrency, formatDate } from '../lib/utils';
import { jsPDF } from 'jspdf';

interface Quote {
  id: string;
  quoteNumber: string;
  customerName: string;
  customerPhone: string;
  materialCost: number;
  laborCost: number;
  transportCost: number;
  totalCost: number;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED';
  timestamp: string;
  notes?: string;
}

interface Estimate {
  id: string;
  furnitureType: string;
  estimatedCost: number;
  squareFeet: number;
}

export default function QuotesPage() {
  const { user, profile } = useAuth();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    materialCost: 0,
    laborCost: 0,
    transportCost: 0,
    notes: ''
  });

  useEffect(() => {
    if (!user) return;

    const unsubscribeQuotes = onSnapshot(
      query(collection(db, 'price_quotes'), where('userId', '==', user.uid)),
      (snapshot) => {
        setQuotes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quote)));
      }
    );

    const loadEstimates = async () => {
      const q = query(collection(db, 'material_estimates'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      setEstimates(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Estimate)));
    };

    loadEstimates();
    return () => unsubscribeQuotes();
  }, [user]);

  const generatePDF = (quote: Quote) => {
    const doc = new jsPDF();
    const primaryColor = [109, 76, 65]; // #6D4C41

    // Header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('PRICE QUOTATION', 105, 25, { align: 'center' });
    
    // Info
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(10);
    doc.text('QUOTATION FOR:', 20, 60);
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(quote.customerName, 20, 68);
    doc.setFontSize(10);
    doc.text(`Phone: ${quote.customerPhone}`, 20, 75);

    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('QUOTATION FROM:', 140, 60);
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(profile?.name || 'Carpenter Pro', 140, 68);
    doc.setFontSize(10);
    doc.text(`Reg #: ${quote.quoteNumber}`, 140, 75);
    doc.text(`Date: ${formatDate(quote.timestamp)}`, 140, 82);

    // Table
    doc.setDrawColor(240, 240, 240);
    doc.line(20, 95, 190, 95);

    const items = [
      { label: 'Material Cost (Wood & Hardware)', value: quote.materialCost },
      { label: 'Labor Cost (Skilled Craftsmanship)', value: quote.laborCost },
      { label: 'Transport & Logistics', value: quote.transportCost },
    ];

    let y = 110;
    items.forEach(item => {
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.text(item.label, 20, y);
      doc.text(formatCurrency(item.value), 190, y, { align: 'right' });
      doc.setDrawColor(245, 245, 245);
      doc.line(20, y + 5, 190, y + 5);
      y += 15;
    });

    // Total
    doc.setFillColor(252, 248, 230); // light amber
    doc.rect(20, y, 170, 20, 'F');
    doc.setFontSize(14);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('TOTAL ESTIMATED COST', 30, y + 13);
    doc.text(formatCurrency(quote.totalCost), 180, y + 13, { align: 'right' });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('This is a professional estimate for carpentry services. Final prices may vary based on material availability.', 105, 280, { align: 'center' });
    doc.text('Generated via Carpentry Pro', 105, 285, { align: 'center' });

    doc.save(`Quote_${quote.quoteNumber}.pdf`);
  };

  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const totalCost = form.materialCost + form.laborCost + form.transportCost;
    const quoteNumber = `CP-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      await addDoc(collection(db, 'price_quotes'), {
        userId: user.uid,
        quoteNumber,
        ...form,
        totalCost,
        status: 'DRAFT',
        timestamp: new Date().toISOString()
      });
      setShowForm(false);
      setForm({ customerName: '', customerPhone: '', materialCost: 0, laborCost: 0, transportCost: 0, notes: '' });
    } catch (error) {
      console.error('Error creating quote:', error);
    }
  };

  const deleteQuote = async (id: string) => {
    if (!confirm('Are you sure you want to delete this quote?')) return;
    await deleteDoc(doc(db, 'price_quotes', id));
  };

  const importEstimate = (est: Estimate) => {
    setForm({ ...form, materialCost: est.estimatedCost });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Price Quotes</h1>
          <p className="text-slate-500 mt-1">Manage and generate professional quotes for your clients.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-amber-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-amber-800 transition-shadow shadow-lg shadow-amber-900/20"
        >
          <Plus size={20} />
          New Quote
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quotes.map((quote) => (
          <motion.div 
            key={quote.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <span className="text-[10px] font-bold bg-amber-50 text-amber-900 px-2 py-1 rounded uppercase tracking-widest">{quote.quoteNumber}</span>
              <span className={cn(
                "text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest",
                quote.status === 'DRAFT' ? "bg-slate-100 text-slate-600" : "bg-green-50 text-green-700"
              )}>
                {quote.status}
              </span>
            </div>
            
            <h3 className="text-xl font-bold text-slate-900">{quote.customerName}</h3>
            <p className="text-sm text-slate-500">{quote.customerPhone}</p>
            
            <div className="mt-6 flex-1">
              <div className="flex items-center justify-between py-2 border-b border-slate-50">
                <span className="text-xs text-slate-500">Material</span>
                <span className="text-sm font-semibold text-slate-700">{formatCurrency(quote.materialCost)}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-50">
                <span className="text-xs text-slate-500">Labor</span>
                <span className="text-sm font-semibold text-slate-700">{formatCurrency(quote.laborCost)}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm font-bold text-slate-900">Total</span>
                <span className="text-lg font-black text-amber-900">{formatCurrency(quote.totalCost)}</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <button 
                onClick={() => generatePDF(quote)}
                className="flex items-center justify-center gap-2 bg-slate-50 text-slate-700 py-2.5 rounded-lg text-sm font-bold hover:bg-slate-100 transition-colors"
              >
                <Download size={16} />
                PDF
              </button>
              <button 
                onClick={() => deleteQuote(quote.id)}
                className="flex items-center justify-center gap-2 bg-red-50 text-red-600 py-2.5 rounded-lg text-sm font-bold hover:bg-red-100 transition-colors"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </motion.div>
        ))}
        {quotes.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <FileText className="mx-auto text-slate-200 mb-4" size={64} />
            <h3 className="text-xl font-bold text-slate-400">No quotes yet</h3>
            <p className="text-slate-400 mt-2">Start by creating a new price quote for your customers.</p>
          </div>
        )}
      </div>

      {/* Quote Form Modal */}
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
                <h3 className="text-lg font-bold text-slate-900">Create New Quote</h3>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
              </div>
              <form onSubmit={handleCreateQuote} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b pb-2">Customer Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600">Full Name</label>
                      <input required type="text" value={form.customerName} onChange={e => setForm({...form, customerName: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600">Phone Number</label>
                      <input required type="tel" value={form.customerPhone} onChange={e => setForm({...form, customerPhone: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pricing Details</h4>
                    {estimates.length > 0 && (
                      <div className="relative group">
                         <button type="button" className="text-[10px] bg-amber-50 text-amber-700 px-2 py-1 rounded font-bold hover:bg-amber-100">Import from Estimator</button>
                         <div className="absolute right-0 top-full mt-1 w-64 bg-white shadow-xl border rounded-xl overflow-hidden hidden group-hover:block z-10">
                            {estimates.map(est => (
                              <button key={est.id} type="button" onClick={() => importEstimate(est)} className="w-full text-left p-3 hover:bg-amber-50 border-b text-xs flex justify-between">
                                <span>{est.furnitureType}</span>
                                <span className="font-bold">{formatCurrency(est.estimatedCost)}</span>
                              </button>
                            ))}
                         </div>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600">Material Cost (₹)</label>
                      <input type="number" required value={form.materialCost || ''} onChange={e => setForm({...form, materialCost: parseInt(e.target.value) || 0})} className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600">Labor Cost (₹)</label>
                      <input type="number" required value={form.laborCost || ''} onChange={e => setForm({...form, laborCost: parseInt(e.target.value) || 0})} className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" />
                    </div>
                    <div className="space-y-2 col-span-full">
                      <label className="text-xs font-bold text-slate-600">Transport & Others (₹)</label>
                      <input type="number" value={form.transportCost || ''} onChange={e => setForm({...form, transportCost: parseInt(e.target.value) || 0})} className="w-full px-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t flex gap-4">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors">Cancel</button>
                  <button type="submit" className="flex-1 px-6 py-3 bg-amber-900 text-white rounded-xl font-bold hover:bg-amber-800 transition-colors shadow-lg shadow-amber-900/20">Generate Quote</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
