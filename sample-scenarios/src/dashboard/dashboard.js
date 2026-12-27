/**
 * Scenario 2: Meridian Ops Dashboard (Level 1 — Clean Functional)
 * Zero animation libraries. Crisp 120-200ms CSS transitions, sliding tab pill,
 * instant ledger filtering/sorting, slide-over record drawer, and Ctrl+K command palette.
 */
import './dashboard.css';

const RECORDS = [
  { id: 'INV-8841', account: 'Nordic Freight Logistics', tier: 'Enterprise Annual', status: 'Paid', amount: 142500, due: '2026-12-04', owner: 'M. Lindqvist', terms: 'Net 30 · ACH Auto-Debit', notes: 'Renewed 3-year SLA covering 480 regional dispatch seats.' },
  { id: 'INV-8842', account: 'Helios Semiconductor', tier: 'Enterprise Annual', status: 'Pending', amount: 88200, due: '2026-12-29', owner: 'R. Patel', terms: 'Net 45 · Wire', notes: 'Awaiting procurement PO counter-signature from Munich HQ.' },
  { id: 'INV-8843', account: 'Kestrel BioLabs', tier: 'Scale Platform', status: 'Paid', amount: 54000, due: '2026-12-10', owner: 'S. Chen', terms: 'Net 15 · ACH', notes: 'Includes HIPAA audit telemetry module expansion.' },
  { id: 'INV-8844', account: 'Vanguard Rail Systems', tier: 'Enterprise Annual', status: 'Overdue', amount: 70150, due: '2026-12-01', owner: 'D. Kowalski', terms: 'Net 30 · Wire', notes: 'Automated reminder #2 sent; AP confirmed batch payout Friday.' },
  { id: 'INV-8845', account: 'Aurelia Hospitality Group', tier: 'Scale Platform', status: 'Paid', amount: 39800, due: '2026-12-12', owner: 'E. Torres', terms: 'Net 15 · Card', notes: 'Settled 3 days ahead of schedule.' },
  { id: 'INV-8846', account: 'Cinder Robotics Corp', tier: 'Enterprise Annual', status: 'Pending', amount: 130200, due: '2027-01-05', owner: 'M. Lindqvist', terms: 'Net 30 · ACH', notes: 'Q1 hardware telemetry cluster expansion included.' },
  { id: 'INV-8847', account: 'Oakhaven Health Network', tier: 'Scale Platform', status: 'Paid', amount: 61400, due: '2026-12-15', owner: 'S. Chen', terms: 'Net 30 · ACH', notes: 'Zero SLA exceptions recorded this quarter.' },
];

let activeStatus = 'all';
let query = '';
let sortKey = 'id';
let sortDir = 1;

const tbody = document.querySelector('#ledger-body');
const live = document.querySelector('#ops-live');
const tabs = Array.from(document.querySelectorAll('.ops-tab'));
const pill = document.querySelector('#tab-indicator');

function positionPill(activeBtn) {
  if (!pill || !activeBtn) return;
  pill.style.width = `${activeBtn.offsetWidth}px`;
  pill.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
}

function renderRows() {
  const filtered = RECORDS.filter((r) => {
    const matchStatus = activeStatus === 'all' || r.status === activeStatus;
    const q = query.trim().toLowerCase();
    const matchQ = !q || r.account.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
    return matchStatus && matchQ;
  }).sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    return typeof av === 'number' ? (av - bv) * sortDir : String(av).localeCompare(String(bv)) * sortDir;
  });

  tbody.innerHTML = filtered
    .map(
      (r) => `
      <tr tabindex="0" data-rec="${r.id}">
        <td class="mono" style="font-weight:600">${r.id}</td>
        <td style="font-weight:600">${r.account}</td>
        <td style="color:#526071">${r.tier}</td>
        <td><span class="status-badge ${r.status}">${r.status}</span></td>
        <td class="num mono" style="font-weight:600">$${r.amount.toLocaleString()}</td>
        <td class="mono" style="color:#526071">${r.due}</td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('tr').forEach((tr) => {
    const open = () => openRecord(tr.dataset.rec);
    tr.addEventListener('click', open);
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });

  live.textContent = `Showing ${filtered.length} ledger records.`;
}

// Sliding Tab Indicator
tabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeStatus = btn.dataset.status;
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === btn)));
    positionPill(btn);
    renderRows();
  });
});

window.addEventListener('resize', () => {
  const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
  positionPill(current);
});

// Search & Sort
document.querySelector('#ledger-search').addEventListener('input', (e) => {
  query = e.target.value;
  renderRows();
});

document.querySelectorAll('.sort-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.sort;
    if (sortKey === key) sortDir *= -1;
    else { sortKey = key; sortDir = 1; }
    renderRows();
  });
});

// Sidebar View Switch
const viewTitles = {
  overview: 'Revenue & Receivables',
  invoices: 'Invoices & Accounts Receivable',
  accounts: 'Enterprise Accounts Directory',
};
document.querySelectorAll('.ops-nav-item').forEach((item) => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.ops-nav-item').forEach((n) => n.removeAttribute('aria-current'));
    item.setAttribute('aria-current', 'page');
    document.querySelector('#ops-heading').textContent = viewTitles[item.dataset.view];
  });
});

// Record Inspector Drawer
const recBackdrop = document.querySelector('#record-backdrop');
const recClose = document.querySelector('#rec-close');
function openRecord(id) {
  const r = RECORDS.find((x) => x.id === id);
  if (!r) return;
  document.querySelector('#rec-id').textContent = `${r.id} · ${r.tier}`;
  document.querySelector('#rec-title').textContent = r.account;
  document.querySelector('#rec-body').innerHTML = `
    <div><span class="status-badge ${r.status}">${r.status}</span></div>
    <dl class="rec-dl">
      <div><dt>Invoice Total</dt><dd class="mono" style="font-size:1.35rem">$${r.amount.toLocaleString()}</dd></div>
      <div><dt>Due Date</dt><dd class="mono">${r.due}</dd></div>
      <div><dt>Account Owner</dt><dd>${r.owner}</dd></div>
      <div><dt>Billing Terms</dt><dd>${r.terms}</dd></div>
      <div><dt>Operational Notes</dt><dd style="font-weight:400;color:#526071">${r.notes}</dd></div>
    </dl>
  `;
  recBackdrop.hidden = false;
  recClose.focus();
}
function closeRecord() { recBackdrop.hidden = true; }
recClose.addEventListener('click', closeRecord);
recBackdrop.addEventListener('click', (e) => { if (e.target === recBackdrop) closeRecord(); });

// Command Palette (Ctrl+K)
const cmdBackdrop = document.querySelector('#cmd-backdrop');
const cmdInput = document.querySelector('#cmd-input');
const cmdList = document.querySelector('#cmd-list');
const COMMANDS = [
  { label: 'Filter: Overdue Invoices', shortcut: 'Filter', run: () => tabs.find((t) => t.dataset.status === 'Overdue').click() },
  { label: 'Filter: Pending Approvals', shortcut: 'Filter', run: () => tabs.find((t) => t.dataset.status === 'Pending').click() },
  { label: 'Filter: Show All Records', shortcut: 'Reset', run: () => tabs.find((t) => t.dataset.status === 'all').click() },
  ...RECORDS.map((r) => ({ label: `Inspect ${r.account} (${r.id})`, shortcut: `$${r.amount.toLocaleString()}`, run: () => openRecord(r.id) })),
];

function renderCmd(q = '') {
  const items = COMMANDS.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
  cmdList.innerHTML = items.map((c, i) => `<li><button type="button" data-ci="${i}"><span>${c.label}</span><span class="mono" style="color:#64748b;font-size:0.75rem">${c.shortcut}</span></button></li>`).join('');
  cmdList.querySelectorAll('button').forEach((b) =>
    b.addEventListener('click', () => { items[Number(b.dataset.ci)].run(); closeCmd(); })
  );
}
function openCmd() { cmdBackdrop.hidden = false; cmdInput.value = ''; renderCmd(''); cmdInput.focus(); }
function closeCmd() { cmdBackdrop.hidden = true; }

document.querySelector('#open-cmd').addEventListener('click', openCmd);
cmdInput.addEventListener('input', (e) => renderCmd(e.target.value));
cmdBackdrop.addEventListener('click', (e) => { if (e.target === cmdBackdrop) closeCmd(); });
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); }
  if (e.key === 'Escape') { closeCmd(); closeRecord(); }
});

document.querySelector('#export-btn').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  btn.textContent = 'Exported ✓';
  live.textContent = 'Ledger CSV exported.';
  setTimeout(() => (btn.textContent = 'Export CSV'), 1200);
});

renderRows();
requestAnimationFrame(() => positionPill(tabs[0]));
