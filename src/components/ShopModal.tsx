import React, { useState } from 'react';
import { X, ShoppingBag, Award, Coins, Sparkles, Check, TrendingUp, Scissors, Rocket, Gem, Shirt, Flame, Zap, Crown, CloudRain, Palette } from 'lucide-react';
import { GameMode, ShopItem, UserSaveData } from '../types/game';
import { SHOP_ITEMS } from '../data/shopItems';
import { sound } from '../utils/audio';

interface ShopModalProps { setGameMode: (mode: GameMode) => void; saveData: UserSaveData; updateSaveData: (u: (p: UserSaveData) => UserSaveData) => void; }

export const ShopModal: React.FC<ShopModalProps> = ({ setGameMode, saveData, updateSaveData }) => {
  const [tab, setTab] = useState<'suit' | 'skis' | 'spray'>('suit');
  const items = SHOP_ITEMS.filter(i => i.category === tab);

  const icon = (n: string) => {
    const c = "w-7 h-7";
    switch (n) {
      case 'Shirt': return <Shirt className={`${c} text-sky-400`} />;
      case 'Flame': return <Flame className={`${c} text-rose-500`} />;
      case 'Zap': return <Zap className={`${c} text-purple-400`} />;
      case 'Crown': return <Crown className={`${c} text-amber-400`} />;
      case 'TrendingUp': return <TrendingUp className={`${c} text-slate-200`} />;
      case 'Scissors': return <Scissors className={`${c} text-emerald-400`} />;
      case 'Rocket': return <Rocket className={`${c} text-orange-400`} />;
      case 'Gem': return <Gem className={`${c} text-cyan-400`} />;
      case 'CloudRain': return <CloudRain className={`${c} text-slate-300`} />;
      case 'Sparkles': return <Sparkles className={`${c} text-sky-400`} />;
      case 'Palette': return <Palette className={`${c} text-pink-400`} />;
      default: return <Sparkles className={`${c} text-amber-400`} />;
    }
  };

  const equipped = (it: ShopItem) => {
    if (it.category === 'suit') return saveData.equippedSuit === it.id;
    if (it.category === 'skis') return saveData.equippedSkis === it.id;
    return saveData.equippedSpray === it.id;
  };
  const unlocked = (it: ShopItem) => it.unlocked || saveData.purchasedItems.includes(it.id);

  const act = (it: ShopItem) => {
    if (unlocked(it)) {
      sound.playClick();
      updateSaveData(p => {
        const k = it.category === 'suit' ? 'equippedSuit' : it.category === 'skis' ? 'equippedSkis' : 'equippedSpray';
        return { ...p, [k]: it.id };
      });
    } else if (saveData.coins >= it.price) {
      sound.playCoin();
      updateSaveData(p => {
        const k = it.category === 'suit' ? 'equippedSuit' : it.category === 'skis' ? 'equippedSkis' : 'equippedSpray';
        return { ...p, coins: p.coins - it.price, purchasedItems: [...p.purchasedItems, it.id], [k]: it.id };
      });
    } else {
      sound.playGateMiss();
    }
  };

  const tabLabels = { suit: 'Combinaisons', skis: 'Skis & Carres', spray: 'Traînées de Neige' };
  const tabColors = { suit: 'sky', skis: 'emerald', spray: 'purple' };

  return (
    <div className="min-h-screen pt-20 pb-12 px-3 sm:px-8 max-w-6xl mx-auto flex flex-col">
      <div className="flex items-center justify-between mb-6 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center shadow-lg"><ShoppingBag className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">GARAGE DU SKIEUR</h1>
            <p className="text-sm text-sky-400 font-semibold">Améliorez Combinaison, Skis & Traînées</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-2 rounded-2xl border border-amber-500/30">
            <Coins className="w-5 h-5 text-amber-400" />
            <span className="font-black text-amber-400 text-lg">{saveData.coins.toLocaleString()}</span>
          </div>
          <button onClick={() => { sound.playClick(); setGameMode('menu'); }}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex gap-3 mb-6 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800 self-start">
        {(['suit', 'skis', 'spray'] as const).map(t => (
          <button key={t} onClick={() => { sound.playClick(); setTab(t); }}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all ${tab === t ? `bg-${tabColors[t]}-600 text-white shadow-lg` : 'text-slate-400 hover:text-slate-200'}`}>
            {t === 'suit' ? <Award className="w-3.5 h-3.5" /> : t === 'skis' ? <Scissors className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{tabLabels[t]}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1">
        {items.map(it => {
          const eq = equipped(it);
          const ul = unlocked(it);
          const afford = saveData.coins >= it.price;
          return (
            <div key={it.id} className={`group relative rounded-2xl border-2 p-5 sm:p-7 flex flex-col justify-between transition-all duration-300 ${eq ? 'bg-gradient-to-b from-sky-950/60 to-slate-900 border-sky-400 shadow-xl shadow-sky-500/10' : ul ? 'bg-slate-900 border-slate-800 hover:border-slate-700' : 'bg-slate-950/80 border-slate-900'}`}>
              {eq && <div className="absolute top-3 right-3 bg-sky-500 text-slate-950 font-black text-[11px] px-2.5 py-0.5 rounded-full uppercase tracking-widest shadow-md flex items-center gap-0.5"><Check className="w-2.5 h-2.5 stroke-[3]" />Équipé</div>}
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner relative overflow-hidden">
                    <div className="absolute inset-0 opacity-20" style={{ background: it.previewColor }} />
                    {icon(it.icon)}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white mb-0.5">{it.name}</h2>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Couleur:</span>
                      <span className="w-3 h-3 rounded-full border border-white/40 inline-block" style={{ background: it.previewColor }} />
                    </div>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-4 min-h-[36px]">{it.description}</p>
                {it.statsBonus && (
                  <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl mb-5 space-y-1.5 text-[11px] font-mono">
                    <span className="text-[11px] font-black uppercase text-sky-400 tracking-wider block mb-0.5">Bonus Performance</span>
                    {it.statsBonus.topSpeed && <div className="flex justify-between text-slate-200"><span>Vitesse max</span><span className="text-emerald-400 font-bold">+{((it.statsBonus.topSpeed - 1) * 100).toFixed(0)}%</span></div>}
                    {it.statsBonus.turnHandling && <div className="flex justify-between text-slate-200"><span>Précision virages</span><span className="text-emerald-400 font-bold">+{((it.statsBonus.turnHandling - 1) * 100).toFixed(0)}%</span></div>}
                    {it.statsBonus.acceleration && <div className="flex justify-between text-slate-200"><span>Accélération</span><span className="text-emerald-400 font-bold">+{((it.statsBonus.acceleration - 1) * 100).toFixed(0)}%</span></div>}
                    {it.statsBonus.boostPower && <div className="flex justify-between text-slate-200"><span>Puissance boost</span><span className="text-emerald-400 font-bold">+{((it.statsBonus.boostPower - 1) * 100).toFixed(0)}%</span></div>}
                  </div>
                )}
              </div>
              <div>
                {eq ? (
                  <button disabled className="w-full py-2.5 rounded-xl bg-sky-950 border border-sky-400/40 text-sky-300 font-black text-sm opacity-80 cursor-default">Équipé</button>
                ) : ul ? (
                  <button onClick={() => act(it)} className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer">Équiper</button>
                ) : (
                  <button onClick={() => act(it)} className={`w-full py-2.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 transition-all ${afford ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer shadow-lg shadow-amber-500/20' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}>
                    <Coins className="w-3.5 h-3.5 fill-current" /><span>Acheter {it.price} pièces</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
