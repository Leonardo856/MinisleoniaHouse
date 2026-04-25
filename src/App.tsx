import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Home, User, Settings, LogOut, 
  MessageCircle, Phone, Lock, CheckCircle, 
  Plus, Upload, Trash, Menu, X, Filter,
  ShieldCheck, MapPin, DollarSign, Camera, Video, Tag
} from 'lucide-react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  updateDoc, 
  deleteDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { Property, ContactRequest, ANGOLA_PROVINCES } from './types';
import { getBotResponse } from './services/geminiService';

// To be implemented in next turns if needed: components separation
// For now, let's keep large but functional

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [view, setView] = useState<'home' | 'search' | 'detail' | 'admin' | 'contact'>('home');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isBotOpen, setIsBotOpen] = useState(false);
  const [filter, setFilter] = useState({ type: '', province: '', query: '' });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    fetchProperties();
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => {
      unsub();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const fetchProperties = async () => {
    try {
      const q = query(collection(db, 'properties'), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const props = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Property[];
      setProperties(props);
    } catch (e) {
      console.error("Database fetch failed:", e);
    }
  };

  const isAdmin = user?.email === 'houserental@12gmail.com';

  const navigateTo = (v: typeof view, prop?: Property) => {
    setView(v);
    if (prop) setSelectedProperty(prop);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#081226] text-gold">
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
        <Home size={48} strokeWidth={1} />
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-gold selection:text-black overflow-x-hidden">
      {/* Header - Homirx Style */}
      <nav className={`fixed top-0 left-0 right-0 z-50 py-3 md:py-5 transition-all duration-500 px-4 md:px-16 flex justify-between items-center ${scrolled ? 'bg-[#081226]/95 backdrop-blur-xl shadow-2xl py-2 md:py-3' : 'bg-transparent text-white'}`}>
        <div 
          className="flex items-center gap-2 md:gap-3 cursor-pointer group" 
          onClick={() => navigateTo('home')}
        >
          <div className="w-10 h-10 md:w-12 md:h-12 gold-bg flex items-center justify-center text-slate-900 rounded-xl font-black text-lg md:text-xl shadow-lg group-hover:scale-110 transition-transform">
            M
          </div>
          <div className="flex flex-col">
            <span className="text-lg md:text-xl font-serif font-black tracking-tighter text-white uppercase">MINISLEONIA</span>
            <span className="text-[8px] md:text-[10px] text-gold font-bold tracking-[0.2em] md:tracking-[0.4em] -mt-1 opacity-80 uppercase">House Portal</span>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-10">
          <button onClick={() => navigateTo('home')} className="text-[11px] uppercase tracking-[2px] font-black text-white/70 hover:text-gold transition-colors">Início</button>
          <button onClick={() => navigateTo('search')} className="text-[11px] uppercase tracking-[2px] font-black text-white/70 hover:text-gold transition-colors">Propriedades</button>
          <button onClick={() => navigateTo('home')} className="text-[11px] uppercase tracking-[2px] font-black text-white/70 hover:text-gold transition-colors">Serviços</button>
          <button onClick={() => navigateTo('home')} className="text-[11px] uppercase tracking-[2px] font-black text-white/70 hover:text-gold transition-colors">Sobre Nós</button>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <button onClick={() => navigateTo('search')} className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all">
            <Search size={18} />
          </button>
          {isAdmin ? (
            <button onClick={() => navigateTo('admin')} className="px-8 py-3 gold-bg text-slate-950 rounded-xl text-[10px] font-black uppercase tracking-[2px] shadow-xl shadow-gold/20 hover:brightness-110 transition-all">
              PAINEL ADMIN
            </button>
          ) : (
             <button onClick={() => navigateTo('admin')} className="px-8 py-3 glass text-white rounded-xl text-[10px] font-black uppercase tracking-[2px] border border-white/20 hover:bg-white/10 transition-all">
               ENTRAR AGENTE
             </button>
          )}
        </div>

        <button className="lg:hidden text-gold" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X size={32} /> : <Menu size={32} />}
        </button>
      </nav>

      {/* Floating Actions */}
      <div className="fixed bottom-4 left-4 md:bottom-6 md:left-6 z-[100] flex flex-col gap-3">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          onClick={() => setIsBotOpen(true)}
          className="w-14 h-14 gold-bg text-slate-950 rounded-2xl flex items-center justify-center shadow-2xl relative"
        >
          <MessageCircle size={28}/>
        </motion.button>
        
        <motion.a 
          whileHover={{ scale: 1.1 }}
          href="tel:927888574"
          className="w-14 h-14 bg-slate-900 border border-gold/40 text-gold rounded-2xl flex items-center justify-center shadow-2xl"
        >
          <Phone size={24}/>
        </motion.a>

        <motion.a 
          whileHover={{ scale: 1.1 }}
          href="https://wa.me/244927888574"
          target="_blank"
          className="w-14 h-14 bg-[#25D366] text-white rounded-2xl flex items-center justify-center shadow-2xl"
        >
          <MessageCircle size={28} />
        </motion.a>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed inset-0 z-[60] bg-[#081226] p-12 flex flex-col justify-center items-center gap-8"
          >
            <button onClick={() => setIsMenuOpen(false)} className="absolute top-8 right-8 text-white"><X size={40}/></button>
            <button onClick={() => navigateTo('home')} className="text-3xl text-white font-serif italic tracking-tighter">Início</button>
            <button onClick={() => navigateTo('search')} className="text-3xl text-white font-serif italic tracking-tighter">Propriedades</button>
            <button onClick={() => navigateTo('admin')} className="text-3xl text-gold font-serif italic tracking-tighter">Painel Admin</button>
            <div className="h-px w-20 bg-white/10"></div>
            <div className="flex gap-4">
               <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white"><Phone size={18}/></div>
               <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white"><MessageCircle size={18}/></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-grow">
        {view === 'home' && <HomeView navigateTo={navigateTo} properties={properties} filter={filter} setFilter={setFilter} />}
        {view === 'search' && <SearchView navigateTo={navigateTo} properties={properties} filter={filter} setFilter={setFilter} />}
        {view === 'detail' && selectedProperty && <DetailView property={selectedProperty} navigateTo={navigateTo} user={user} />}
        {view === 'admin' && <AdminView user={user} />}
      </main>

      {/* Hero-like Footer */}
      <footer className="bg-[#081226] text-white pt-24 pb-12 px-6 md:px-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12 md:gap-16">
          <div className="max-w-md space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 gold-bg flex items-center justify-center text-slate-900 rounded-xl font-bold text-xl">M</div>
              <h2 className="text-2xl font-serif font-black tracking-tighter">MINISLEONIA HOUSE</h2>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Elevando o conceito de moradia em Angola. A nossa missão é garantir que cada transação imobiliária seja realizada com a máxima segurança e exclusividade possível.
            </p>
            <div className="flex gap-4">
               <button className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black transition-all"><Settings size={18}/></button>
               <button className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black transition-all"><MessageCircle size={18}/></button>
               <button className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black transition-all"><Phone size={18}/></button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 lg:gap-24">
             <div className="space-y-6">
                <h4 className="text-gold font-black uppercase text-[10px] tracking-[4px]">Páginas</h4>
                <ul className="space-y-3 text-slate-400 text-sm font-medium">
                  <li><button className="hover:text-gold transition-colors">Home</button></li>
                  <li><button className="hover:text-gold transition-colors">Sobre Nós</button></li>
                  <li><button className="hover:text-gold transition-colors">Anunciar</button></li>
                  <li><button className="hover:text-gold transition-colors">Termos</button></li>
                </ul>
             </div>
             <div className="space-y-6">
                <h4 className="text-gold font-black uppercase text-[10px] tracking-[4px]">Contactos</h4>
                <ul className="space-y-3 text-slate-400 text-sm font-medium">
                  <li>Luanda, Talatona</li>
                  <li>+244 927 888 574</li>
                  <li>+244 954 815 730</li>
                  <li>geral@minisleonia.house</li>
                </ul>
             </div>
             <div className="hidden lg:block space-y-6">
                <h4 className="text-gold font-black uppercase text-[10px] tracking-[4px]">Equipa</h4>
                <div className="space-y-4">
                   <div className="flex gap-3 items-center">
                      <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                         <User size={20} className="text-slate-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">Leonardo Samunhumbe</p>
                        <p className="text-[10px] text-slate-500 uppercase">CEO / Fundador</p>
                      </div>
                   </div>
                   <div className="flex gap-3 items-center">
                      <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                         <User size={20} className="text-slate-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">Minelma Morais</p>
                        <p className="text-[10px] text-slate-500 uppercase">Diretora Executiva</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-600 uppercase tracking-[2px] font-bold gap-4">
           <span>© {new Date().getFullYear()} MINISLEONIA HOUSE. EXCELLENCE IN REAL ESTATE.</span>
           <div className="flex gap-8">
              <span>Privacy Policy</span>
              <span>Cookie Policy</span>
           </div>
        </div>
      </footer>

      {/* Floating Actions Removed - Moved to Left */}

      <AiBot isOpen={isBotOpen} setIsOpen={setIsBotOpen} />
    </div>
  );
}

// Sub-Views

function HomeView({ navigateTo, properties, filter, setFilter }: { navigateTo: any, properties: Property[], filter: any, setFilter: any }) {
  const featured = properties.slice(0, 6);
  
  return (
    <div className="overflow-hidden">
      {/* Hero Section - Homirx Look */}
      <section className="relative h-[80vh] md:h-[75vh] min-h-[500px] md:min-h-[550px] flex flex-col items-center md:items-start justify-center px-4 md:px-24 overflow-hidden navy-section">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-[#081226] via-[#081226]/80 to-transparent z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
            className="w-full h-full object-cover transition-transform duration-[20000ms] scale-150 md:scale-125 animate-[pulse_10s_infinite]"
            alt="Luxury Property"
          />
        </div>
        
        <motion.div 
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 1, x: 0 }}
          className="z-20 w-full max-w-4xl relative"
        >
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gold text-[10px] md:text-xs uppercase tracking-[4px] md:tracking-[6px] font-black mb-6 md:mb-8 block"
          >
            Luxury Living Solutions
          </motion.span>
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-serif text-white mb-10 md:mb-16 leading-[1.1] tracking-tighter">
            Encontre a sua <br/> <span className="font-bold italic">Casa de Sonho.</span>
          </h1>
          
          <div className="glass p-2 md:p-3 rounded-2xl flex flex-col md:flex-row items-center gap-2 md:gap-3 w-full max-w-5xl shadow-2xl">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 w-full font-bold">
              <div className="px-4 md:px-8 py-3 md:py-4">
                <label className="block text-[8px] md:text-[10px] uppercase tracking-widest text-[#D4AF37] mb-1 md:mb-2 font-black">Localização</label>
                <select className="bg-transparent w-full focus:outline-none text-xs md:text-sm font-bold text-white appearance-none cursor-pointer">
                  <option className="bg-[#081226]">Todas as Províncias</option>
                  {ANGOLA_PROVINCES.map(p => <option key={p} value={p} className="bg-[#081226]">{p}</option>)}
                </select>
              </div>
              <div className="px-4 md:px-8 py-3 md:py-4">
                <label className="block text-[8px] md:text-[10px] uppercase tracking-widest text-[#D4AF37] mb-1 md:mb-2 font-black">Finalidade</label>
                <select className="bg-transparent w-full focus:outline-none text-xs md:text-sm font-bold text-white appearance-none cursor-pointer">
                  <option className="bg-[#081226]">Arrendamento</option>
                  <option className="bg-[#081226]">Venda de Imóveis</option>
                </select>
              </div>
              <div className="px-4 md:px-8 py-3 md:py-4">
                <label className="block text-[8px] md:text-[10px] uppercase tracking-widest text-[#D4AF37] mb-1 md:mb-2 font-black">Palavra-chave</label>
                <input type="text" placeholder="Ex: Vivenda T4" className="bg-transparent w-full focus:outline-none text-xs md:text-sm font-bold placeholder:text-white/30 text-white" />
              </div>
            </div>
            <button 
              onClick={() => navigateTo('search')}
              className="gold-bg text-slate-950 h-14 md:h-20 px-8 md:px-12 rounded-xl font-black uppercase text-[10px] md:text-xs tracking-[2px] md:tracking-[3px] hover:brightness-110 shadow-2xl shadow-gold/30 w-full md:w-auto transition-all"
            >
              PESQUISAR
            </button>
          </div>
        </motion.div>
      </section>

      {/* Core Pillars Section */}
      <section className="bg-[#081226] py-16 md:py-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-[120px] -mr-48 -mt-48"></div>
        <div className="max-w-7xl mx-auto text-center mb-12 md:mb-20">
          <p className="text-gold text-[10px] uppercase tracking-[4px] md:tracking-[6px] font-black mb-4 md:mb-6">Pilhares da Minisleonia</p>
          <h2 className="text-4xl md:text-6xl text-white font-serif tracking-tighter">Segurança & Qualidade</h2>
        </div>
        
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 relative z-10">
          {[
            { id: 1, label: 'Segurança Total', desc: 'Verificação rigorosa anti-fraude.', icon: <ShieldCheck size={40}/> },
            { id: 2, label: 'Qualidade Premium', desc: 'Apenas os melhores imóveis selecionados.', icon: <CheckCircle size={40}/> },
            { id: 3, label: 'Melhores Preços', desc: 'Acordos justos e sem intermediários ocultos.', icon: <Tag size={40}/> },
          ].map((cat) => (
            <motion.div 
              key={cat.id}
              whileHover={{ y: -8 }}
              className="glass p-10 rounded-[32px] flex flex-col items-center justify-center gap-6 text-center border-white/5 hover:border-gold/30 transition-all group"
            >
              <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center text-gold group-hover:scale-110 group-hover:bg-gold group-hover:text-slate-900 transition-all duration-500">
                {cat.icon}
              </div>
              <div className="space-y-4">
                <h4 className="text-sm font-black uppercase tracking-[3px] text-white underline underline-offset-8 decoration-gold/30">{cat.label}</h4>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pt-2">{cat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Listings Section - White Background */}
      <section className="bg-white py-16 md:py-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 md:mb-20 gap-8">
          <div className="space-y-4 text-slate-900 border-l-4 border-gold pl-6">
             <p className="text-gold text-[10px] uppercase tracking-[6px] font-black uppercase">Listas Exclusivas</p>
             <h2 className="text-4xl md:text-6xl text-slate-900 font-serif tracking-tighter leading-tight font-black uppercase">Encontre Imóveis <br className="hidden md:block"/> de Luxo em Angola</h2>
          </div>
          <div className="flex gap-2 p-1.5 bg-slate-50 rounded-2xl shadow-sm border border-slate-100">
             <button 
               onClick={() => setFilter({...filter, type: 'venda'})}
               className={`px-6 md:px-10 py-3 md:py-4 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-[2px] transition-all ${filter.type === 'venda' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400'}`}>Venda</button>
             <button 
               onClick={() => setFilter({...filter, type: 'aluguer'})}
               className={`px-6 md:px-10 py-3 md:py-4 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-[2px] transition-all ${filter.type === 'aluguer' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400'}`}>Aluguer</button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
          {featured.length > 0 ? (
            featured.map(prop => (
              <PropertyCard key={prop.id} property={prop} onClick={() => navigateTo('detail', prop)} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
               <motion.div animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ repeat: Infinity, duration: 2 }}>
                  <Home size={64} className="mx-auto mb-6 text-slate-200" />
                  <p className="text-slate-400 font-serif text-2xl italic">Nenhum imóvel disponível no momento.</p>
               </motion.div>
            </div>
          )}
        </div>
      </section>

      {/* CEO Section - Highlighting Minelma Morais and Leonardo Samunhumbe */}
      <section className="bg-slate-50 py-16 md:py-24 px-6 school-card-texture">
         <div className="max-w-7xl mx-auto text-center mb-12 md:mb-20 space-y-4">
            <p className="text-gold text-[10px] uppercase tracking-[6px] md:tracking-[8px] font-black underline decoration-gold/30 underline-offset-8">Leadership Excellence</p>
            <h2 className="text-4xl md:text-7xl font-serif text-slate-900 tracking-tighter">Conheça os Nossos <span className="italic font-light">Fundadores</span></h2>
         </div>

         <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">
            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-white rounded-[32px] md:rounded-[40px] p-6 md:p-8 shadow-2xl flex flex-col items-center text-center space-y-6 group"
            >
               <div className="w-32 h-32 md:w-48 md:h-48 rounded-2xl md:rounded-3xl bg-slate-50 shadow-2xl gold-border-4 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                  <User size={60} className="text-slate-200" />
               </div>
               <div>
                  <h3 className="text-xl md:text-3xl font-serif text-slate-900 tracking-tight font-black uppercase">LEONARDO <span className="text-gold">SAMUNHUMBE</span></h3>
                  <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[2px] md:tracking-[3px] text-slate-400 mt-2">CEO & Visionário Fundador</p>
               </div>
               <p className="text-xs md:text-sm text-slate-500 leading-relaxed italic">"O segredo do luxo não está no preço, mas na exclusividade da experiência."</p>
               <div className="flex gap-4 pt-4">
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-gold transition-colors"><Phone size={16}/></div>
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-gold transition-colors"><MessageCircle size={16}/></div>
               </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-white rounded-[32px] md:rounded-[40px] p-6 md:p-8 shadow-2xl flex flex-col items-center text-center space-y-6 group"
            >
               <div className="w-32 h-32 md:w-48 md:h-48 rounded-2xl md:rounded-3xl bg-slate-50 shadow-2xl gold-border-4 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                  <User size={60} className="text-slate-200" />
               </div>
               <div>
                  <h3 className="text-xl md:text-3xl font-serif text-slate-900 tracking-tight font-black uppercase">MINELMA <span className="text-gold">MORAIS</span></h3>
                  <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[2px] md:tracking-[3px] text-slate-400 mt-2">CEO & Diretora Executiva</p>
               </div>
               <p className="text-xs md:text-sm text-slate-500 leading-relaxed italic">"Excelência e precisão em cada detalhe do seu futuro lar."</p>
               <div className="flex gap-4 pt-4">
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-gold transition-colors"><Phone size={16}/></div>
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-gold transition-colors"><MessageCircle size={16}/></div>
               </div>
            </motion.div>
         </div>
      </section>
    </div>
  );
}

function SearchView({ navigateTo, properties, filter, setFilter }: { navigateTo: any, properties: Property[], filter: any, setFilter: any }) {
  const filtered = properties.filter(p => {
    const matchesType = !filter.type || p.type === filter.type;
    const matchesProvince = !filter.province || p.province === filter.province;
    const matchesQuery = !filter.query || 
      p.title.toLowerCase().includes(filter.query.toLowerCase()) || 
      p.location.toLowerCase().includes(filter.query.toLowerCase());
    return matchesType && matchesProvince && matchesQuery;
  });

  return (
    <div className="bg-slate-50 min-h-screen pt-24 md:pt-32 pb-16 px-4 md:px-16">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 md:gap-8 mb-10 md:mb-16">
           <div className="border-l-4 border-gold pl-6">
              <p className="text-gold text-[10px] uppercase tracking-[6px] font-black mb-3">Filtrar Propriedades</p>
              <h1 className="text-4xl md:text-6xl text-slate-900 font-serif tracking-tighter uppercase font-black">Catálogo <span className="italic font-light">Angola</span></h1>
           </div>
           
           <div className="bg-white p-1.5 md:p-2 rounded-2xl md:rounded-3xl shadow-xl flex flex-col md:flex-row gap-2 w-full lg:w-auto border border-slate-100">
              <input 
                 type="text" 
                 placeholder="O que procura?"
                 className="px-6 py-3 md:py-4 bg-slate-50 rounded-xl md:rounded-2xl focus:outline-none text-xs md:text-sm font-bold text-slate-900 w-full md:w-64"
                 value={filter.query}
                 onChange={e => setFilter({...filter, query: e.target.value})}
              />
              <select 
                 className="px-6 py-3 md:py-4 bg-slate-50 rounded-xl md:rounded-2xl focus:outline-none text-xs md:text-sm font-bold text-slate-900 appearance-none cursor-pointer"
                 value={filter.province}
                 onChange={e => setFilter({...filter, province: e.target.value})}
              >
                 <option value="">Províncias</option>
                 {ANGOLA_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <button className="px-10 py-3 md:py-4 bg-slate-900 text-white rounded-xl md:rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-[2px] hover:bg-slate-800 transition-all">FILTRAR</button>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {filtered.map(prop => (
            <PropertyCard key={prop.id} property={prop} onClick={() => navigateTo('detail', prop)} />
          ))}
        </div>
        
        {filtered.length === 0 && (
          <div className="py-24 text-center border-2 border-dashed border-slate-200 rounded-[40px]">
             <Search size={48} className="mx-auto text-slate-300 mb-6" />
             <p className="text-slate-500 font-serif text-xl italic">Não encontramos resultados para a sua pesquisa.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailView({ property, navigateTo, user }: { property: Property, navigateTo: any, user: FirebaseUser | null }) {
  const [showContactForm, setShowContactForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', date: '', proof: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email || !form.date || !form.proof) return alert("Preencha todos os campos, incluindo a data da visita.");
    setSending(true);
    try {
      await addDoc(collection(db, 'contactRequests'), {
        propertyId: property.id,
        clientName: form.name,
        clientPhone: form.phone,
        clientEmail: form.email,
        visitDate: form.date,
        paymentProofUrl: form.proof,
        status: 'pending',
        amount: 500,
        createdAt: serverTimestamp()
      });
      setSent(true);
    } catch (e) {
      console.error(e);
      alert("Erro no envio.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-24 md:pt-32 pb-16 px-4 md:px-16 lg:px-24">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-16">
          
          <div className="lg:col-span-12 mb-6 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-8 border-b border-slate-200 pb-10">
             <div className="space-y-4">
                <span className="text-gold text-[10px] md:text-xs uppercase tracking-[4px] md:tracking-[6px] font-black underline decoration-gold/30 underline-offset-4">{property.type === 'venda' ? 'Imóvel para Venda' : 'Imóvel para Arrendamento'}</span>
                <h1 className="text-3xl sm:text-5xl md:text-7xl text-slate-900 font-serif tracking-tighter leading-tight font-black uppercase">{property.title}</h1>
                <div className="flex items-center gap-3 text-slate-500">
                   <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-gold">
                      <MapPin size={16} />
                   </div>
                   <p className="text-[10px] md:text-xs font-black uppercase tracking-widest">{property.location}, {property.province}</p>
                </div>
             </div>
             <div className="md:text-right w-full md:w-auto bg-white p-6 rounded-[32px] md:bg-transparent md:p-0">
                <p className="text-[10px] uppercase tracking-[4px] text-slate-400 font-black mb-2">Preço Solicitado</p>
                <div className="text-3xl md:text-5xl text-slate-900 font-serif tracking-tighter italic font-black text-gold">{formatPrice(property.price)}</div>
             </div>
          </div>

          <div className="lg:col-span-8 space-y-12">
            <div className="aspect-[16/9] w-full rounded-[40px] overflow-hidden shadow-2xl relative">
              <img src={property.images[0] || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200'} className="w-full h-full object-cover" alt="Main" />
              {property.isSecure && (
                <div className="absolute top-8 left-8 bg-[#25D366] text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 border border-white/20 backdrop-blur-sm">
                  <ShieldCheck size={14} /> Imóvel Verificado
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6">
               {(property.images.slice(1, 5).length > 0 ? property.images.slice(1, 5) : [1,2,3,4]).map((img, i) => (
                  <div key={i} className="aspect-square rounded-2xl md:rounded-[32px] overflow-hidden bg-slate-200 border border-slate-100 hover:scale-105 transition-transform duration-500 shadow-xl cursor-zoom-in">
                     <img src={typeof img === 'string' ? img : "https://images.unsplash.com/photo-1600566752355-3979ff104e47?auto=format&fit=crop&w=400"} className="w-full h-full object-cover" />
                  </div>
               ))}
            </div>

            <div className="p-12 bg-white rounded-[40px] shadow-sm space-y-8">
               <h3 className="text-2xl font-serif text-slate-900">Visão Geral da Propriedade</h3>
               <div className="h-px w-full bg-slate-50"></div>
               <p className="text-slate-600 leading-[1.8] font-medium">{property.description}</p>
               
               <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8">
                  <div className="space-y-2">
                     <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Categoria</p>
                     <p className="text-sm font-black text-slate-900 uppercase tracking-widest">{property.type}</p>
                  </div>
                  <div className="space-y-2">
                     <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Província</p>
                     <p className="text-sm font-black text-slate-900 uppercase tracking-widest">{property.province}</p>
                  </div>
                  <div className="space-y-2">
                     <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Estado</p>
                     <p className="text-sm font-black text-green-600 uppercase tracking-widest">Activo</p>
                  </div>
                  <div className="space-y-2">
                     <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Verificado</p>
                     <p className="text-sm font-black text-[#D4AF37] uppercase tracking-widest">Premium</p>
                  </div>
               </div>
            </div>
          </div>

          <div className="lg:col-span-4">
             <div className="sticky top-40 bg-[#081226] p-12 rounded-[40px] text-white shadow-2xl space-y-8">
                <div className="space-y-2">
                   <h4 className="text-gold text-[10px] uppercase tracking-[4px] font-black">Informação do Proprietário</h4>
                   <p className="text-2xl font-serif">Protegido por Criptografia</p>
                </div>
                
                {!showContactForm ? (
                   <div className="space-y-8">
                      <div className="p-6 bg-white/5 border border-white/10 rounded-[28px] space-y-4">
                        <p className="text-xs text-slate-400 font-medium leading-relaxed">
                          Para salvaguardar a privacidade dos nossos clientes e proprietários, o acesso aos detalhes de contacto exige uma taxa de verificação.
                        </p>
                        <div className="flex justify-between items-center bg-gold/10 p-4 rounded-2xl">
                           <span className="text-[10px] font-black uppercase tracking-widest text-gold">Taxa de Verificação</span>
                           <span className="text-xl font-bold text-gold">500,00 Kz</span>
                        </div>
                      </div>

                      <button 
                         onClick={() => setShowContactForm(true)}
                         className="w-full py-6 gold-bg text-slate-950 rounded-2xl text-[11px] font-black uppercase tracking-[3px] shadow-2xl shadow-gold/20 hover:brightness-110 active:scale-95 transition-all"
                      >
                         CONTACTAR PROPRIETÁRIO
                      </button>
                      
                      <div className="flex items-center gap-4 text-white/40 justify-center">
                         <div className="h-px w-8 bg-white/10"></div>
                         <Lock size={14}/>
                         <span className="text-[9px] uppercase tracking-[2px] font-bold">Acesso Seguro</span>
                         <div className="h-px w-8 bg-white/10"></div>
                      </div>
                   </div>
                ) : (
                  <AnimatePresence>
                     {!sent ? (
                        <motion.div 
                           initial={{ opacity: 0, y: 20 }}
                           animate={{ opacity: 1, y: 0 }}
                           className="space-y-6"
                        >
                           <div className="grid grid-cols-1 gap-4">
                              <input placeholder="Seu Nome Completo" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:border-gold transition-all" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                              <input placeholder="Número de WhatsApp" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:border-gold transition-all" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                              <input placeholder="Seu E-mail" type="email" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:border-gold transition-all" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                              <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest text-gold font-black px-2">Data Pretendida para Visita</label>
                                <input type="date" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:border-gold transition-all text-white" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
                              </div>
                           </div>
                           
                           <div className="p-6 bg-white outline outline-1 outline-white/5 rounded-2xl space-y-4 text-slate-900">
                             <p className="text-xs font-black uppercase tracking-widest text-gold text-center">Dados para Pagamento</p>
                             <div className="text-2xl font-bold font-serif tracking-tighter text-center">927 888 574</div>
                             <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed text-center">Pague via MULTICAIXA EXPRESS para este número. Anexe o comprovativo abaixo.</p>
                           </div>

                           <input placeholder="Nº da Transação ou URL Comprovativo" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:border-gold transition-all" value={form.proof} onChange={e => setForm({...form, proof: e.target.value})} />

                           <div className="flex gap-4 pt-4">
                              <button onClick={() => setShowContactForm(false)} className="px-6 py-4 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-white/5 transition-all">Voltar</button>
                              <button 
                                 onClick={handleSubmit}
                                 disabled={sending}
                                 className="flex-1 py-4 gold-bg text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-[2px] disabled:opacity-50"
                              >
                                {sending ? 'Enviando...' : 'ENVIAR COMPROVATIVO'}
                              </button>
                           </div>
                        </motion.div>
                     ) : (
                        <motion.div 
                           initial={{ scale: 0.8 }}
                           animate={{ scale: 1 }}
                           className="text-center py-12 space-y-6"
                        >
                           <div className="w-20 h-20 bg-[#25D366] rounded-full mx-auto flex items-center justify-center text-white shadow-2xl">
                              <CheckCircle size={40}/>
                           </div>
                           <div className="space-y-4">
                              <h4 className="text-2xl font-serif">Solicitação Enviada!</h4>
                              <p className="text-xs text-white/40 leading-relaxed max-w-xs mx-auto">Em breve, um dos nossos administradores entrará em contacto para confirmar o agendamento da visita e fornecer o contacto do proprietário.</p>
                           </div>
                           <button onClick={() => setShowContactForm(false)} className="text-[10px] text-gold font-black uppercase tracking-[4px]">Concluído</button>
                        </motion.div>
                     )}
                  </AnimatePresence>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminView({ user }: { user: FirebaseUser | null }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [tab, setTab] = useState<'properties' | 'requests'>('properties');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [contacts, setContacts] = useState<ContactRequest[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>([]);

  useEffect(() => {
    if (user?.email === 'houserental@12gmail.com') {
      setIsAdminLoggedIn(true);
      const unsubProps = onSnapshot(collection(db, 'properties'), (snap) => {
        setAllProperties(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Property[]);
      });
      const unsubReqs = onSnapshot(query(collection(db, 'contactRequests'), orderBy('createdAt', 'desc')), (snap) => {
        setContacts(snap.docs.map(d => ({ id: d.id, ...d.data() })) as ContactRequest[]);
      });
      return () => { unsubProps(); unsubReqs(); };
    }
  }, [user]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'houserental@12gmail.com' && pass === 'Leonardo@12') {
      setIsAdminLoggedIn(true);
      try {
        await signInWithEmailAndPassword(auth, email, pass);
      } catch (err) {
        console.log("Firebase login fallback enabled.");
      }
    } else {
      alert("Credenciais de Administrador inválidas.");
    }
  };

  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen pt-24 md:pt-40 pb-24 bg-slate-50 flex items-center justify-center px-4 md:px-6">
        <div className="bg-white p-8 md:p-16 rounded-[32px] md:rounded-[48px] shadow-2xl w-full max-w-xl border border-slate-100">
          <div className="flex flex-col items-center mb-8 md:mb-12">
             <div className="w-16 h-16 md:w-20 md:h-20 gold-bg rounded-[20px] md:rounded-[24px] flex items-center justify-center text-slate-900 mb-6 shadow-2xl">
               <Lock size={28} md:size={32} />
             </div>
             <h2 className="text-3xl md:text-4xl font-serif text-slate-900 tracking-tighter uppercase font-black">Admin Portal</h2>
             <p className="text-[8px] md:text-[10px] text-slate-400 uppercase tracking-[2px] md:tracking-[4px] font-black mt-3">Minisleonia House Access Only</p>
          </div>
          <form onSubmit={login} className="space-y-6">
             <div className="space-y-4">
                <input 
                   type="email" 
                   placeholder="Administrative Email" 
                   className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-5 px-8 text-sm font-bold focus:outline-none focus:ring-2 ring-gold/20 transition-all font-sans"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                />
                <input 
                   type="password" 
                   placeholder="Secure Password" 
                   className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-5 px-8 text-sm font-bold focus:outline-none focus:ring-2 ring-gold/20 transition-all font-sans"
                   value={pass}
                   onChange={(e) => setPass(e.target.value)}
                />
             </div>
             <button type="submit" className="w-full py-6 gold-bg text-slate-900 font-black rounded-2xl uppercase tracking-[3px] text-xs shadow-2xl shadow-gold/20 hover:brightness-110 active:scale-95 transition-all">
               AUTHORIZE ACCESS
             </button>
             <div className="pt-8 text-center border-t border-slate-50 mt-12">
                <p className="text-[9px] text-slate-300 uppercase tracking-[2px] font-bold">Secure Session • AES 256 Encrypted</p>
             </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-40 pb-24 bg-slate-50 px-6 md:px-16 lg:px-24">
      <div className="max-w-7xl mx-auto space-y-16">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
          <div>
            <p className="text-gold text-[10px] uppercase tracking-[6px] font-black mb-4">Operations Control</p>
            <h1 className="text-5xl md:text-6xl text-slate-900 font-serif tracking-tighter italic">Administrative <span className="font-light not-italic">Hub</span></h1>
          </div>
          <div className="flex gap-4 p-2 bg-white rounded-2xl shadow-xl border border-slate-100">
             <button 
                onClick={() => setTab('properties')}
                className={`px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-[2px] transition-all ${tab === 'properties' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
             >
               CATÁLOGO
             </button>
             <button 
                onClick={() => setTab('requests')}
                className={`px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-[2px] transition-all relative ${tab === 'requests' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
             >
               SOLICITAÇÕES
               {contacts.filter(c => c.status === 'pending').length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-slate-900 rounded-full flex items-center justify-center text-[9px] font-black">
                     {contacts.filter(c => c.status === 'pending').length}
                  </span>
               )}
             </button>
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 md:p-12 rounded-[48px] shadow-2xl shadow-slate-200/50 border border-slate-50"
        >
          {tab === 'properties' ? (
            <PropertyManager properties={allProperties} />
          ) : (
            <RequestManager requests={contacts} properties={allProperties} />
          )}
        </motion.div>
      </div>
    </div>
  );
}
function PropertyManager({ properties }: { properties: Property[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState<Partial<Property>>({
    title: '', price: 0, location: '', province: 'Luanda', type: 'venda',
    description: '', ownerName: '', ownerPhone: '', 
    images: Array(5).fill(''), videos: Array(3).fill(''), isSecure: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.price) return;
    try {
      await addDoc(collection(db, 'properties'), {
        ...form,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setIsAdding(false);
      setForm({ title: '', price: 0, location: '', province: 'Luanda', type: 'venda', description: '', ownerName: '', ownerPhone: '', images: [], videos: [], isSecure: true });
      alert("Propriedade Publicada com Sucesso.");
    } catch (e) { console.error(e); }
  };

  const deleteProperty = async (id: string) => {
    if (!confirm("Tem certeza que deseja eliminar este anúncio?")) return;
    await deleteDoc(doc(db, 'properties', id));
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-center bg-slate-50 p-8 rounded-3xl border border-slate-100 gap-6">
        <div>
           <h3 className="text-2xl font-serif text-slate-900">Gestão do Catálogo</h3>
           <p className="text-xs text-slate-400 font-bold uppercase tracking-[2px] mt-1">{properties.length} Anúncios Ativos</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[3px] hover:scale-105 active:scale-95 transition-all shadow-xl"
        >
          {isAdding ? <X size={20} /> : <Plus size={20} />} {isAdding ? "CANCELAR" : "NOVO IMÓVEL"}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
             <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-12 p-8 border-2 border-dashed border-slate-100 rounded-[40px]">
                <div className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Informação Essencial</label>
                      <input placeholder="Título (Ex: Vivenda T5 Luxo...)" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:ring-2 ring-gold/20 font-sans" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required/>
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Preço (Kz)</label>
                         <input type="number" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold font-sans" value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} required/>
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Tipo</label>
                         <select className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold appearance-none cursor-pointer font-sans" value={form.type} onChange={e => setForm({...form, type: e.target.value as any})} required>
                           <option value="venda">Venda</option>
                           <option value="aluguer">Aluguer</option>
                         </select>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Província</label>
                         <select className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold appearance-none cursor-pointer font-sans" value={form.province} onChange={e => setForm({...form, province: e.target.value})} required>
                           {ANGOLA_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                         </select>
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Área Específica</label>
                         <input placeholder="Ex: Talatona, Luanda Sul" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold font-sans" value={form.location} onChange={e => setForm({...form, location: e.target.value})} required/>
                      </div>
                   </div>
                   <textarea placeholder="História & Detalhes do Imóvel" rows={5} className="w-full bg-slate-50 border border-slate-100 rounded-3xl py-6 px-8 text-sm font-medium leading-relaxed resize-none font-sans" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required/>
                </div>

                <div className="space-y-8">
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Dados do Proprietário (Secreto)</label>
                      <div className="grid grid-cols-2 gap-6">
                         <input placeholder="Nome Completo" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold font-sans" value={form.ownerName} onChange={e => setForm({...form, ownerName: e.target.value})} required/>
                         <input placeholder="Contacto (9xx...)" className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 text-sm font-bold font-sans" value={form.ownerPhone} onChange={e => setForm({...form, ownerPhone: e.target.value})} required/>
                      </div>
                   </div>
                   
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Media Assets (Arraste ou Cole URLs)</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {form.images?.map((img, i) => (
                          <div key={`img-${i}`} className="aspect-square bg-slate-100 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center relative overflow-hidden group">
                            {img ? (
                              <>
                                <img src={img} className="w-full h-full object-cover" />
                                <button type="button" onClick={() => {
                                  let newImgs = [...(form.images || [])];
                                  newImgs[i] = '';
                                  setForm({...form, images: newImgs});
                                }} className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Trash size={20} />
                                </button>
                              </>
                            ) : (
                              <label className="cursor-pointer flex flex-col items-center gap-2 p-4 text-center">
                                <Camera size={24} className="text-slate-300" />
                                <span className="text-[8px] font-bold text-slate-400 uppercase">Imagem #{i+1}</span>
                                <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      let newImgs = [...(form.images || [])];
                                      newImgs[i] = reader.result as string;
                                      setForm({...form, images: newImgs});
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }} />
                              </label>
                            )}
                          </div>
                        ))}
                        {form.videos?.map((vid, i) => (
                          <div key={`vid-${i}`} className="aspect-square bg-[#081226]/5 rounded-2xl border-2 border-dashed border-gold/20 flex flex-col items-center justify-center relative overflow-hidden group">
                             {vid ? (
                               <>
                                 <video src={vid} className="w-full h-full object-cover" />
                                 <button type="button" onClick={() => {
                                  let newVids = [...(form.videos || [])];
                                  newVids[i] = '';
                                  setForm({...form, videos: newVids});
                                }} className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Trash size={20} />
                                </button>
                               </>
                             ) : (
                               <label className="cursor-pointer flex flex-col items-center gap-2 p-4 text-center">
                                 <Video size={24} className="text-gold/40" />
                                 <span className="text-[8px] font-bold text-gold/40 uppercase">Vídeo #{i+1}</span>
                                 <input type="file" accept="video/*" className="hidden" onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    if (file.size > 2 * 1024 * 1024) return alert("Vídeo muito grande. Tente um vídeo menor que 2MB.");
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      let newVids = [...(form.videos || [])];
                                      newVids[i] = reader.result as string;
                                      setForm({...form, videos: newVids});
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }} />
                               </label>
                             )}
                          </div>
                        ))}
                      </div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase text-center mt-4 tracking-widest italic">Nota: Para arquivos grandes, recomenda-se usar URLs externas para evitar exceder o limite de armazenamento do banco de dados.</p>
                   </div>

                   <div className="flex items-center gap-4 bg-slate-50 p-6 rounded-3xl">
                      <input type="checkbox" id="secure" checked={form.isSecure} onChange={e => setForm({...form, isSecure: e.target.checked})} className="w-6 h-6 accent-gold rounded-full cursor-pointer" />
                      <label htmlFor="secure" className="text-xs font-black uppercase tracking-widest text-slate-600 cursor-pointer">Marcar como Imóvel Verificado (Selos de Segurança)</label>
                   </div>

                   <button type="submit" className="w-full py-6 gold-bg text-slate-900 font-black rounded-2xl shadow-2xl shadow-gold/20 tracking-[3px] text-xs transition-all hover:brightness-110">
                     PUBLICAR IMÓVEL
                   </button>
                </div>
             </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-6">
        {properties.map(p => (
          <div key={p.id} className="p-8 bg-slate-50 rounded-[32px] border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-8 hover:bg-white hover:shadow-xl transition-all group">
             <div className="flex items-center gap-8 w-full">
                <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-lg border-4 border-white shrink-0 group-hover:scale-110 transition-transform">
                  <img src={p.images[0] || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400'} className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow">
                   <div className="flex items-center gap-3 mb-2">
                      <span className="text-[9px] font-black uppercase tracking-[2px] bg-slate-900 text-gold px-3 py-1 rounded-full">{p.type}</span>
                      <span className="text-[9px] font-black uppercase tracking-[2px] text-slate-400">{p.province}</span>
                   </div>
                   <h4 className="text-xl font-serif text-slate-900">{p.title}</h4>
                   <p className="text-lg font-bold text-slate-900 mt-2 italic font-serif">{formatPrice(p.price)}</p>
                </div>
             </div>
             <div className="flex items-center gap-4 w-full md:w-auto shrink-0 border-t md:border-t-0 md:border-l border-slate-200 pt-6 md:pt-0 md:pl-8">
                <div className="text-right hidden lg:block mr-4">
                   <p className="text-[9px] font-black uppercase tracking-widest text-slate-300">Status do Anúncio</p>
                   <p className="text-[10px] font-black uppercase tracking-widest text-green-500">Live • Verificado</p>
                </div>
                <button onClick={() => deleteProperty(p.id)} className="w-14 h-14 rounded-2xl bg-white text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-md flex items-center justify-center">
                   <Trash size={20} />
                </button>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RequestManager({ requests, properties }: { requests: ContactRequest[], properties: Property[] }) {
  const updateStatus = async (id: string, status: 'verified' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'contactRequests', id), { status });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-12">
      <div className="bg-[#081226] p-12 rounded-[40px] text-white">
         <p className="text-gold text-[10px] uppercase tracking-[6px] font-black mb-4">Fluxo Financeiro</p>
         <h3 className="text-4xl font-serif italic">Registro de <span className="font-light not-italic">Transações</span></h3>
      </div>
      
      <div className="grid grid-cols-1 gap-8">
        {requests.map(r => {
          const prop = properties.find(p => p.id === r.propertyId);
          const isPending = r.status === 'pending';
          
          return (
            <motion.div 
              layout
              key={r.id} 
              className={`p-10 rounded-[48px] border transition-all ${isPending ? 'bg-white border-gold/30 shadow-2xl shadow-gold/5' : 'bg-slate-50 border-slate-100 opacity-60'}`}
            >
               <div className="flex flex-col lg:flex-row justify-between gap-12">
                  <div className="space-y-6 flex-grow">
                    <div className="flex items-center gap-4">
                      <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${r.status === 'pending' ? 'bg-gold/10 text-gold border border-gold/20' : r.status === 'verified' ? 'bg-green-500/10 text-green-600 border border-green-500/20' : 'bg-red-500/10 text-red-600 border border-red-500/20'}`}>
                        {r.status === 'pending' ? 'Aguardando Verif.' : r.status === 'verified' ? 'Confirmado' : 'Rejeitado'}
                      </div>
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">TRX-{r.id.slice(-8).toUpperCase()}</span>
                    </div>

                    <div className="space-y-2">
                       <p className="text-[10px] font-black uppercase tracking-[3px] text-slate-400 italic">Solicitação do Cliente</p>
                       <h4 className="text-3xl font-serif text-slate-900 tracking-tighter">{r.clientName}</h4>
                       <div className="flex flex-col gap-2 pt-2">
                          <div className="flex items-center gap-4 text-xs font-bold text-slate-900">
                             <span className="bg-slate-100 px-3 py-1 rounded-lg">Tel: {r.clientPhone}</span>
                             <span className="bg-slate-100 px-3 py-1 rounded-lg">Email: {r.clientEmail}</span>
                          </div>
                          <div className="flex items-center gap-4 text-xs font-bold text-gold">
                             <span className="bg-[#081226] px-4 py-2 rounded-xl border border-gold/20">Visita Agendada: {r.visitDate ? new Date(r.visitDate).toLocaleDateString('pt-PT') : 'Não Definido'}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{r.createdAt?.toMillis ? new Date(r.createdAt.toMillis()).toLocaleString('pt-PT') : 'Recente'}</p>
                       </div>
                    </div>
                  </div>

                  <div className="lg:w-96 shrink-0 bg-slate-50 p-8 rounded-[32px] border border-slate-100 flex flex-col justify-between">
                     <div className="space-y-4">
                        <p className="text-[9px] font-black uppercase tracking-[3px] text-slate-400">Imóvel de Interesse</p>
                        <h5 className="text-xl font-serif text-slate-900 leading-tight">{prop?.title || "Imóvel Não Encontrado"}</h5>
                        <div className="h-px bg-slate-200 w-full opacity-50"></div>
                        <div className="space-y-1">
                           <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Dono da Casa (Reservado)</p>
                           <p className="text-sm font-bold text-gold uppercase">{prop?.ownerName || "---"}</p>
                           <p className="text-[11px] font-mono font-bold text-slate-900">{prop?.ownerPhone || "--- --- ---"}</p>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="mt-10 pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-12">
                  <div className="flex items-center gap-6">
                     <div className="w-16 h-16 bg-slate-900 text-gold rounded-2xl flex items-center justify-center shadow-xl">
                        <DollarSign size={28}/>
                     </div>
                     <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Ref. do Comprovativo</p>
                        <p className="text-2xl font-mono text-slate-900 font-black tracking-tight">{r.paymentProofUrl}</p>
                        <p className="text-[10px] font-black text-slate-300 uppercase mt-1 tracking-widest italic">Valor Validado: 500.00 KZ</p>
                     </div>
                  </div>

                  {isPending ? (
                    <div className="flex gap-4 w-full md:w-auto">
                       <button onClick={() => updateStatus(r.id, 'rejected')} className="px-8 py-4 text-[10px] font-black uppercase tracking-[3px] text-red-500 border border-red-100 rounded-2xl hover:bg-red-50 transition-all font-sans">REJEITAR</button>
                       <button onClick={() => updateStatus(r.id, 'verified')} className="px-10 py-4 gold-bg text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-[3px] shadow-2xl shadow-gold/20 transition-all hover:brightness-110 font-sans">VERIFICAR & CONECTAR</button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 bg-white px-8 py-3 rounded-2xl shadow-sm border border-slate-100">
                       {r.status === 'verified' ? <CheckCircle className="text-green-500" size={20}/> : <X className="text-red-500" size={20}/>}
                       <span className="text-[10px] font-black uppercase tracking-[3px] text-slate-900">{r.status === 'verified' ? 'Confirmado' : 'Inválido'}</span>
                    </div>
                  )}
               </div>

               {r.status === 'verified' && (
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-8 p-8 bg-green-50 rounded-[32px] border border-green-100 flex flex-col md:flex-row items-center justify-between gap-8">
                     <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-green-600">Protocolo de Conexão Admin</p>
                        <p className="text-sm font-medium text-green-800 italic">O pagamento foi autenticado. Envie agora os contactos da casa ao cliente:</p>
                     </div>
                     <a 
                        href={`https://wa.me/244${r.clientPhone}?text=Olá ${r.clientName}, o seu pagamento para o imóvel "${prop?.title}" foi confirmado. O contacto do proprietário (${prop?.ownerName}) é: ${prop?.ownerPhone}. A sua visita foi pré-agendada para o dia ${r.visitDate ? new Date(r.visitDate).toLocaleDateString('pt-PT') : 'a combinar'}.`}
                        target="_blank"
                        className="px-10 py-4 bg-green-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[3px] flex items-center gap-3 shadow-xl border border-green-400 hover:bg-green-700 transition-all shrink-0 font-sans"
                     >
                        <MessageCircle size={20}/> ENVIAR VIA WHATSAPP
                     </a>
                  </motion.div>
               )}
            </motion.div>
          );
        })}
      </div>
      
      {requests.length === 0 && (
        <div className="py-24 text-center border-2 border-dashed border-slate-200 rounded-[40px] bg-slate-50">
           <DollarSign size={64} className="mx-auto text-slate-200 mb-6" />
           <p className="text-slate-400 font-serif text-xl italic font-light tracking-tight px-12">Nenhuma transação pendente no momento.</p>
        </div>
      )}
    </div>
  );
}

// Global UI Components

function PropertyCard({ property, onClick }: { property: Property, onClick: any }) {
  return (
    <motion.div 
      whileHover={{ y: -20 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="group cursor-pointer bg-white rounded-[48px] overflow-hidden shadow-2xl shadow-slate-200/50 border border-slate-50 flex flex-col h-full"
      onClick={onClick}
    >
      <div className="relative h-64 md:h-80 overflow-hidden">
        <img 
          src={property.images[0] || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800'} 
          className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" 
          alt={property.title}
        />
        <div className="absolute top-8 right-8 gold-bg text-slate-950 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">
          {property.type === 'venda' ? 'Venda' : 'Aluguer'}
        </div>
        <div className="absolute bottom-6 left-6 text-white z-10 flex items-center gap-2">
           <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl border border-white/20 flex items-center justify-center">
              <MapPin size={14}/>
           </div>
           <span className="text-[10px] font-black uppercase tracking-widest drop-shadow-lg">{property.province}</span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-40"></div>
      </div>
      
      <div className="p-10 flex-grow space-y-6 flex flex-col justify-between">
        <div>
          <h3 className="text-2xl font-serif text-slate-900 mb-4 group-hover:text-gold transition-colors line-clamp-2">{property.title}</h3>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
            {property.location}
          </p>
        </div>

        <div className="flex justify-between items-end pt-6 border-t border-slate-50">
           <div>
              <p className="text-[10px] uppercase tracking-[4px] text-slate-300 font-bold mb-1">Preço Sugerido</p>
              <div className="text-2xl text-slate-900 font-serif tracking-tight">{formatPrice(property.price)}</div>
           </div>
           <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-900 transition-all group-hover:bg-gold group-hover:text-white group-hover:border-gold">
              <Search size={18}/>
           </div>
        </div>
      </div>
    </motion.div>
  );
}

const AiBot = ({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (v: boolean) => void }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([
    { role: 'bot', text: 'Olá! Sou a Minisleonia AI. Como posso elevar a sua experiência imobiliária hoje?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (overrideMsg?: string | React.MouseEvent) => {
    const userMsg = typeof overrideMsg === 'string' ? overrideMsg : input.trim();
    if (!userMsg || loading) return;
    
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await getBotResponse(userMsg, messages);
      setMessages(prev => [...prev, { role: 'bot', text: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'bot', text: "Lamento, tive um problema técnico. Pode me perguntar novamente?" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
          <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center md:justify-end md:p-8 p-0">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setIsOpen(false)}
               className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
             />
             
             <motion.div 
               initial={{ y: 50, opacity: 0, scale: 0.95 }}
               animate={{ y: 0, opacity: 1, scale: 1 }}
               exit={{ y: 50, opacity: 0, scale: 0.95 }}
               className="bg-white w-full md:w-[450px] h-[70vh] md:h-[600px] md:rounded-[40px] rounded-t-[40px] shadow-2xl relative z-10 flex flex-col overflow-hidden"
             >
                <div className="bg-[#081226] p-8 text-white flex justify-between items-center">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl gold-bg flex items-center justify-center text-slate-900 font-bold">M</div>
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-[2px]">Minisleonia AI</h4>
                        <p className="text-[10px] text-gold uppercase tracking-[2px] font-bold">Online Advisor</p>
                      </div>
                   </div>
                   <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full"><X size={20}/></button>
                </div>
 
                <div className="flex-grow overflow-y-auto p-8 space-y-6">
                   {messages.length === 1 && (
                      <div className="grid grid-cols-1 gap-2 mb-4">
                         {[
                            "Como funciona a taxa de 500 KZ?",
                            "Quais províncias vocês cobrem?",
                            "Como marcar uma visita?",
                            "É seguro comprar aqui?"
                         ].map((sug, i) => (
                            <button 
                               key={i}
                               onClick={() => sendMessage(sug)}
                               className="text-left p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] font-bold text-slate-600 hover:border-gold hover:text-gold transition-all"
                            >
                               {sug}
                            </button>
                         ))}
                      </div>
                   )}
                   {messages.map((m, i) => (
                      <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                         <div className={`max-w-[85%] md:max-w-[80%] p-4 md:p-5 rounded-2xl text-[11px] md:text-xs font-medium leading-[1.6] ${m.role === 'user' ? 'bg-[#081226] text-white rounded-tr-none shadow-xl' : 'bg-slate-100 text-slate-800 rounded-tl-none'}`}>
                            {m.text}
                         </div>
                      </div>
                   ))}
                   {loading && (
                      <div className="flex justify-start">
                         <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none">
                            <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-8 h-2 bg-slate-300 rounded-full"></motion.div>
                         </div>
                      </div>
                   )}
                </div>

                <div className="p-8 border-t border-slate-50 flex gap-4">
                   <input 
                      type="text" 
                      placeholder="Fale comigo..."
                      className="flex-grow bg-slate-50 rounded-2xl py-4 px-6 text-sm font-bold focus:outline-none focus:ring-2 ring-gold/20"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && sendMessage()}
                   />
                   <button 
                      onClick={sendMessage}
                      className="w-14 h-14 gold-bg text-slate-950 rounded-2xl flex items-center justify-center shadow-xl hover:brightness-110 active:scale-95 transition-all"
                   >
                      <Plus className="rotate-45" size={24}/>
                   </button>
                </div>
             </motion.div>
          </div>
        )}
    </AnimatePresence>
  );
};

// Helpers
function formatPrice(p: number) {
  return p.toLocaleString('pt-AO', { style: 'currency', currency: 'AOA', minimumFractionDigits: 0 }).replace('AOA', 'KZ').replace('Kz', 'kz');
}

// Custom CSS helper classes if needed can be added here or in index.css
// But for now let's keep it purely tailwind where possible.
// Note: gold-text was used in the design spec
const goldText = "text-[#D4AF37]";
const goldBg = "bg-[#D4AF37]";
