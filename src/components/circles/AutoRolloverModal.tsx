import React, { useState } from 'react';
import { Award, Sparkles, X, ArrowRight, RefreshCw, TrendingUp, Layers, Coffee } from 'lucide-react';
import { Circle } from '../../types';

interface Props {
  circle: Circle;
  onSelectOption: (option: string) => void;
  onClose: () => void;
}

export const AutoRolloverModal: React.FC<Props> = ({ circle, onSelectOption, onClose }) => {
  const [selected, setSelected] = useState<string>('next_circle');

  const options = [
    {
      id: 'next_circle',
      title: `Join the Next Circle (${circle.nextCircleName || 'Circle #2'})`,
      desc: 'Seamlessly transition into the next scheduled rotation with your trusted group.',
      icon: RefreshCw,
      badge: 'Recommended'
    },
    {
      id: 'increase_contribution',
      title: 'Increase My Contribution',
      desc: 'Upgrade your contribution amount (e.g., from £100 to £250) for a larger Hand payout.',
      icon: TrendingUp
    },
    {
      id: 'change_size',
      title: 'Change Circle Size',
      desc: 'Switch to a 5, 10, 15, 20, or 25 member circle schedule.',
      icon: Layers
    },
    {
      id: 'different_category',
      title: 'Join a Different Category',
      desc: 'Explore Business Builders, Emergency Fund, Home Improvements, or Christmas Savings.',
      icon: Sparkles
    },
    {
      id: 'take_break',
      title: 'Take a Break',
      desc: 'Pause savings rotations temporarily. You can rejoin whenever you are ready.',
      icon: Coffee
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-emerald-950 text-white p-6 flex items-center justify-between shrink-0 border-b border-emerald-900 text-center">
          <div className="w-full space-y-2">
            <div className="w-12 h-12 bg-amber-500 text-slate-950 rounded-full flex items-center justify-center mx-auto shadow-lg">
              <Award className="w-7 h-7" />
            </div>
            <h3 className="font-serif font-bold text-2xl text-amber-400">Congratulations!</h3>
            <p className="text-emerald-200 text-xs max-w-xs mx-auto">
              Your circle <strong className="text-white">{circle.circleName}</strong> has been successfully completed!
            </p>
          </div>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 hover:bg-emerald-900 rounded-lg text-emerald-200 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-slate-900 text-xs">
          <p className="font-serif font-bold text-slate-900 text-sm text-center">
            What would you like to do next?
          </p>

          <div className="space-y-2.5">
            {options.map((opt) => {
              const Icon = opt.icon;
              const isSelected = selected === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelected(opt.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left transition flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-50/90 ring-2 ring-emerald-700 text-emerald-950 font-bold'
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${isSelected ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-xs font-bold text-slate-900">{opt.title}</span>
                      {opt.badge && (
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-bold rounded-full text-[9px]">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-normal">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              onSelectOption(selected);
              onClose();
            }}
            className="w-full py-3.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            Confirm Next Action <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
