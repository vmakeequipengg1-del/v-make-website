import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
export const db = createClient(
  'https://hynpmjiobvwefspqtbkx.supabase.co',
  'sb_publishable_8eySd4jJJajUESoTOrUP4Q_znIGoFtM',
  { auth: { storage: window.sessionStorage } }
);
export const CATS = { mills: 'Mill', mixers: 'Mixer', vessels: 'Vessel', blenders: 'Blender', other: 'Other' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const slugify = s => s.toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
