'use client';
import {useState} from 'react';
export default function Photo({name,alt,className='',eager=false}){const [failed,setFailed]=useState(false);if(failed)return <div className={'photo-placeholder '+className} role="img" aria-label={alt}><span>LUCKNOW TRAVELS</span><small>High-resolution photo not installed</small></div>;return <img className={className} src={'/assets/'+name+'.webp'} alt={alt} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding={eager?'sync':'async'} onError={()=>setFailed(true)}/>;}
