import {notFound} from 'next/navigation';import {pages} from '../../lib/catalog';import {ticketServices} from '../../lib/business';import LuxInner from '../../components/LuxInner';import TicketService from '../../components/TicketService';
export function generateStaticParams(){return [...Object.keys(pages),...Object.keys(ticketServices)].map(slug=>({slug}))}
function find(slug){return Object.hasOwn(ticketServices,slug)?ticketServices[slug]:Object.hasOwn(pages,slug)?pages[slug]:null}
export async function generateMetadata({params}){const {slug}=await params;const page=find(slug);return page?{title:page.title,description:page.description}:{}}
export default async function ServicePage({params}){const {slug}=await params;const page=find(slug);if(!page)notFound();return Object.hasOwn(ticketServices,slug)?<TicketService service={page}/>:<LuxInner slug={slug} page={page}/>}
