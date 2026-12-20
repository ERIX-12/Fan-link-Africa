'use client';
import {useState} from 'react';import {useRouter} from 'next/navigation';
export function LogoutButton(){const [busy,setBusy]=useState(false);const router=useRouter();async function logout(){setBusy(true);try{await fetch('/api/auth/logout',{method:'POST',credentials:'include'});}finally{router.replace('/login');router.refresh();setBusy(false);}}return <button type="button" className="workspace-user" disabled={busy} onClick={logout}>{busy?'Signing out…':'Sign out ↗'}</button>;}
