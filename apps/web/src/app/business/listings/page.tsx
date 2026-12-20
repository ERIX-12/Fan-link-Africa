'use client';

import { useEffect, useState } from 'react';
import { Workspace } from '@/components/workspaces';

type Business = {
  id: string;
  displayName: string;
  status: string;
  listings: {
    id: string;
    title: string;
    status: string;
    currency: string;
    priceMinor: string;
    inventory?: { availableUnits: number } | null;
  }[];
};
type Category = { id: string; name: string };

const currencyDigits: Record<string, number> = { UGX: 0, KES: 0, TZS: 0, USD: 2 };
const toMinorUnits = (amount: number, currency: string) =>
  Math.round(amount * 10 ** (currencyDigits[currency] ?? 2));
const fromMinorUnits = (amount: number, currency: string) =>
  amount / 10 ** (currencyDigits[currency] ?? 2);

export default function Page() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [businessId, setBusinessId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [units, setUnits] = useState('1');
  const [currency, setCurrency] = useState('UGX');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState('');

  async function load() {
    const [businessResponse, categoryResponse] = await Promise.all([
      fetch('/api/businesses/mine', { credentials: 'include' }),
      fetch('/api/catalog/categories'),
    ]);
    if (businessResponse.ok) {
      const rows: {id:string;displayName:string;status:string}[] = await businessResponse.json();
      const details = await Promise.all(rows.map(async business => {
        const response = await fetch('/api/businesses/'+business.id, {credentials:'include'});
        return response.ok ? await response.json() as Business : {...business,listings:[]};
      }));
      setBusinesses(details);
      if (!businessId && details[0]) setBusinessId(details[0].id);
    }
    if (categoryResponse.ok) setCategories(await categoryResponse.json());
  }

  useEffect(() => {
    load().catch(() => setMessage('Sign in to load your provider workspace.'));
    // Initial load only; business selection is handled by the select control.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = businesses.find((business) => business.id === businessId);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy('create');
    setMessage('');
    try {
      const response = await fetch(`/api/businesses/${businessId}/listings`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          categoryId,
          currency,
          priceMinor: toMinorUnits(Number(price), currency),
          availableUnits: Number(units),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? 'Unable to create listing');
      setMessage('Draft listing created. It is not publicly visible until approved and published.');
      setTitle('');
      setDescription('');
      setPrice('');
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Listing creation failed');
    } finally {
      setBusy('');
    }
  }

  async function submitForReview(listingId: string) {
    if (!businessId) return;
    setBusy(listingId); setMessage('');
    try { const response = await fetch('/api/businesses/'+businessId+'/listings/'+listingId+'/submit', { method:'POST', credentials:'include' }); const data = await response.json(); if(!response.ok) throw new Error(data.message ?? 'Unable to submit listing.'); setMessage('Listing submitted for moderation.'); await load(); }
    catch(error) { setMessage(error instanceof Error ? error.message : 'Submission failed.'); }
    finally { setBusy(''); }
  }

  return (
    <Workspace kind="business" active="Listings" eyebrow="YOUR OFFERINGS" title="Listings" description="Create clear offers that help supporters choose with confidence.">
      <section className="workspace-panel">
        <h2>Create a listing</h2>
        {businesses.length === 0 ? (
          <p>No provider business is linked to this account. <a href="/business/register">Apply to register a business</a>.</p>
        ) : (
          <>
            <label>Business
              <select value={businessId} onChange={(event) => setBusinessId(event.target.value)}>
                {businesses.map((business) => <option key={business.id} value={business.id}>{business.displayName} · {business.status}</option>)}
              </select>
            </label>
            {selected?.status !== 'VERIFIED' && <p>Listing creation is locked until this business is verified.</p>}
            <form onSubmit={create}>
              <label>Listing title<input required minLength={3} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
              <label>Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} /></label>
              <label>Category
                <select required value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                  <option value="">Select category</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </label>
              <div className="form-grid">
                <label>Currency
                  <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
                    <option>UGX</option><option>USD</option><option>KES</option><option>TZS</option>
                  </select>
                </label>
                <label>Price
                  <input type="number" min={currencyDigits[currency] === 0 ? '1' : '0.01'} step={currencyDigits[currency] === 0 ? '1' : '0.01'} required value={price} onChange={(event) => setPrice(event.target.value)} />
                </label>
                <label>Available units<input type="number" min="0" step="1" required value={units} onChange={(event) => setUnits(event.target.value)} /></label>
              </div>
              <button className="primary-button" disabled={busy !== '' || selected?.status !== 'VERIFIED' || !categoryId}>{busy === 'create' ? 'Saving…' : 'Save draft listing →'}</button>
            </form>
          </>
        )}
        {message && <p className="form-message" role="status">{message}</p>}
      </section>
      <section className="workspace-panel">
        <h2>Your listings</h2>
        {selected?.listings?.length ? (
          <div className="workspace-table-wrap"><table><thead><tr><th>Listing</th><th>Status</th><th>Price</th><th>Units</th><th>Action</th></tr></thead><tbody>{selected.listings.map(listing=><tr key={listing.id}><td>{listing.title}</td><td>{listing.status}</td><td>{listing.currency} {fromMinorUnits(Number(listing.priceMinor),listing.currency).toLocaleString()}</td><td>{listing.inventory?.availableUnits??0}</td><td>{(listing.status==='DRAFT'||listing.status==='PAUSED')&&selected.status==='VERIFIED'?<button disabled={busy===listing.id} onClick={()=>submitForReview(listing.id)}>{busy===listing.id?'Submitting…':'Submit for review'}</button>:listing.status==='PENDING_REVIEW'?'Awaiting review':listing.status}</td></tr>)}</tbody></table></div>
        ) : <p>No listings have been created for this business.</p>}
      </section>
    </Workspace>
  );
}
