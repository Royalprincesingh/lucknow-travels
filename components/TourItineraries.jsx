import Photo from './Photo';
import LuxuryIcon from './LuxuryIcon';
import whatsappTools from '../lib/whatsapp.cjs';
const plans=[
 {name:'Ayodhya spiritual escape',photo:'ayodhya',days:'1–2 days',stops:['Ayodhya temple visits','Saryu riverfront','Flexible return journey']},
 {name:'Varanasi heritage journey',photo:'varanasi',days:'2–3 days',stops:['Ghats and local sightseeing','Temple visits','Optional Sarnath visit']},
 {name:'Ajmer Sharif ziyarat',photo:'ajmer-sharif',days:'2–4 days',stops:['Dargah visit','Local sightseeing','Optional nearby destinations']},
 {name:'Agra heritage getaway',photo:'agra',days:'2–3 days',stops:['Taj Mahal area','Agra Fort visit','Optional Fatehpur Sikri visit']}
];
export default function TourItineraries(){return <section className="luxury-container lux-section tour-itineraries" aria-labelledby="tour-itinerary-title"><p className="lux-kicker">TRAVEL INSPIRATION</p><h2 id="tour-itinerary-title">A journey designed around you.</h2><p>Suggested durations and stops, not fixed departures or confirmed packages. Adjust your itinerary with the operator.</p><div className="tour-itinerary-grid">{plans.map(p=><article className="tour-itinerary-card" key={p.name}><div className="tour-itinerary-image"><Photo name={'destinations/'+p.photo} alt={'Illustrative travel scene for '+p.name}/><span>Suggested · {p.days}</span></div><div className="tour-itinerary-copy"><h3>{p.name}</h3><ul>{p.stops.map(stop=><li key={stop}>{stop}</li>)}</ul><a className="luxury-outline" href={whatsappTools.whatsappLink('Hello Lucknow Travels, I would like a customised quote for '+p.name+' (suggested duration '+p.days+'). Please confirm route, dates, transport, accommodation options and inclusions.',process.env.NEXT_PUBLIC_WHATSAPP)} target="_blank" rel="noopener noreferrer">Customise this tour <LuxuryIcon name="arrow" size={16}/></a></div></article>)}</div></section>}
