import React, { useState, useEffect } from 'react';
import { Quote, Star, MapPin, ChevronLeft, ChevronRight, Pause, Play, Sparkles, CheckCircle2 } from 'lucide-react';

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  location: string;
  cityBadge: string;
  avatarUrl: string;
  quote: string;
  rating: number;
  circleType: string;
}

export const Testimonials: React.FC = () => {
  const testimonials: TestimonialItem[] = [
    {
      id: 't1',
      name: 'Aisha Okonkwo',
      role: 'Circle Organiser (10 Members)',
      location: 'Brixton, London',
      cityBadge: 'Brixton, London 🇬🇧',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      quote: 'Managing our family Pardner circle used to involve constant text messages and paper notebooks. With Pardner Circle UK, everyone receives automatic 48-hour reminders and can view their rotation position anytime. It has brought complete peace of mind!',
      rating: 5,
      circleType: 'Pardner Savings Circle',
    },
    {
      id: 't2',
      name: 'Marcus Campbell',
      role: 'Member (Healthcare Staff)',
      location: 'Handsworth, Birmingham',
      cityBadge: 'Handsworth, Birmingham 🇬🇧',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      quote: 'Being able to download formal payment receipts and see exact hand payout dates made planning for my home renovation effortless. The software is super clean and respectful of traditional community values.',
      rating: 5,
      circleType: 'Susu Savings Circle',
    },
    {
      id: 't3',
      name: 'Kofi Mensah',
      role: 'Circle Member (Monthly Savings)',
      location: 'Moss Side, Manchester',
      cityBadge: 'Moss Side, Manchester 🇬🇧',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      quote: 'I love that this isn’t a bank or investment scheme with confusing interest. It’s simply our trusted group keeping pristine digital records of our own money. Highly recommend to any community circle.',
      rating: 5,
      circleType: 'Rotating Committee',
    },
    {
      id: 't4',
      name: 'Grace Taylor',
      role: 'Circle Organiser (8 Members)',
      location: 'Harehills, Leeds',
      cityBadge: 'Harehills, Leeds 🇬🇧',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      quote: 'Our church group has operated a savings circle for over 15 years. Bringing it online with Pardner Circle UK gave us digital audit receipts and encrypted compliance logs without changing our traditional rules.',
      rating: 5,
      circleType: 'Church Partner Group',
    },
    {
      id: 't5',
      name: 'Devon Wright',
      role: 'Circle Member (Business Fund)',
      location: 'Peckham, London',
      cityBadge: 'Peckham, London 🇬🇧',
      avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80',
      quote: 'Receiving my £2,000 lump sum hand right on schedule helped me launch my shop expansion without taking high-interest commercial bank loans. Complete transparency from day one.',
      rating: 5,
      circleType: 'Enterprise Tontine',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Autoplay functionality
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPlaying, testimonials.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const activeItem = testimonials[currentIndex];

  return (
    <section className="py-16 bg-white text-slate-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-3.5 py-1 rounded-full border border-amber-200 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Community Voices
          </span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">
            Trusted by UK Groups Nationwide
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Read authentic stories from group organisers and members in London, Birmingham, Manchester, and Leeds who manage their savings circles with complete peace of mind.
          </p>
        </div>

        {/* Carousel UI Container */}
        <div className="max-w-4xl mx-auto relative">
          
          {/* Main Active Testimonial Card */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-xl transition-all duration-500 relative overflow-hidden">
            {/* Background Accent SVG */}
            <div className="absolute -right-8 -bottom-8 opacity-10 text-amber-400">
              <Quote className="w-48 h-48" />
            </div>

            <div className="relative z-10 space-y-6">
              
              {/* Header inside card */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold border border-emerald-500/30">
                    {activeItem.circleType}
                  </span>
                  <span className="px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-bold border border-amber-500/30 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" /> {activeItem.cityBadge}
                  </span>
                </div>

                {/* Star Rating */}
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(activeItem.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>

              {/* Quote Text */}
              <p className="text-slate-200 text-base sm:text-xl font-serif leading-relaxed italic">
                "{activeItem.quote}"
              </p>

              {/* User Profile Footer */}
              <div className="pt-2 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <img
                    src={activeItem.avatarUrl}
                    alt={activeItem.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-amber-400 shadow-md"
                  />
                  <div>
                    <h4 className="font-bold text-white text-base font-serif">{activeItem.name}</h4>
                    <span className="text-xs text-slate-400 block">{activeItem.role}</span>
                  </div>
                </div>

                <span className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Verified Member
                </span>
              </div>

            </div>
          </div>

          {/* Carousel Controls */}
          <div className="mt-6 flex items-center justify-between">
            {/* Indicator Dots */}
            <div className="flex items-center gap-2">
              {testimonials.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    currentIndex === idx
                      ? 'w-8 bg-emerald-800'
                      : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

            {/* Previous / Next / Pause Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                title={isPlaying ? 'Pause Auto-Play' : 'Start Auto-Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handlePrev}
                className="p-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-amber-400 transition cursor-pointer shadow-sm"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="p-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-amber-400 transition cursor-pointer shadow-sm"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
