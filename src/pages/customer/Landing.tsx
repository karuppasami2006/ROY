import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export const Landing = () => {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState<'veg' | 'non-veg' | null>(null);

  const handleSelection = (type: string) => {
    navigate(`/restaurants?type=${type}`);
  };

  // Diagonal split points
  const baseTop = 55;
  const baseBottom = 45;
  const offset = 8;

  const getVegPath = () => {
    let top = baseTop;
    let bottom = baseBottom;
    if (hovered === 'veg') {
      top += offset;
      bottom += offset;
    } else if (hovered === 'non-veg') {
      top -= offset;
      bottom -= offset;
    }
    return `polygon(0 0, ${top}% 0, ${bottom}% 100%, 0 100%)`;
  };

  const getNonVegPath = () => {
    let top = baseTop;
    let bottom = baseBottom;
    if (hovered === 'veg') {
      top += offset;
      bottom += offset;
    } else if (hovered === 'non-veg') {
      top -= offset;
      bottom -= offset;
    }
    return `polygon(${top}% 0, 100% 0, 100% 100%, ${bottom}% 100%)`;
  };

  return (
    <div className="h-screen w-full relative overflow-hidden bg-slate-950">
      {/* Veg Section */}
      <motion.div
        animate={{ clipPath: getVegPath() }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={() => setHovered('veg')}
        onMouseLeave={() => setHovered(null)}
        onClick={() => handleSelection('Veg')}
        className="absolute inset-0 z-10 cursor-pointer group overflow-hidden"
      >
        <img
          src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80"
          alt="Veg"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-emerald-950/50 group-hover:bg-emerald-950/30 transition-colors duration-500" />
        <div className="absolute inset-0 flex items-center justify-center pr-[25%] md:pr-[30%]">
          <div className="text-center">
            <motion.h2 
              animate={{ scale: hovered === 'veg' ? 1.1 : 1 }}
              className="text-5xl md:text-8xl font-black text-white tracking-tighter drop-shadow-2xl transform -rotate-6 group-hover:rotate-0 transition-all duration-500"
            >
              VEG
            </motion.h2>
            <p className="text-white font-bold mt-6 tracking-[0.4em] text-xs md:text-sm opacity-0 group-hover:opacity-100 transition-all duration-500 uppercase translate-y-4 group-hover:translate-y-0">
              Pure Vegetarian Delights
            </p>
          </div>
        </div>
      </motion.div>

      {/* Non-Veg Section */}
      <motion.div
        animate={{ clipPath: getNonVegPath() }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={() => setHovered('non-veg')}
        onMouseLeave={() => setHovered(null)}
        onClick={() => handleSelection('Non-Veg')}
        className="absolute inset-0 z-10 cursor-pointer group overflow-hidden"
      >
        <img
          src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80"
          alt="Non-Veg"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-rose-950/50 group-hover:bg-rose-950/30 transition-colors duration-500" />
        <div className="absolute inset-0 flex items-center justify-center pl-[25%] md:pl-[30%]">
          <div className="text-center">
            <motion.h2 
              animate={{ scale: hovered === 'non-veg' ? 1.1 : 1 }}
              className="text-5xl md:text-8xl font-black text-white tracking-tighter drop-shadow-2xl transform rotate-6 group-hover:rotate-0 transition-all duration-500"
            >
              NON-VEG
            </motion.h2>
            <p className="text-white font-bold mt-6 tracking-[0.4em] text-xs md:text-sm opacity-0 group-hover:opacity-100 transition-all duration-500 uppercase translate-y-4 group-hover:translate-y-0">
              Exquisite Multi-Cuisine
            </p>
          </div>
        </div>
      </motion.div>

      {/* Branding Overlay */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 text-center pointer-events-none">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-white tracking-[0.2em] uppercase drop-shadow-2xl">
            THE ROY
          </h1>
          <div className="h-px w-20 mx-auto my-4" style={{ background: 'linear-gradient(to right, transparent, #C9A66B, transparent)' }} />
          <p className="text-white/80 text-xs md:text-sm font-medium tracking-[0.4em] uppercase">
            Fine Dine Restaurant
          </p>
        </motion.div>
      </div>

      {/* Diagonal Line */}
      <motion.div 
        animate={{ 
          left: hovered === 'veg' ? `${baseTop + offset}%` : hovered === 'non-veg' ? `${baseTop - offset}%` : `${baseTop}%`,
          right: hovered === 'veg' ? `${100 - (baseBottom + offset)}%` : hovered === 'non-veg' ? `${100 - (baseBottom - offset)}%` : `${100 - baseBottom}%`,
        }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-0 bottom-0 z-20 pointer-events-none hidden md:block"
        style={{ 
          background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.4), transparent)',
          width: '1px',
          transform: 'translateX(-50%)',
          clipPath: 'inherit' // This won't work easily, I'll just use a simple line or skip it if it's too complex
        }}
      />
      
      {/* Better Diagonal Line implementation */}
      <div className="absolute inset-0 z-20 pointer-events-none hidden md:block">
        <motion.div
          animate={{ clipPath: getVegPath() }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full border-r border-white/20"
        />
      </div>
    </div>
  );
};

