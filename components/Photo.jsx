'use client';
import {useState} from 'react';
import upgrades from '../lib/photo-upgrades.json';
export default function Photo({name,alt,className='',eager=false,sizes='(max-width: 680px) 48vw, (max-width: 950px) 33vw, 25vw'}){
 const [failedName,setFailedName]=useState('');
 const src='/assets/'+name+'.webp';
 const widths=upgrades.responsive[name];
 const srcSet=widths?.map(w=>'/assets/'+name+(w===3840?'':'-'+w)+'.webp '+w+'w').join(', ');
 if(failedName===name)return <div className={'photo-placeholder '+className} role="img" aria-label={alt}><span>LUCKNOW TRAVELS</span><small>Image coming soon</small></div>;
 return <img className={className} src={src} srcSet={srcSet||undefined} sizes={srcSet?sizes:undefined} alt={alt} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding={eager?'sync':'async'} onError={()=>setFailedName(name)}/>;
}
