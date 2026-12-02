'use client';
import {useState} from 'react';
export default function Photo({name,alt,className='',eager=false}){const [fallback,setFallback]=useState(false);return <img className={className} src={'/assets/'+name+(fallback?'.svg':'.webp')} alt={alt} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} onError={()=>setFallback(true)}/>;}
