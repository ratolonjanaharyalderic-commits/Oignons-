import React, { useState, useEffect } from 'react';
import { 
  CloudRain, 
  Sun, 
  Sprout, 
  AlertTriangle, 
  Calendar, 
  Info, 
  MapPin, 
  Wind, 
  Thermometer, 
  Droplets,
  Loader2,
  ChevronRight,
  TrendingDown,
  Waves
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzePlantingWindow, getLiveWeatherData } from './services/geminiService';
import { WeatherData, AnalysisResult } from './types';

// Mock weather generator for Mampikony (as fallback)
const generateMockData = (): { history: WeatherData[], forecast: WeatherData[] } => {
  const history: WeatherData[] = [];
  const forecast: WeatherData[] = [];
  const now = new Date();

  for (let i = 14; i > 0; i--) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    history.push({
      date: d.toLocaleDateString('fr-FR'),
      temp: 28 + Math.random() * 5,
      humidity: 70 + Math.random() * 20,
      rainProbability: i > 7 ? 60 + Math.random() * 30 : 20 + Math.random() * 20,
      condition: i > 7 ? 'Orageux' : 'Partiellement nuageux'
    });
  }

  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(now.getDate() + i);
    forecast.push({
      date: d.toLocaleDateString('fr-FR'),
      temp: 30 + Math.random() * 4,
      humidity: 60 - i * 5,
      rainProbability: Math.max(0, 15 - i * 3),
      condition: i < 3 ? 'Beau temps' : 'Ensoleillé'
    });
  }

  return { history, forecast };
};

const translations = {
  fr: {
    title: "OignonPrécis",
    subtitle: "Optimisation de la culture de l'oignon",
    season: "Transition Saison Sèche",
    status: "Statut Actuel",
    loading: "Chargement...",
    loadingAnalysis: "Analyse satellite des données météorologiques en cours...",
    temp: "Température Moyenne",
    humidity: "Humidité du Sol",
    rainProb: "Probabilité Pluie (7j)",
    risks: "Risques identifiés",
    expertTip: "Conseil Expert",
    aiTip: "L'analyse spectrale indique une fin définitive des précipitations à Mampikony bientôt. Préparez vos pépinières.",
    reload: "Relancer l'IA",
    dateTitle: "Date Idéale de Plantation Estimée",
    calculating: "Calcul de la fenêtre de plantation optimale...",
    modelNote: "Selon les modèles climatiques, la fin définitive des précipitations significatives à Mampikony est prévue dans 8 jours.",
    calendarTitle: "Calendrier de Transition (Prévisions Mai)",
    rainRisk: "Risque Pluie",
    favorable: "Période Favorable",
    liveData: "Données en temps réel",
    mockData: "Simulation locale",
    alert: "Alerte Intempérie",
    critMessage: "Attention : Conditions critiques détectées. La plantation est fortement déconseillée.",
    year: "2024"
  },
  mg: {
    title: "OignonPrécis",
    subtitle: "Fanatsarana ny fambolena tongolo",
    season: "Fiovan'ny vanim-potoana",
    status: "Toe-javatra ankehitriny",
    loading: "eo am-pikarohana...",
    loadingAnalysis: "Famakafakana ny toetry ny andro ankehitriny...",
    temp: "Maripana antonony",
    humidity: "Hamandoan'ny tany",
    rainProb: "Herin'ny orana (7 andro)",
    risks: "Ireo loza mety hitranga",
    expertTip: "Torohevitry ny matihanina",
    aiTip: "Hita amin'ny fanadihadiana fa efa hifarana ny orana eto Mampikony. Afaka manomana ny ketsa ianareo.",
    reload: "Avereno ny fanadihadiana",
    dateTitle: "Daty tsara indrindra hambolena",
    calculating: "Mikajy ny fotoana tena mety hambolena...",
    modelNote: "Araka ny vinavina, hifarana afaka 8 andro ny orana eto Mampikony.",
    calendarTitle: "Kalandrin'ny toetry ny andro (Mey)",
    rainRisk: "Atahorana ny orana",
    favorable: "Fotoana tena tsara",
    liveData: "Datas ankehitriny",
    mockData: "Simulation eo an-toerana",
    alert: "Filazana loza (Orana)",
    critMessage: "Mitandrema : Misy loza mitatao. Tsy mety ny mamboly amin'izao fotoana izao.",
    year: "2024"
  }
};

export default function App() {
  const [lang, setLang] = useState<'fr' | 'mg'>('fr');
  const [data, setData] = useState(generateMockData());
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [isLive, setIsLive] = useState(false);
  
  const t = translations[lang];
  const currentDay = data.forecast[0];
  const highRainDays = data.forecast.filter(day => day.rainProbability > 70);

  useEffect(() => {
    initApp();
  }, [lang]);

  useEffect(() => {
    if (highRainDays.length > 0 && !loading) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.volume = 0.3;
      audio.play().catch(e => console.log("Audio autoplay blocked or failed:", e));
    }
  }, [highRainDays.length, loading]);

  const initApp = async () => {
    setLoading(true);
    try {
      const liveData = await getLiveWeatherData();
      if (liveData && liveData.forecast?.length > 0) {
        setData(liveData);
        setIsLive(true);
        const res = await analyzePlantingWindow(liveData.history, liveData.forecast, lang);
        setAnalysis(res);
      } else {
        throw new Error("Invalid live data");
      }
    } catch (error) {
      console.warn("Using mock data due to error:", error);
      const res = await analyzePlantingWindow(data.history, data.forecast, lang);
      setAnalysis(res);
    }
    setLoading(false);
  };

  const handleAnalysis = async () => {
    setLoading(true);
    try {
      const liveData = await getLiveWeatherData();
      setData(liveData);
      setIsLive(true);
      const res = await analyzePlantingWindow(liveData.history, liveData.forecast, lang);
      setAnalysis(res);
    } catch (e) {
      const res = await analyzePlantingWindow(data.history, data.forecast, lang);
      setAnalysis(res);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-theo-bg text-theo-ink flex flex-col border-[12px] border-theo-red">
      {/* Header */}
      <header className="h-20 border-b border-theo-line flex items-center justify-between px-10 bg-white shrink-0">
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-theo-red uppercase">
              Mampikony <span className="font-light text-theo-muted">| {t.title}</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-theo-muted font-semibold">{t.subtitle}</p>
          </div>
          
          <div className="flex bg-theo-alt-bg p-1 rounded-lg border border-theo-line">
            <button 
              onClick={() => setLang('fr')}
              className={`px-3 py-1 text-[10px] font-bold rounded ${lang === 'fr' ? 'bg-theo-red text-white' : 'text-theo-muted hover:text-theo-ink'}`}
            >
              FR
            </button>
            <button 
              onClick={() => setLang('mg')}
              className={`px-3 py-1 text-[10px] font-bold rounded ${lang === 'mg' ? 'bg-theo-red text-white' : 'text-theo-muted hover:text-theo-ink'}`}
            >
              MG
            </button>
          </div>
        </div>
        <div className="hidden md:flex gap-8">
          <div className="text-right">
            <p className="text-xs font-bold uppercase">{new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'mg-MG', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <div className="flex items-center justify-end gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full animate-pulse ${isLive ? 'bg-green-500' : 'bg-orange-500'}`} />
              <p className="text-[10px] text-theo-muted uppercase font-bold tracking-tight">
                {isLive ? t.liveData : t.mockData}
              </p>
            </div>
          </div>
          <div className="w-10 h-10 bg-theo-red rounded-full flex items-center justify-center text-white">
            <MapPin size={20} />
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-0 overflow-auto md:overflow-hidden">
        {highRainDays.length > 0 && (
          <div className="col-span-full bg-theo-red text-white py-2 px-10 flex items-center justify-between overflow-hidden relative group">
            <div className="flex items-center gap-4 animate-pulse">
              <AlertTriangle className="shrink-0" />
              <span className="font-bold uppercase tracking-widest text-xs">
                {t.alert} : Probabilité de pluie {">"} 70% pour {highRainDays.map(d => d.date.split('/')[0]).join(', ')} {lang === 'fr' ? 'Mai' : 'Mey'}
              </span>
            </div>
          </div>
        )}
        
        {/* Sidebar */}
        <section className="col-span-1 md:col-span-4 border-r border-theo-line p-8 flex flex-col justify-between bg-white md:h-full">
          <div>
            <div className="mb-8">
              <span className="text-[10px] font-bold text-theo-green uppercase tracking-widest">{t.status}</span>
              <h2 className="text-4xl serif italic mt-1 leading-tight">
                {loading ? t.loading : analysis?.recommendation || t.loading}
              </h2>
              <div className="mt-4 p-4 bg-theo-alt-bg rounded border border-theo-line/30">
                <p className="text-sm text-[#736357] leading-relaxed">
                  {loading ? t.loadingAnalysis : analysis?.details}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <SidebarMetric label={t.temp} value={`${currentDay.temp.toFixed(1)}°C`} progress={currentDay.temp / 40 * 100} color="bg-theo-red" />
              <SidebarMetric label={t.humidity} value={`${currentDay.humidity.toFixed(0)}%`} progress={currentDay.humidity} color="bg-theo-green" />
              <SidebarMetric label={t.rainProb} value={`${currentDay.rainProbability.toFixed(0)}%`} progress={currentDay.rainProbability} color={highRainDays.length > 0 ? "bg-theo-red animate-pulse" : "bg-theo-red"} />
            </div>

            {highRainDays.length > 0 && (
              <div className="mt-4 p-4 border border-theo-red/30 bg-theo-red/5 rounded flex items-center gap-3">
                <CloudRain className="text-theo-red" />
                <p className="text-[10px] font-bold text-theo-red uppercase leading-tight italic">
                  {t.critMessage}
                </p>
              </div>
            )}

            {analysis?.risks && (
              <div className="mt-8">
                <span className="text-[10px] font-bold text-theo-red uppercase tracking-widest block mb-3">{t.risks}</span>
                <div className="flex flex-wrap gap-2">
                  {analysis.risks.map((risk, idx) => (
                    <span key={idx} className="bg-theo-alt-bg border border-theo-line px-2 py-1 rounded text-[10px] text-theo-ink flex items-center gap-1 font-medium">
                      <AlertTriangle size={10} className="text-theo-red" />
                      {risk}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-theo-red text-white p-6 rounded-lg mt-8 md:mt-0">
            <p className="text-[10px] uppercase tracking-widest opacity-70">{t.expertTip}</p>
            <p className="text-sm italic mt-2">
              "{t.aiTip}"
            </p>
            <button 
              onClick={handleAnalysis}
              className="mt-4 text-[10px] uppercase tracking-widest font-bold border border-white/30 px-3 py-1 rounded hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              {loading ? t.loading : t.reload} <ChevronRight size={10} />
            </button>
          </div>
        </section>

        {/* Main Content Area */}
        <section className="col-span-1 md:col-span-8 flex flex-col md:h-full bg-theo-alt-bg">
          {/* Estimated Date Centerpiece */}
          <div className="flex-1 border-b border-theo-line p-10 flex flex-col justify-center items-center text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-5">
              <Sprout size={300} strokeWidth={0.5} />
            </div>
            
            <div className="mb-4 inline-block px-4 py-1 border border-theo-red text-theo-red text-[10px] font-bold uppercase tracking-[0.2em] relative z-10">
              {t.dateTitle}
            </div>
            
            <div className="text-[100px] lg:text-[140px] serif leading-none text-theo-ink flex items-baseline relative z-10">
              {loading ? "--" : (analysis?.suggestedDate ? analysis.suggestedDate.split(' ')[0] : "26")} 
              <span className="text-3xl lg:text-5xl ml-4 font-sans uppercase font-light tracking-tighter">
                {analysis?.suggestedDate ? analysis.suggestedDate.split(' ').slice(1).join(' ') : (lang === 'fr' ? `Mai ${t.year}` : `Mey ${t.year}`)}
              </span>
            </div>
            
            <p className="text-sm text-theo-muted max-w-md mx-auto mt-6 italic relative z-10">
              {loading 
                ? t.calculating 
                : t.modelNote}
            </p>
          </div>

          {/* Forecast Grid */}
          <div className="flex flex-col border-t border-theo-line bg-white">
            <div className="p-6 border-b border-theo-line flex flex-col md:flex-row justify-between items-center gap-4">
              <h3 className="text-xs font-bold uppercase tracking-widest">{t.calendarTitle}</h3>
              <div className="flex gap-4 text-[10px] font-semibold">
                <span className="flex items-center gap-1"><div className="w-2 h-2 bg-theo-red"></div> {t.rainRisk}</span>
                <span className="flex items-center gap-1"><div className="w-2 h-2 bg-theo-green"></div> {t.favorable}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-7 h-48 md:h-64">
              {data.forecast.map((day, i) => {
                const isFavorable = day.rainProbability < 10 && i >= 4;
                const rainLevel = (day.rainProbability / 100) * 100;
                return (
                  <div key={i} className={`border-r border-theo-line flex flex-col justify-between items-center p-4 transition-all ${isFavorable ? 'bg-[#F1F5EF] ring-2 ring-inset ring-theo-green' : 'bg-white'} ${i > 3 && !isFavorable ? 'opacity-70' : ''}`}>
                    <span className={`text-[10px] font-bold ${isFavorable ? 'text-theo-green' : 'text-theo-muted'}`}>{day.date.split('/')[0]} {lang === 'fr' ? 'MAI' : 'MEY'}</span>
                    
                    <div className="flex-1 w-1 bg-theo-line/20 relative mx-auto my-4 overflow-hidden rounded-full">
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(5, isFavorable ? 80 : rainLevel)}%` }}
                        className={`absolute bottom-0 left-0 right-0 ${isFavorable ? 'bg-theo-green' : 'bg-theo-red'}`}
                      />
                    </div>
                    
                    <span className={`text-[10px] font-mono ${isFavorable ? 'font-bold' : ''}`}>
                      {isFavorable ? (lang === 'fr' ? 'SEC' : 'MAINY') : `${day.rainProbability.toFixed(0)}%`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function SidebarMetric({ label, value, progress, color }: { label: string, value: string, progress: number, color: string }) {
  return (
    <div className="flex justify-between items-end border-b border-theo-light-line pb-2 group">
      <div>
        <p className="text-[10px] uppercase text-theo-muted group-hover:text-theo-ink transition-colors">{label}</p>
        <p className="text-xl mono">{value}</p>
      </div>
      <div className="w-24 h-1 bg-theo-light-line overflow-hidden rounded-full">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className={`${color} h-full`}
        />
      </div>
    </div>
  );
}

function WeatherInfo({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="bg-gray-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-3">
        {icon}
      </div>
      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">{label}</p>
      <p className="text-xl font-bold text-earth-brown">{value}</p>
    </div>
  );
}

function CheckCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function AlertCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
