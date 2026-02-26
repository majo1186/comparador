import { useState, useEffect } from "react";

const ORIGINS = [
  { code: "PEN", name: "Sol peruano",     flag: "🇵🇪", symbol: "S/" },
  { code: "USD", name: "Dólar",           flag: "🇺🇸", symbol: "$"  },
  { code: "EUR", name: "Euro",            flag: "🇪🇺", symbol: "€"  },
  { code: "CLP", name: "Peso chileno",    flag: "🇨🇱", symbol: "$"  },
  { code: "COP", name: "Peso colombiano", flag: "🇨🇴", symbol: "$"  },
  { code: "MXN", name: "Peso mexicano",   flag: "🇲🇽", symbol: "$"  },
  { code: "BRL", name: "Real brasileño",  flag: "🇧🇷", symbol: "R$" },
];

const DESTINATIONS = [
  { country: "Venezuela", flag: "🇻🇪", currency: "USD", rateFromUSD: 1     },
  { country: "Colombia",  flag: "🇨🇴", currency: "COP", rateFromUSD: 4100  },
  { country: "Chile",     flag: "🇨🇱", currency: "CLP", rateFromUSD: 950   },
  { country: "España",    flag: "🇪🇸", currency: "EUR", rateFromUSD: 0.922 },
  { country: "USA",       flag: "🇺🇸", currency: "USD", rateFromUSD: 1     },
  { country: "México",    flag: "🇲🇽", currency: "MXN", rateFromUSD: 17.2  },
  { country: "Brasil",    flag: "🇧🇷", currency: "BRL", rateFromUSD: 5.0   },
  { country: "Argentina", flag: "🇦🇷", currency: "ARS", rateFromUSD: 1050  },
  { country: "Ecuador",   flag: "🇪🇨", currency: "USD", rateFromUSD: 1     },
  { country: "Bolivia",   flag: "🇧🇴", currency: "BOB", rateFromUSD: 6.91  },
];

const ORIGIN_TO_USD = {
  PEN: 1/3.82, USD: 1, EUR: 1.085,
  CLP: 1/950,  COP: 1/4100, MXN: 1/17.2, BRL: 1/5.0,
};

const COMPETITORS = [
  { name: "Global66",      logo: "G66", spread: 0.002, feeUSD: 0,   isBest: true,  tagline: "Sin comisiones",   time: "< 2 horas", timeTier: "fast"   },
  { name: "BCP",           logo: "BCP", spread: 0.045, feeUSD: 3.2, tagline: "Banco tradicional",               time: "2–5 días",  timeTier: "slow"   },
  { name: "Interbank",     logo: "IB",  spread: 0.040, feeUSD: 2.7, tagline: "Banco tradicional",               time: "2–5 días",  timeTier: "slow"   },
  { name: "Western Union", logo: "WU",  spread: 0.060, feeUSD: 6.5, tagline: "Transferencia int.",              time: "1–3 días",  timeTier: "medium" },
  { name: "PayPal",        logo: "PP",  spread: 0.035, feeUSD: 2.0, tagline: "Billetera digital",               time: "1–3 días",  timeTier: "medium" },
];

const DEST_SYMBOLS   = { USD:"$", EUR:"€", COP:"$", CLP:"$", MXN:"$", BRL:"R$", ARS:"$", BOB:"Bs." };
const LARGE_CURR     = ["COP","CLP","ARS","MXN"];
const TIME_STYLES    = {
  fast:   { color:"#16A34A", bg:"#F0FDF4", border:"#BBF7D0" },
  medium: { color:"#C2780C", bg:"#FFFBEB", border:"#FDE68A" },
  slow:   { color:"#DC2626", bg:"#FEF2F2", border:"#FECACA" },
};

function fmt(n, sym, dec=2) {
  return `${sym} ${new Intl.NumberFormat("es-PE",{minimumFractionDigits:dec,maximumFractionDigits:dec}).format(n)}`;
}

export default function App() {
  const [amount,   setAmount]   = useState(500);
  const [origin,   setOrigin]   = useState(ORIGINS[0]);
  const [dest,     setDest]     = useState(DESTINATIONS[0]);
  const [animated, setAnimated] = useState(false);

  useEffect(()=>{
    setAnimated(false);
    const t = setTimeout(()=>setAnimated(true), 60);
    return ()=>clearTimeout(t);
  },[amount,origin,dest]);

  const amountUSD  = amount * ORIGIN_TO_USD[origin.code];
  const sym        = DEST_SYMBOLS[dest.currency] || dest.currency;
  const decimals   = LARGE_CURR.includes(dest.currency) ? 0 : 2;

  const results = COMPETITORS.map(c=>{
    const received    = Math.max(0, amountUSD*(1-c.spread)*dest.rateFromUSD - c.feeUSD*dest.rateFromUSD);
    const appliedRate = received/amount;
    return {...c, received, appliedRate};
  });

  const best       = results.find(r=>r.isBest);
  const others     = results.filter(r=>!r.isBest);
  const avgSavings = others.reduce((a,r)=>a+(best.received-r.received),0)/others.length;

  return (
    <div style={{minHeight:"100vh", background:"#F8F9FB", fontFamily:"'Inter',system-ui,sans-serif", color:"#111827"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}

        .chip {
          background: #fff;
          border: 1.5px solid #E5E7EB;
          border-radius: 999px;
          padding: 6px 14px;
          cursor: pointer;
          color: #374151;
          font-size: 13px;
          font-weight: 500;
          font-family: 'Inter', sans-serif;
          transition: all .15s;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
        }
        .chip:hover {
          border-color: #6366F1;
          color: #6366F1;
          background: #EEF2FF;
        }
        .chip.active {
          background: #6366F1;
          border-color: #6366F1;
          color: white;
          box-shadow: 0 2px 8px rgba(99,102,241,.25);
        }

        .amount-input {
          background: transparent;
          border: none;
          outline: none;
          color: #111827;
          font-family: 'JetBrains Mono', monospace;
          font-size: clamp(2rem, 7vw, 4rem);
          font-weight: 500;
          width: 100%;
          text-align: center;
        }

        .row-in { animation: rowIn .35s cubic-bezier(.34,1.56,.64,1) both; }
        @keyframes rowIn { from{opacity:.4;transform:translateY(4px);}to{opacity:1;transform:translateY(0);} }
        .pop { animation: pop .4s cubic-bezier(.34,1.56,.64,1); }
        @keyframes pop { from{opacity:0;transform:scale(.92);}to{opacity:1;transform:scale(1);} }
        .bar { transition: width .6s cubic-bezier(.34,1.56,.64,1); }

        input[type=range] {
          -webkit-appearance: none; appearance: none;
          width: 100%; height: 4px;
          background: #E5E7EB; border-radius: 999px; outline: none;
        }
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px; height: 18px; border-radius: 50%;
          background: #6366F1; cursor: pointer;
          box-shadow: 0 0 0 3px rgba(99,102,241,.15);
        }

        .section-label {
          font-size: 11px;
          font-weight: 600;
          color: #9CA3AF;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 10px;
        }
        .divider {
          height: 1px;
          background: #F3F4F6;
          margin: 18px 0;
        }
        .card {
          background: #fff;
          border: 1.5px solid #E5E7EB;
          border-radius: 16px;
          padding: 20px 18px;
        }
        .best-row {
          background: linear-gradient(135deg, #EEF2FF, #F5F3FF);
          border: 1.5px solid #C7D2FE;
        }
      `}</style>

      {/* Slim top bar — no branding */}
      <div style={{background:"#fff", borderBottom:"1px solid #F3F4F6", padding:"12px 24px", display:"flex", alignItems:"center", justifyContent:"center"}}>
        <span style={{fontSize:11, fontWeight:600, color:"#9CA3AF", letterSpacing:2, textTransform:"uppercase"}}>
          Simulador de transferencias internacionales
        </span>
      </div>

      <div style={{maxWidth:600, margin:"0 auto", padding:"28px 16px 64px"}}>

        {/* Title */}
        <div style={{textAlign:"center", marginBottom:28}}>
          <h1 style={{fontSize:"clamp(1.4rem,4vw,1.9rem)", fontWeight:700, letterSpacing:"-.5px", lineHeight:1.25, marginBottom:8, color:"#111827"}}>
            Compara cuánto te cuesta{" "}
            <span style={{color:"#6366F1", backgroundImage:"linear-gradient(135deg,#6366F1,#8B5CF6)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent"}}>
              enviar dinero
            </span>{" "}
            al extranjero
          </h1>
          <p style={{color:"#6B7280", fontSize:14, fontWeight:400}}>
            Elige origen, destino y monto · Ve quién te da más
          </p>
        </div>

        {/* Config card */}
        <div className="card" style={{marginBottom:16, boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>

          {/* Origin */}
          <p className="section-label">Envías desde</p>
          <div style={{display:"flex", flexWrap:"wrap", gap:7, marginBottom:4}}>
            {ORIGINS.map(o=>(
              <button key={o.code} className={`chip ${origin.code===o.code?"active":""}`} onClick={()=>setOrigin(o)}>
                <span>{o.flag}</span><span>{o.code}</span>
              </button>
            ))}
          </div>

          <div className="divider"/>

          {/* Amount */}
          <p className="section-label" style={{textAlign:"center"}}>Monto a enviar</p>
          <div style={{display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginBottom:12}}>
            <span style={{fontFamily:"'JetBrains Mono',monospace", fontSize:"clamp(1.5rem,5vw,3rem)", color:"#D1D5DB", fontWeight:500}}>{origin.symbol}</span>
            <input type="number" className="amount-input" value={amount} min={1} max={99999}
              onChange={e=>{const v=parseFloat(e.target.value);if(!isNaN(v)&&v>=0)setAmount(v);}}/>
            <span style={{fontFamily:"'JetBrains Mono',monospace", fontSize:13, color:"#9CA3AF"}}>{origin.code}</span>
          </div>
          <input type="range" min={50} max={5000} step={50} value={Math.min(amount,5000)} onChange={e=>setAmount(Number(e.target.value))}/>
          <div style={{display:"flex", justifyContent:"space-between", marginTop:5, fontSize:10, color:"#C4C9D4", fontFamily:"'JetBrains Mono',monospace"}}>
            <span>{origin.symbol}50</span><span>{origin.symbol}5,000</span>
          </div>

          <div className="divider"/>

          {/* Destination */}
          <p className="section-label">Destino</p>
          <div style={{display:"flex", flexWrap:"wrap", gap:7}}>
            {DESTINATIONS.map(d=>(
              <button key={d.country} className={`chip ${dest.country===d.country?"active":""}`} onClick={()=>setDest(d)}>
                <span>{d.flag}</span><span>{d.country}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Route summary */}
        <div style={{display:"flex", alignItems:"center", justifyContent:"center", gap:10, marginBottom:14, fontSize:13, color:"#9CA3AF"}}>
          <span style={{fontWeight:500, color:"#374151"}}>{origin.flag} {origin.code}</span>
          <span style={{color:"#6366F1", fontSize:16}}>→</span>
          <span style={{fontWeight:500, color:"#374151"}}>{dest.flag} {dest.country}</span>
          <span style={{background:"#EEF2FF", border:"1px solid #C7D2FE", borderRadius:999, padding:"2px 9px", fontSize:11, color:"#6366F1", fontFamily:"'JetBrains Mono',monospace", fontWeight:500}}>{dest.currency}</span>
        </div>

        {/* Savings highlight */}
        {avgSavings > 0 && (
          <div key={`${amount}-${origin.code}-${dest.country}`} className="pop card"
            style={{marginBottom:16, background:"linear-gradient(135deg,#EEF2FF,#F5F3FF)", border:"1.5px solid #C7D2FE", display:"flex", justifyContent:"space-between", alignItems:"center", boxShadow:"0 2px 12px rgba(99,102,241,.1)"}}>
            <div>
              <p style={{fontSize:11, color:"#818CF8", marginBottom:4, fontWeight:500, textTransform:"uppercase", letterSpacing:1}}>Mejor opción</p>
              <p style={{fontFamily:"'JetBrains Mono',monospace", fontSize:20, fontWeight:600, color:"#4F46E5"}}>
                {fmt(best.received, sym, decimals)} {dest.currency}
              </p>
            </div>
            <div style={{textAlign:"right"}}>
              <p style={{fontSize:11, color:"#818CF8", marginBottom:4, fontWeight:500, textTransform:"uppercase", letterSpacing:1}}>Ahorras en promedio</p>
              <p style={{fontFamily:"'JetBrains Mono',monospace", fontSize:16, color:"#4F46E5", fontWeight:600}}>
                +{fmt(avgSavings, sym, decimals)}
              </p>
            </div>
          </div>
        )}

        {/* Comparison table */}
        <div className="card" style={{padding:0, overflow:"hidden", boxShadow:"0 1px 4px rgba(0,0,0,.06)", marginBottom:14}}>
          {/* Header */}
          <div style={{padding:"10px 18px", borderBottom:"1px solid #F3F4F6", display:"grid", gridTemplateColumns:"1fr 1fr 72px 56px", fontSize:10, color:"#9CA3AF", textTransform:"uppercase", letterSpacing:1.5, fontWeight:600, background:"#FAFAFA"}}>
            <span>Servicio</span>
            <span>Reciben ({dest.currency})</span>
            <span style={{textAlign:"center"}}>Tiempo</span>
            <span style={{textAlign:"right"}}>Tasa</span>
          </div>

          {[...results].sort((a,b)=>b.received-a.received).map((r,i)=>{
            const pct  = (r.received / best.received) * 100;
            const diff = best.received - r.received;
            const ts   = TIME_STYLES[r.timeTier];
            return (
              <div key={r.name} className={animated?"row-in":""} style={{
                padding:"14px 18px",
                borderBottom: i<results.length-1 ? "1px solid #F9FAFB" : "none",
                background: r.isBest ? "linear-gradient(135deg,#EEF2FF,#F5F3FF)" : "#fff",
                animationDelay:`${i*45}ms`
              }}>
                <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 72px 56px", alignItems:"center", marginBottom:8}}>
                  {/* Name */}
                  <div style={{display:"flex", alignItems:"center", gap:9}}>
                    <div style={{
                      width:30, height:30, borderRadius:8,
                      background: r.isBest ? "#6366F1" : "#F3F4F6",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:9, fontWeight:700, fontFamily:"'JetBrains Mono',monospace",
                      color: r.isBest ? "white" : "#9CA3AF",
                      flexShrink:0
                    }}>{r.logo}</div>
                    <div>
                      <div style={{fontSize:13, fontWeight:r.isBest?600:500, color:r.isBest?"#4F46E5":"#111827"}}>{r.name}</div>
                      <div style={{fontSize:10, color:"#9CA3AF"}}>{r.tagline}</div>
                    </div>
                  </div>

                  {/* Amount */}
                  <div>
                    <div style={{fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:600, color:r.isBest?"#4F46E5":"#111827"}}>
                      {fmt(r.received, sym, decimals)}
                    </div>
                    {!r.isBest && diff>0 && (
                      <div style={{fontSize:10, color:"#F87171", marginTop:1, fontFamily:"'JetBrains Mono',monospace"}}>
                        −{fmt(diff, sym, decimals)}
                      </div>
                    )}
                  </div>

                  {/* Time */}
                  <div style={{textAlign:"center"}}>
                    <span style={{
                      fontSize:10, fontWeight:600, fontFamily:"'Inter',sans-serif",
                      color: ts.color, background: ts.bg, border:`1px solid ${ts.border}`,
                      borderRadius:999, padding:"2px 8px", whiteSpace:"nowrap"
                    }}>{r.time}</span>
                  </div>

                  {/* Rate */}
                  <div style={{textAlign:"right", fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#9CA3AF"}}>
                    {r.appliedRate>=1 ? r.appliedRate.toFixed(2) : r.appliedRate.toFixed(4)}
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{height:3, background:"#F3F4F6", borderRadius:999, overflow:"hidden"}}>
                  <div className="bar" style={{
                    height:"100%", width:`${pct}%`,
                    background: r.isBest ? "linear-gradient(90deg,#6366F1,#8B5CF6)" : "#E5E7EB",
                    borderRadius:999
                  }}/>
                </div>
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div style={{padding:"10px 14px", background:"#fff", border:"1px solid #F3F4F6", borderRadius:10, fontSize:10, color:"#9CA3AF", display:"flex", gap:16, flexWrap:"wrap"}}>
          <span>ℹ️ Tasas referenciales · El tipo de cambio real puede variar</span>
        </div>

        {/* CTA */}
        <div style={{textAlign:"center", marginTop:28}}>
          <button
            style={{background:"linear-gradient(135deg,#6366F1,#8B5CF6)", color:"white", border:"none", borderRadius:12, padding:"14px 36px", fontSize:15, fontWeight:600, cursor:"pointer", letterSpacing:"-.2px", boxShadow:"0 4px 20px rgba(99,102,241,.3)", transition:"all .2s"}}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
            Abrir cuenta gratis →
          </button>
          <p style={{marginTop:8, fontSize:11, color:"#C4C9D4"}}>Sin costos de apertura · 100% digital</p>
        </div>

      </div>
    </div>
  );
}
