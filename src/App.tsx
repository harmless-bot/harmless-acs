import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Shield, ShieldAlert, Cpu, Lock, Unlock, Activity, Check, Network, AlertTriangle } from 'lucide-react';
import { gcd, modInverse, modPow, generateSmallPrimes, naiveFactorize } from './crypto/rsa';

const SMALL_PRIMES = generateSmallPrimes(200).filter(p => p > 10);

const AnimatedNumber = ({ value }: { value: number | string }) => {
  return (
    <motion.span 
      key={value}
      initial={{ opacity: 0, y: -20, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ type: "spring" as any, stiffness: 300, damping: 20 }}
      className="inline-block"
    >
      {value}
    </motion.span>
  );
};

const App = () => {
  const [p, setP] = useState<number>(61);
  const [q, setQ] = useState<number>(53);
  const [e, setE] = useState<number>(17);
  
  const [message, setMessage] = useState<string>('65');
  const [attackResult, setAttackResult] = useState<{p: number, q: number} | null>(null);
  const [isAttacking, setIsAttacking] = useState(false);

  const n = useMemo(() => p * q, [p, q]);
  const phi = useMemo(() => (p - 1) * (q - 1), [p, q]);
  
  const isValidE = useMemo(() => gcd(e, phi) === 1, [e, phi]);
  const d = useMemo(() => isValidE ? modInverse(e, phi) : null, [e, phi, isValidE]);

  const ciphertext = useMemo(() => {
    try {
      const m = BigInt(message);
      if (m >= BigInt(n)) return null;
      return modPow(m, BigInt(e), BigInt(n));
    } catch { return null; }
  }, [message, e, n]);

  const decrypted = useMemo(() => {
    if (ciphertext === null || d === null) return null;
    return modPow(ciphertext, BigInt(d), BigInt(n));
  }, [ciphertext, d, n]);

  const handleRandomize = () => {
    const r1 = SMALL_PRIMES[Math.floor(Math.random() * SMALL_PRIMES.length)];
    let r2 = SMALL_PRIMES[Math.floor(Math.random() * SMALL_PRIMES.length)];
    while (r1 === r2) r2 = SMALL_PRIMES[Math.floor(Math.random() * SMALL_PRIMES.length)];
    setP(r1);
    setQ(r2);
    setE(17);
    setAttackResult(null);
  };

  const simulateAttack = () => {
    setIsAttacking(true);
    setAttackResult(null);
    setTimeout(() => {
      const res = naiveFactorize(n);
      setAttackResult(res);
      setIsAttacking(false);
    }, 1500);
  };

  const containerVars = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const cardVars = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as any, stiffness: 100, damping: 15 } }
  };

  return (
    <div className="min-h-screen p-6 md:p-10 max-w-7xl mx-auto overflow-hidden text-soc-text font-sans">
      
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 flex flex-col md:flex-row items-start md:items-center justify-between border-b border-soc-border pb-6"
      >
        <div className="flex items-center gap-4">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="p-3 bg-soc-card border border-soc-accent/30 rounded-lg shadow-[0_0_15px_rgba(14,165,233,0.3)]"
          >
            <Shield className="text-soc-accent" size={32} />
          </motion.div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Asymmetric Cryptography Simulator</h1>
            <p className="text-soc-accent font-mono text-xs uppercase tracking-widest mt-1">Tactical Cryptography Visualizer</p>
            <p className="text-soc-neon font-mono text-xs tracking-widest mt-1">Developed by Divyanshu Rai</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-soc-neon/10 border border-soc-neon/30 rounded-full">
          <Activity size={16} className="text-soc-neon animate-pulse" />
          <span className="text-soc-neon font-mono text-xs font-bold tracking-wider">SYSTEM SECURE</span>
        </div>
      </motion.header>

      <motion.div variants={containerVars} initial="hidden" animate="show" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Key Gen */}
        <div className="lg:col-span-4 space-y-6">
          <motion.div variants={cardVars} className="bg-soc-card border border-soc-border rounded-xl p-6 shadow-2xl relative group overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-soc-accent opacity-5 rounded-full blur-3xl group-hover:opacity-10 transition-opacity" />
            
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2 text-white">
                <Key className="text-soc-accent" size={18} /> Key Generation
              </h2>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRandomize}
                className="text-xs bg-soc-border hover:bg-zinc-700 px-3 py-1.5 rounded-md flex items-center gap-2 transition-colors font-mono"
              >
                <Network size={14} /> Randomize
              </motion.button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Prime P</label>
                <input 
                  type="number" 
                  value={p} 
                  onChange={e => setP(parseInt(e.target.value) || 0)}
                  className="w-full bg-soc-bg border border-soc-border rounded-lg p-3 text-white font-mono text-lg focus:border-soc-accent focus:ring-1 focus:ring-soc-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Prime Q</label>
                <input 
                  type="number" 
                  value={q} 
                  onChange={e => setQ(parseInt(e.target.value) || 0)}
                  className="w-full bg-soc-bg border border-soc-border rounded-lg p-3 text-white font-mono text-lg focus:border-soc-accent focus:ring-1 focus:ring-soc-accent focus:outline-none"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Public Exp (e)</label>
              <input 
                type="number" 
                value={e} 
                onChange={e => setE(parseInt(e.target.value) || 0)}
                className={`w-full bg-soc-bg border rounded-lg p-3 text-white font-mono text-lg focus:outline-none ${isValidE ? 'border-soc-border focus:border-soc-accent focus:ring-1 focus:ring-soc-accent' : 'border-soc-alert shadow-[0_0_10px_rgba(239,68,68,0.3)]'}`}
              />
              {!isValidE && <p className="text-soc-alert text-xs mt-2 font-mono flex items-center gap-1"><AlertTriangle size={12}/> e must be coprime to Φ(n)</p>}
            </div>
          </motion.div>

          <motion.div variants={cardVars} className="bg-soc-card/50 border border-soc-border rounded-xl p-5 text-sm text-zinc-400 leading-relaxed shadow-inner">
            <h3 className="text-white font-bold mb-2">Cryptographic Core</h3>
            <p>
              RSA relies on the mathematical difficulty of factoring the product of two large prime numbers ($n = p \times q$). 
              While multiplying primes is computationally trivial, factoring the result to recover $p$ and $q$ from $n$ is infeasible for 2048-bit keys.
            </p>
          </motion.div>
        </div>

        {/* Right Column: Engine & Simulator */}
        <div className="lg:col-span-8 space-y-6">
          
          <motion.div variants={cardVars} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-soc-card border border-soc-border rounded-xl p-6 flex flex-col justify-center shadow-lg relative overflow-hidden">
               <div className="absolute -right-4 -bottom-4 opacity-5"><Cpu size={100}/></div>
               <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Modulus (N)</div>
               <div className="text-3xl font-mono text-white tracking-wider"><AnimatedNumber value={n} /></div>
            </div>
            <div className="bg-soc-card border border-soc-border rounded-xl p-6 flex flex-col justify-center shadow-lg">
               <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Totient Φ(N)</div>
               <div className="text-3xl font-mono text-white tracking-wider"><AnimatedNumber value={phi} /></div>
            </div>
          </motion.div>

          <motion.div variants={cardVars} className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="bg-soc-card border border-soc-accent/40 rounded-xl p-6 shadow-[0_0_20px_rgba(14,165,233,0.15)] relative overflow-hidden group">
               <div className="absolute inset-0 bg-soc-accent/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <div className="text-xs font-bold text-soc-accent uppercase tracking-wider mb-2 flex items-center gap-2"><Lock size={14}/> Public Key</div>
               <div className="font-mono text-sm text-zinc-400">
                 (e: <AnimatedNumber value={e}/>, n: <AnimatedNumber value={n}/>)
               </div>
             </div>
             
             <div className="bg-soc-card border border-soc-neon/40 rounded-xl p-6 shadow-[0_0_20px_rgba(34,197,94,0.1)] relative overflow-hidden group">
               <div className="absolute inset-0 bg-soc-neon/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <div className="text-xs font-bold text-soc-neon uppercase tracking-wider mb-2 flex items-center gap-2"><Unlock size={14}/> Private Key</div>
               <div className="font-mono text-sm text-zinc-400">
                 (d: {d !== null ? <AnimatedNumber value={d.toString()}/> : '---'}, n: <AnimatedNumber value={n}/>)
               </div>
             </div>
          </motion.div>

          <motion.div variants={cardVars} className="bg-soc-card border border-soc-border rounded-xl p-6 shadow-2xl relative">
            <h2 className="text-lg font-bold flex items-center gap-2 text-white mb-8 border-b border-soc-border pb-4">
              <Cpu className="text-soc-neon" size={18} /> Cryptographic Processor
            </h2>
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-2 relative">
               {/* Arrow Lines connecting them - visible on md+ */}
               <div className="hidden md:block absolute top-1/2 left-0 w-full h-[2px] bg-soc-border -z-10 -translate-y-1/2"></div>
               
               <motion.div whileHover={{ scale: 1.02 }} className="bg-soc-bg border border-soc-border p-4 rounded-lg w-full md:w-32 z-10 shadow-lg">
                 <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider text-center mb-2">Plaintext</div>
                 <input 
                   type="number" 
                   value={message}
                   onChange={e => setMessage(e.target.value)}
                   className="w-full bg-transparent text-xl text-center text-white font-mono focus:outline-none"
                 />
               </motion.div>

               <div className="flex flex-col items-center z-10 px-2 bg-soc-card">
                 <div className="text-[10px] font-mono text-soc-accent mb-1">m^e mod n</div>
                 <motion.div animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}><Lock size={16} className="text-soc-accent"/></motion.div>
               </div>

               <motion.div whileHover={{ scale: 1.05 }} className="bg-soc-bg border border-soc-accent/50 p-4 rounded-lg w-full md:w-40 z-10 shadow-[0_0_15px_rgba(14,165,233,0.2)]">
                 <div className="text-[10px] font-bold text-soc-accent uppercase tracking-wider text-center mb-2">Ciphertext</div>
                 <div className="w-full text-2xl text-center text-white font-mono overflow-hidden text-ellipsis">
                   {ciphertext !== null ? <AnimatedNumber value={ciphertext.toString()} /> : '---'}
                 </div>
               </motion.div>

               <div className="flex flex-col items-center z-10 px-2 bg-soc-card">
                 <div className="text-[10px] font-mono text-soc-neon mb-1">c^d mod n</div>
                 <motion.div animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.75 }}><Unlock size={16} className="text-soc-neon"/></motion.div>
               </div>

               <motion.div whileHover={{ scale: 1.05 }} className="bg-soc-bg border border-soc-neon/50 p-4 rounded-lg w-full md:w-32 z-10 shadow-[0_0_15px_rgba(34,197,94,0.15)] flex flex-col items-center">
                 <div className="text-[10px] font-bold text-soc-neon uppercase tracking-wider text-center mb-2">Decrypted</div>
                 <div className="w-full text-2xl text-center text-white font-mono flex items-center justify-center gap-2">
                   {decrypted !== null ? <AnimatedNumber value={decrypted.toString()} /> : '---'}
                   {decrypted !== null && decrypted === BigInt(message) && <Check size={16} className="text-soc-neon"/>}
                 </div>
               </motion.div>
            </div>
          </motion.div>

          <motion.div 
            variants={cardVars} 
            className={`border rounded-xl p-6 relative overflow-hidden transition-all duration-500 ${attackResult ? 'bg-red-950/20 border-soc-alert shadow-[0_0_30px_rgba(239,68,68,0.2)]' : 'bg-soc-card border-soc-border'}`}
          >
            {attackResult && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 0.1 }}
                className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wLDBMMTAsMTBMMjAsMEwzMCwxMEw0MCwwTDRwLDEwTDMwLDIwTDIwLDEwTDEwLDIwTDAsMTBaIiBmaWxsPSIjZWY0NDQ0IiBmaWxsLW9wYWNpdHk9IjAuMSIvPgo8L3N2Zz4=')] bg-repeat"
              />
            )}
            
            <div className="flex items-center justify-between mb-4 relative z-10">
              <h2 className={`text-lg font-bold flex items-center gap-2 ${attackResult ? 'text-soc-alert' : 'text-white'}`}>
                <ShieldAlert className={attackResult ? 'text-soc-alert animate-pulse' : 'text-zinc-500'} size={20} /> 
                Threat Simulation: Naive Factorization
              </h2>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={simulateAttack}
                disabled={isAttacking}
                className={`text-xs font-bold px-4 py-2 rounded-md font-mono uppercase tracking-wider transition-colors ${isAttacking ? 'bg-zinc-800 text-zinc-500' : 'bg-soc-alert/10 text-soc-alert border border-soc-alert/50 hover:bg-soc-alert/20'}`}
              >
                {isAttacking ? 'Breaching...' : 'Initiate Attack'}
              </motion.button>
            </div>
            
            <div className="flex flex-col md:flex-row gap-6 relative z-10">
               <p className="text-sm text-zinc-400 flex-1 leading-relaxed">
                 Because educational keys use extremely small primes, an attacker can easily factor $n$ via trial division to recover $p$ and $q$, thereby deriving the private key $d$ instantly.
               </p>
               
               <div className="flex-1">
                 <AnimatePresence mode="wait">
                   {attackResult ? (
                     <motion.div 
                       key="result"
                       initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                       className="bg-soc-bg border border-soc-alert p-4 rounded-lg text-center shadow-inner"
                     >
                        <div className="text-soc-alert font-bold text-xs uppercase tracking-widest mb-2 animate-pulse">Critical Vulnerability Found</div>
                        <div className="font-mono text-white text-lg">
                          p = {attackResult.p}, q = {attackResult.q}
                        </div>
                     </motion.div>
                   ) : (
                     <motion.div 
                       key="empty"
                       initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                       className="h-full border border-dashed border-soc-border rounded-lg flex items-center justify-center p-4"
                     >
                       <span className="text-zinc-600 font-mono text-xs uppercase tracking-widest">Awaiting Command</span>
                     </motion.div>
                   )}
                 </AnimatePresence>
               </div>
            </div>
          </motion.div>

        </div>
      </motion.div>
    </div>
  );
};

export default App;
