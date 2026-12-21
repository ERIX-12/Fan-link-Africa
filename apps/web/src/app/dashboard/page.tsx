'use client';
import {useEffect,useState} from 'react';
import {MemberWorkspace} from '@/components/workspaces';
import {SupporterMap} from '@/components/supporter-map';
type Data={profile?:{fullName?:string|null}|null};
export default function Page(){
  const [user,setUser]=useState<Data|null>(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    fetch('/api/auth/me',{credentials:'include'})
      .then(async response=>{
        const value=await response.json();
        if(response.status===401)throw new Error('Sign in with your active supporter account to see your dashboard.');
        if(!response.ok)throw new Error(value.message??'Unable to load your account.');
        setUser(value);
      })
      .catch(e=>setError(e instanceof Error?e.message:'Unable to load your dashboard.'));
  },[]);
  return <MemberWorkspace kind="supporter" active="Overview" title={user?'Welcome back'+(user.profile?.fullName?' '+user.profile.fullName:'')+'.':'Your FANLINK dashboard'} description="Discover stadiums, attractions and places to visit, then add the destinations you choose to your trip plan.">
    {error?<section className="workspace-panel"><p role="alert">{error}</p><a className="primary-button" href="/login">Sign in →</a><p>New to FANLINK AFRICA? <a href="/register">Create an account</a>.</p></section>:user?<>
      <section className="workspace-panel"><h2>Explore the map and choose places to visit</h2><p>Find AFCON stadiums, luxury stays, tourism attractions and other featured destinations. Add places you want to visit to your trip plan; these planned visits remain separate from confirmed business reservations.</p><SupporterMap/></section>
      <section className="workspace-panel"><h2>Your account</h2><p><a href="/dashboard/bookings">Review your bookings →</a></p><p><a href="/dashboard/saved">Open saved experiences →</a></p><p><a href="/dashboard/profile">Manage your profile →</a></p><p><a href="/discover">Discover more experiences →</a></p></section>
    </>:<p>Loading your supporter dashboard…</p>}
  </MemberWorkspace>;
}
