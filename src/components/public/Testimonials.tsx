import React from 'react';
import { Quote, Star, Users, MapPin } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const stories = [
    {
      name: 'Aisha O.',
      location: 'Brixton, London',
      role: 'Circle Organiser (10 Members)',
      text: 'Managing our family Pardner circle used to involve constant text messages and paper notebooks. With Pardner Circle UK, everyone receives automatic 48-hour reminders and can view their rotation position anytime. It has brought complete peace of mind!',
      rating: 5
    },
    {
      name: 'Marcus C.',
      location: 'Handsworth, Birmingham',
      role: 'Member (Healthcare Staff)',
      text: 'Being able to download formal payment receipts and see exact hand payout dates made planning for my home renovation effortless. The software is super clean and respectful of traditional community values.',
      rating: 5
    },
    {
      name: 'Kofi M.',
      location: 'Moss Side, Manchester',
      role: 'Circle Member (Monthly Savings)',
      text: 'I love that this isn’t a bank or investment scheme with confusing interest. It’s simply our trusted group keeping pristine digital records of our own money.',
      rating: 5
    }
  ];

  return (
    <section className="py-16 bg-white text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            Community Voices
          </span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">
            Trusted by UK Groups Nationwide
          </h2>
          <p className="text-slate-600 text-sm">
            Read stories from group organisers and members in London, Birmingham, Manchester, and Leeds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stories.map((story, i) => (
            <div 
              key={i}
              className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-amber-500">
                  <div className="flex gap-1">
                    {[...Array(story.rating)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-slate-300" />
                </div>
                <p className="text-slate-700 text-xs leading-relaxed italic">
                  "{story.text}"
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-900">{story.name}</h4>
                  <span className="text-[11px] text-slate-500 block">{story.role}</span>
                </div>
                <span className="flex items-center gap-1 text-[11px] text-emerald-800 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" /> {story.location}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
