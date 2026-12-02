import {notFound} from 'next/navigation';import {pages} from '../../lib/catalog';import LuxInner from '../../components/LuxInner';
export function generateStaticParams(){return Object.keys(pages).map(slug=>({slug}))}
export async function generateMetadata({params}){const {slug}=await params;const page=Object.hasOwn(pages,slug)?pages[slug]:undefined;return page?{title:page.title,description:page.description}:{}}
export default async function ServicePage({params}){const {slug}=await params;const page=Object.hasOwn(pages,slug)?pages[slug]:undefined;if(!page)notFound();return <LuxInner slug={slug} page={page}/>}
