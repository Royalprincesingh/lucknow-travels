'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

const targets=[
  '.mobile-hero-photo','.mobile-quick-services>a',
  '.home .fleetcard','.home .service-photo-card',
  '.destination-card','.fleet-refined-card','.lux-fleet-card',
  '.experience-editorial','.experience-options>article','.experience-route','.tour-itinerary-card',
  '.experience-checklist','.experience-faq','.lux-option','.lux-steps>article',
  '.lux-gallery-tile','.vacation-cta','.heritage-strip .luxury-stat'
].join(',');
const cardTargets=[
  '.mobile-quick-services>a','.home .fleetcard','.home .service-photo-card',
  '.destination-card','.fleet-refined-card','.lux-fleet-card','.experience-options>article',
  '.experience-route','.tour-itinerary-card','.lux-option','.lux-steps>article','.lux-gallery-tile',
  '.heritage-strip .luxury-stat'
].join(',');

// Progressive enhancement: nothing is hidden before JS loads.
export default function MobileMotion(){
  const pathname=usePathname();
  useEffect(()=>{
    if(typeof IntersectionObserver==='undefined'||typeof MutationObserver==='undefined')return;
    const preference=window.matchMedia('(max-width: 680px) and (prefers-reduced-motion: no-preference)');
    let stop=()=>{};
    function configure(){
      stop();
      if(!preference.matches)return;
      const seen=new WeakSet();
      const marked=new Set();
      const io=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          const el=entry.target;
          io.unobserve(el);
          if(!el.isConnected||el.contains(document.activeElement))continue;
          el.classList.add('lt-mobile-reveal');
          if(el.matches(cardTargets))el.classList.add('lt-mobile-card-in');
          marked.add(el);
        }
      },{threshold:0.08});
      function scan(root){
        if(root.nodeType!==1)return;
        const elements=root.matches(targets)?[root,...root.querySelectorAll(targets)]:root.querySelectorAll(targets);
        for(const el of elements){
          if(seen.has(el))continue;
          seen.add(el);
          io.observe(el);
        }
      }
      scan(document.body);
      const mo=new MutationObserver(records=>{
        for(const record of records){
          for(const node of record.addedNodes)scan(node);
        }
      });
      mo.observe(document.body,{childList:true,subtree:true});
      stop=()=>{
        io.disconnect();mo.disconnect();
        for(const el of marked)el.classList.remove('lt-mobile-reveal','lt-mobile-card-in');
        marked.clear();
      };
    }
    configure();
    if(preference.addEventListener)preference.addEventListener('change',configure);
    else preference.addListener(configure);
    return ()=>{
      stop();
      if(preference.removeEventListener)preference.removeEventListener('change',configure);
      else preference.removeListener(configure);
    };
  },[pathname]);
  return null;
}
