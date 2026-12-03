'use client';
import {useState} from 'react';import Link from 'next/link';import Photo from './Photo';import LuxuryIcon from './LuxuryIcon';import {destinations} from '../lib/destinations';import whatsappTools from '../lib/whatsapp.cjs';
const filters=['All','Uttar Pradesh','North','West','Central','East','South','North East','Islands','Ziyarat & Islamic Heritage'];
function matches(d,filter){return filter==='All'||d.region===filter||d.category===filter||d.state.includes(filter)}
// Mix both categories within each photo tier, preserving their original order.
function mixedOrder(items){const result=[];for(const hasPhoto of [true,false]){const tier=items.filter(d=>Boolean(d.image)===hasPhoto);const general=tier.filter(d=>d.category!=='Ziyarat & Islamic Heritage');const spiritual=tier.filter(d=>d.category==='Ziyarat & Islamic Heritage');for(let i=0;i<Math.max(general.length,spiritual.length);i++){if(general[i])result.push(general[i]);if(spiritual[i])result.push(spiritual[i]);}}return result;}
const orderedDestinations=mixedOrder(destinations);
const lucknowTour={name:'Lucknow City Tour',state:'Uttar Pradesh',region:'North',category:'Explore India',photoPath:'heritage-day'};
function destinationHref(d,packageMode){if(packageMode)return whatsappTools.whatsappLink('Hello Lucknow Travels, I would like a customised tour package for '+d.name+', '+d.state+'. Please share itinerary, available travel dates, transport, accommodation options and total fare.',process.env.NEXT_PUBLIC_WHATSAPP);if(d.region==='Islands')return whatsappTools.whatsappLink('Hello Lucknow Travels, please share travel package and transport options for '+d.name+', '+d.state+'.',process.env.NEXT_PUBLIC_WHATSAPP);return '/?'+new URLSearchParams({trip:'Round trip',pickup:'Lucknow',drop:d.name+', '+d.state}).toString()+'#booking';}
const BATCH_SIZE=12;
function DestinationCard({d,packageMode}){
  return <Link className={"destination-card"+((d.image||d.photoPath)?" destination-has-photo":"")} href={destinationHref(d,packageMode)}>
    {(d.image||d.photoPath)?<div className="destination-photo"><Photo name={d.photoPath||'destinations/'+d.image} alt={'AI-generated illustrative scene inspired by '+d.name}/><span className="destination-image-label">AI illustration</span><div className="destination-photo-title"><small>{d.state}</small><h3>{d.name}</h3></div></div>:<div className="destination-placeholder"><LuxuryIcon name="pin" size={35}/><span>{d.region.toUpperCase()} INDIA</span></div>}
    <div className="destination-info"><div>{!(d.image||d.photoPath)&&<><small>{d.state}</small><h3>{d.name}</h3></>}{packageMode&&<p className="destination-trip-note">Custom itinerary · Flexible dates</p>}<span>{packageMode?'Enquire for tour package':'Enquire from Lucknow'}</span></div><LuxuryIcon name="arrow" size={20}/></div>
  </Link>;
}
function DestinationBatch({items,packageMode,offset=0}){
  const end=Math.min(offset+BATCH_SIZE,items.length);
  return <><div className="destination-grid">{items.slice(offset,end).map(d=><DestinationCard key={d.name+'|'+d.state} d={d} packageMode={packageMode}/>)}</div>
  {end<items.length&&<details className="destination-expand"><summary className="fleet-secondary destination-more"><span className="destination-expand-closed">Show More Destinations <small>({Math.min(BATCH_SIZE,items.length-end)} more · {items.length-end} remaining)</small></span><span className="destination-expand-open">Hide additional destinations</span><LuxuryIcon name="chevron" size={18}/></summary><div className="destination-expand-content"><DestinationBatch items={items} packageMode={packageMode} offset={end}/></div></details>}</>;
}
export default function DestinationExplorer({packageMode=false}){
 const [filter,setFilter]=useState('All'),[query,setQuery]=useState('');
 const list=(packageMode?[...orderedDestinations.slice(0,2),lucknowTour,...orderedDestinations.slice(2)]:orderedDestinations).filter(d=>matches(d,filter)&&[d.name,d.state,d.category].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 return <><div className="destination-controls"><label className="destination-search"><span>Search destination</span><input type="search" placeholder="Search city, state or dargah" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="destination-filters" role="group" aria-label="Destination filters">{filters.map(f=><button key={f} type="button" aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f==='All'?'All India':f==='Ziyarat & Islamic Heritage'?'Ziyarat':f}</button>)}</div></div><p className="destination-count" role="status">{list.length} destinations · Enquire for availability</p>{list.length?<DestinationBatch key={JSON.stringify([filter,query])} items={list} packageMode={packageMode}/>:<p>No destinations match. Try another city or state.</p>}</>;
}
