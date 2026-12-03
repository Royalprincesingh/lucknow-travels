'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import LuxuryIcon from './LuxuryIcon';
import {pages,quoteLink,fleet} from '../lib/catalog';
import {ticketServices} from '../lib/business';
import whatsappTools from '../lib/whatsapp.cjs';

export default function VacationBanner(){
 const pathname=usePathname()||'/';
 const segments=pathname.split('/').filter(Boolean);
 const slug=segments[0]||'';
 if(slug==='admin')return null;
 const isTour=slug==='tour-packages';
 const ticket=Object.hasOwn(ticketServices,slug);
 const vehicle=slug==='fleet'?fleet.find(v=>v.key===segments[1]):null;
 const trip=Object.hasOwn(pages,slug)?pages[slug].trip:'Local';
 const quoteHref=ticket?'#ticket-enquiry':slug?quoteLink(trip,vehicle?.name||''):'/#booking';
 const tourQuote=whatsappTools.whatsappLink('Hello Lucknow Travels, I would like to plan a customised tour package. Please share itinerary and pricing options.',process.env.NEXT_PUBLIC_WHATSAPP);
 return <section className="container section vacation-cta-section" aria-labelledby="vacation-banner-title"><div className="vacation-cta"><div className="vacation-cta-copy"><p className="eyebrow">YOUR NEXT ESCAPE</p><h2 id="vacation-banner-title">Your dream vacation<br/>starts here.</h2><p>Discover personalised holiday packages with Lucknow Travels.</p><div className="vacation-cta-actions"><Link className="vacation-primary" href={isTour?'#tour-destinations':'/tour-packages/'}>Explore packages <LuxuryIcon name="arrow" size={18}/></Link>{isTour?<a className="vacation-secondary" href={tourQuote} target="_blank" rel="noopener noreferrer">Get a package quote <LuxuryIcon name="arrow" size={16}/></a>:<Link className="vacation-secondary" href={quoteHref}>{ticket?'Request a ticket':'Get a quote'} <LuxuryIcon name="arrow" size={16}/></Link>}</div></div></div></section>;
}
