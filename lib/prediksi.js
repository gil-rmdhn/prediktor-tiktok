// Harus SAMA PERSIS dengan fungsi bersihkan() di Python (latih_model.py).
const ada = (obj, k) => Object.prototype.hasOwnProperty.call(obj, k);

export function bersihkan(teks, m) {
  const t = teks
    .toLowerCase()
    .replace(/http\S+/g, " ")
    .replace(/[^a-z\s]/g, " ")
    .replace(/(.)\1{2,}/g, "$1$1");
  const stop = new Set(m.stop);
  return t
    .split(/\s+/)
    .filter(Boolean)
    .map((k) => (ada(m.slang, k) ? m.slang[k] : k))
    .filter((k) => !stop.has(k) && k.length >= 2);
}

export function prediksi(teks, m) {
  const kata = bersihkan(teks, m);

  // unigram + bigram (sama seperti ngram_range=(1, 2))
  const fitur = [];
  kata.forEach((k, i) => {
    fitur.push(k);
    if (i + 1 < kata.length) fitur.push(k + " " + kata[i + 1]);
  });

  // TF-IDF: jumlah kemunculan x idf, lalu normalisasi L2
  const x = {};
  for (const f of fitur) {
    if (ada(m.vocab, f)) {
      const idx = m.vocab[f];
      x[idx] = (x[idx] || 0) + 1;
    }
  }
  const idxs = Object.keys(x);
  if (idxs.length === 0) return null;
  let norm = 0;
  for (const i of idxs) { x[i] *= m.idf[i]; norm += x[i] ** 2; }
  norm = Math.sqrt(norm) || 1;
  for (const i of idxs) x[i] /= norm;

  // SVM: skor = w.x + b  (> 0 berarti kelas "positive")
  let skor = m.svm.bias;
  for (const i of idxs) skor += x[i] * m.svm.coef[i];

  // Naive Bayes: log prior + jumlah(x * logprob), lalu softmax
  const ll = [...m.nb.prior];
  for (const i of idxs) m.nb.logprob.forEach((row, c) => { ll[c] += x[i] * row[i]; });
  const mx = Math.max(...ll);
  const e = ll.map((v) => Math.exp(v - mx));
  const tot = e.reduce((a, b) => a + b, 0);
  const prob = e.map((v) => v / tot);

  return {
    svm: { label: skor > 0 ? "positive" : "negative", skor },
    nb: {
      label: m.classes[prob.indexOf(Math.max(...prob))],
      probPositif: prob[m.classes.indexOf("positive")],
    },
    kataDikenal: idxs.length,
  };
}
