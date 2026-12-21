export function WhatsAppSupport() {
  const message = "Hello FANLINK AFRICA, I am interested in listing my business and would like help with the onboarding process.";
  const href = `https://wa.me/256765517725?text=${encodeURIComponent(message)}`;

  return (
    <a
      className="whatsapp-support"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with FANLINK AFRICA on WhatsApp for business onboarding help"
      title="WhatsApp business onboarding support"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M16.04 3C8.88 3 3.06 8.8 3.06 15.94c0 2.28.6 4.5 1.75 6.45L3 29l6.8-1.78a13.1 13.1 0 0 0 6.24 1.58h.01c7.15 0 12.97-5.8 12.98-12.94A12.86 12.86 0 0 0 25.23 6.7 12.9 12.9 0 0 0 16.04 3Zm0 23.6h-.01a10.9 10.9 0 0 1-5.55-1.52l-.4-.24-4.03 1.05 1.08-3.92-.26-.4a10.7 10.7 0 0 1-1.65-5.63c0-5.98 4.88-10.84 10.88-10.84 2.9 0 5.63 1.13 7.68 3.18a10.77 10.77 0 0 1 3.18 7.67c0 5.98-4.88 10.85-10.92 10.85Zm5.97-8.13c-.33-.16-1.94-.96-2.24-1.07-.3-.11-.52-.16-.74.16-.22.33-.85 1.07-1.04 1.29-.19.22-.38.25-.71.08-.33-.16-1.39-.51-2.65-1.63-.98-.87-1.64-1.95-1.83-2.28-.19-.33-.02-.5.14-.66.15-.14.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.06-.41-.03-.57-.08-.16-.74-1.78-1.01-2.43-.26-.63-.53-.55-.74-.56l-.63-.01c-.22 0-.57.08-.87.41-.3.33-1.14 1.12-1.14 2.73s1.17 3.17 1.33 3.39c.16.22 2.3 3.5 5.57 4.9.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.1 1.94-.8 2.21-1.57.27-.77.27-1.43.19-1.57-.08-.14-.3-.22-.63-.38Z"/>
      </svg>
      <span>Business onboarding help</span>
    </a>
  );
}
