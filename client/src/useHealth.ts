import {useEffect,useState} from 'react';
export function useHealth(){
 const [status,setStatus]=useState('Checking API');
 useEffect(()=>{
  let active=true; let timer:ReturnType<typeof setTimeout>; let controller:AbortController;
  async function check(){
   controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),4000);
   try{const response=await fetch('/api/health',{signal:controller.signal});if(!response.ok)throw new Error('Health check failed');const data=await response.json();if(active)setStatus(data.status==='ok'?'API reachable':'API unavailable');}
   catch{if(active)setStatus('API unavailable');}
   finally{clearTimeout(timeout);if(active)timer=setTimeout(check,15000);}
  }
  void check();return()=>{active=false;clearTimeout(timer);controller?.abort()};
 },[]);
 return status;
}
