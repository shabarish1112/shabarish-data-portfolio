export function createDraft(name: string, email: string, message: string, recipient: string) {
  name = name.trim(); email = email.trim(); message = message.trim();
  if (!name || name.length > 100) throw new Error('Please enter your name (up to 100 characters).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error('Please enter a valid email address.');
  if (message.length < 10 || message.length > 3000) throw new Error('Please describe your idea in 10–3000 characters.');
  const subject = encodeURIComponent(`Portfolio enquiry from ${name.replace(/[\r\n]/g, ' ')}`);
  const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nReply to: ${email}`);
  return `mailto:${recipient}?subject=${subject}&body=${body}`;
}
