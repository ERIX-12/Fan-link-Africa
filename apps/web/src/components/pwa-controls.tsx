'use client';
import { useEffect, useState } from 'react';
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> };
export function PwaControls(){
 const [prompt,setPrompt]=useState<InstallPromptEvent|null>(null);
 const [message,setMessage]=useState('');
 useEffect(()=>{
  if('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>setMessage('Offline support could not be enabled in this browser.'));
  const onPrompt=(event:Event)=>{event.preventDefault();setPrompt(event as InstallPromptEvent);};
  const onInstalled=()=>{setPrompt(null);setMessage('FANLINK AFRICA is installed on this device.');};
  window.addEventListener('beforeinstallprompt',onPrompt);window.addEventListener('appinstalled',onInstalled);
  return ()=>{window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled);};
 },[]);
 async function install(){
  if(prompt){await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==='accepted')setMessage('FANLINK AFRICA installation started.');setPrompt(null);return;}
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
  setMessage(isIOS?'To install: tap Share, then “Add to Home Screen”.':'To install, open your browser menu and choose “Install app” or “Add to Home screen”.');
 }
 return <div className="pwa-install-control">{(prompt||message)&&<button type="button" className="pwa-install-button" onClick={install}>{prompt?'Install app':'How to install'}</button>}{message&&<span role="status" className="pwa-install-message">{message}</span>}</div>;
}
