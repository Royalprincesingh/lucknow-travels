'use client';
import {useState} from 'react';
export default function Photo({name,alt,className='',eager=false}){const [stage,setStage]=useState(0);if(stage>=2||(stage===1&&name!=='hero'))return <div className={'photo-placeholder '+className} role="img" aria-label={alt}><span>LUCKNOW TRAVEL</span><small>{name==='hero'?'The road awaits':'Vehicle photo coming soon'}</small></div>;return <img className={className} src={'/assets/'+(stage===0?name+'.webp':'hero-preview.svg')} alt={alt} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} onError={()=>setStage(s=>s+1)}/>;}
