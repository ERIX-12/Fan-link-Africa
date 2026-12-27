import { addTerm } from './subscription.rules';

const end = (start: string, interval: 'MONTHLY' | 'ANNUAL') => addTerm(new Date(start), interval).toISOString();

describe('addTerm', () => {
  it('keeps the same day and time for an ordinary month', () => {
    expect(end('2027-03-15T09:30:00.000Z', 'MONTHLY')).toBe('2027-04-15T09:30:00.000Z');
  });
  it('does not spill into the following month', () => {
    expect(end('2027-01-31T00:00:00.000Z', 'MONTHLY')).toBe('2027-02-28T00:00:00.000Z');
  });
  it('handles a leap day on an annual plan', () => {
    expect(end('2028-02-29T00:00:00.000Z', 'ANNUAL')).toBe('2029-02-28T00:00:00.000Z');
  });
});
