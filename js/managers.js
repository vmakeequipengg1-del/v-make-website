import { db, esc } from './db.js';
const box = document.getElementById('managers');
const msg = t => document.getElementById('msg').textContent = t;

async function call(body) {
  const { data, error } = await db.functions.invoke('managers', { body });
  if (error || data.error) { msg(error?.message || data.error); return null; }
  return data;
}

export async function load() {
  const data = await call({ action: 'list' });
  if (!data) return;
  box.innerHTML = `<h2>Managers</h2><form><input name="email" type="email" placeholder="New manager email" required>
    <input name="password" type="password" placeholder="Password (8+ characters)" minlength="8" autocomplete="new-password" required>
    <button class="btn btn-primary">Add manager</button></form>` + data.managers.map(m => `<div class="row"><span>${esc(m.email)}</span>
    <button class="btn btn-outline-dark btn-sm" data-act="password" data-id="${m.id}">New password</button>
    <button class="btn btn-outline-dark btn-sm" data-act="remove" data-id="${m.id}">Remove</button></div>`).join('');
}

box.onsubmit = async e => {
  e.preventDefault();
  if (await call({ action: 'add', ...Object.fromEntries(new FormData(e.target)) })) { msg('Manager added'); load(); }
};
box.onclick = async e => {
  const { act, id } = e.target.dataset;
  if (!act) return;
  let password;
  if (act === 'password') {
    password = prompt('New password (8+ characters)');
    if (!password || password.length < 8) return msg('Password not changed');
  } else if (!confirm('Remove this manager?')) return;
  if (await call({ action: act, id, password })) { msg('Done'); load(); }
};
