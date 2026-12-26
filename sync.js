// Sinkron dengan Google Sheets lewat Apps Script. Logika inti murni (bisa diuji di Node).
(function (root) {
  const hash = o => JSON.stringify(o);
  const COLS = ['id', 'tanggal', 'jenis', 'akun', 'ke_akun', 'kategori', 'vendor', 'catatan', 'nominal', 'tag', 'tagihan_id', 'bulan_tagihan', 'target_id', 'sumber', 'merchant'];
  const uuid = () => root.crypto.randomUUID();

  // Transaksi aplikasi (pakai id) <-> baris sheet (pakai nama, enak dibaca)
  function toRow(t, db) {
    const name = (list, id) => (list.find(x => x.id === id) || {}).name || '';
    return { id: t.id, tanggal: t.date, jenis: t.type, akun: name(db.accounts, t.account_id), ke_akun: name(db.accounts, t.to_account_id),
      kategori: name(db.categories, t.category_id), vendor: t.vendor || '', catatan: t.note || '', nominal: t.amount, tag: (t.tags || []).join(','),
      tagihan_id: t.bill_id || '', bulan_tagihan: t.bill_month || '', target_id: t.goal_id || '', sumber: t.source || '', merchant: t.merchant || '' };
  }
  function account(db, name) {
    if (!name) return null;
    let a = db.accounts.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (!a) db.accounts.push(a = { id: uuid(), name, opening: 0, sort: db.accounts.length });
    return a.id;
  }
  function category(db, name, type) {
    if (type !== 'expense' && type !== 'income') return null;
    const want = name || (type === 'expense' ? 'Others' : 'Additional Income');
    let c = db.categories.find(x => x.kind === type && x.name.toLowerCase() === want.toLowerCase());
    if (!c) db.categories.push(c = { id: uuid(), name: want, kind: type, grp: type === 'income' ? want : 'Others', sort: 999 });
    return c.id;
  }
  function fromRow(r, db) {
    const t = { id: r.id, date: r.tanggal, type: r.jenis, account_id: account(db, r.akun), to_account_id: r.jenis === 'transfer' ? account(db, r.ke_akun) : null,
      category_id: category(db, r.kategori, r.jenis), vendor: r.vendor || '', note: r.catatan || '', amount: Number(r.nominal) };
    if (r.tag) t.tags = String(r.tag).split(',').filter(Boolean);
    if (r.tagihan_id) Object.assign(t, { bill_id: r.tagihan_id, bill_month: r.bulan_tagihan });
    if (r.target_id) t.goal_id = r.target_id;
    if (r.sumber) t.source = r.sumber;
    if (r.merchant) t.merchant = r.merchant;
    return t;
  }
  const stateOf = db => ({ accounts: db.accounts, categories: db.categories, bills: db.bills || [], budgets: db.budgets || [], goals: db.goals || [], removed: db.removed || [], ...(db.assets ? { assets: db.assets } : {}), ...(db.logos && Object.keys(db.logos).length ? { logos: db.logos } : {}) });
  // Logo digabung per nama: yang paling baru menang (u kosong = dihapus), supaya logo perangkat lain tidak tertimpa
  function mergeLogos(a, b) {
    const out = {};
    Object.keys(Object.assign({}, a, b)).sort().forEach(k => {
      const x = (a || {})[k], y = (b || {})[k];
      out[k] = !x || (y && y.t > x.t) ? { u: y.u, t: y.t } : { u: x.u, t: x.t };
    });
    return out;
  }
  const canon = row => hash(COLS.map(c => String(row[c] === undefined || row[c] === null ? '' : row[c])));

  // db: data aplikasi, snap: keadaan saat sinkron terakhir, call(action, body) -> Promise
  async function run(db, snap, call) {
    const real = db.transactions.filter(t => !t.demo), demo = db.transactions.filter(t => t.demo);
    const rows = real.map(t => toRow(t, db));
    const before = (snap && snap.tx) || {}, here = new Set(rows.map(r => r.id));
    const upsert = rows.filter(r => before[r.id] !== canon(r));
    const remove = Object.keys(before).filter(id => !here.has(id));
    // Pengaman: data lokal yang hilang tidak boleh menghapus isi sheet
    if (remove.length > 20 && remove.length > Object.keys(before).length / 2) throw new Error(`${remove.length} transaksi hilang di perangkat ini. Sinkron dihentikan; pakai "Ambil ulang dari Sheets".`);
    const stateChanged = !!snap && snap.state !== hash(stateOf(db));
    if (upsert.length || remove.length || stateChanged) {
      if (stateChanged) {
        const now = await call('pull', {});
        if (!now.ok) throw new Error(now.error);
        db = Object.assign({}, db, { logos: mergeLogos(now.state && now.state.logos, db.logos) });
      }
      const res = await call('push', { upsert, remove, state: stateChanged ? stateOf(db) : undefined });
      if (!res.ok) throw new Error(res.error);
    }
    const got = await call('pull', {});
    if (!got.ok) throw new Error(got.error);
    const demoRows = demo.map(t => toRow(t, db));
    const next = Object.assign({}, db, got.state ? JSON.parse(hash(got.state)) : stateOf(db));
    next.logos = mergeLogos(db.logos, got.state && got.state.logos);
    next.accounts = next.accounts.slice(); next.categories = next.categories.slice();
    const tx = got.transaksi.map(r => fromRow(r, next));
    next.transactions = tx.concat(demoRows.map(r => Object.assign(fromRow(r, next), { demo: true })));
    // Sheet belum punya pengaturan, atau belum punya logo perangkat ini: kirim
    if (!got.state || hash(mergeLogos(got.state.logos)) !== hash(next.logos)) { const res = await call('push', { state: stateOf(next) }); if (!res.ok) throw new Error(res.error); }
    const done = {};
    tx.forEach(t => done[t.id] = canon(toRow(t, next)));
    return { db: next, snap: { tx: done, state: hash(stateOf(next)) }, drafts: got.draf, sent: upsert.length, removed: remove.length };
  }
  // Draf server menjadi draf layar yang sama dengan hasil screenshot
  function toDraft(r, db) {
    return { server: true, source: r.sumber, merchant: r.merchant, raw: '', date: r.tanggal, type: r.jenis, amount: Number(r.nominal), vendor: r.vendor,
      note: [r.jam, r.catatan].filter(Boolean).join(' · '), account_id: account(db, r.akun), to_account_id: r.jenis === 'transfer' ? account(db, r.ke_akun) : null,
      category_id: category(db, r.kategori, r.jenis), on: true, hints: [], why: r.alasan && !/^(BNI|BNI \+ BTN)$/.test(r.alasan) ? r.alasan : '' };
  }
  const snapshotOf = db => {
    const tx = {};
    db.transactions.filter(t => !t.demo).forEach(t => tx[t.id] = canon(toRow(t, db)));
    return { tx, state: hash(stateOf(db)) };
  };
  const api = { run, mergeLogos, toRow, fromRow, toDraft, snapshotOf };
  if (typeof module !== 'undefined') module.exports = api; else root.Sync = api;
})(typeof window !== 'undefined' ? window : globalThis);
