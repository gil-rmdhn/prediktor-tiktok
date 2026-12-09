"use client";
import { useEffect, useState } from "react";
import { prediksi } from "../lib/prediksi";

const CONTOH = [
  "Aplikasinya bagus banget, seru dan menghibur",
  "Sering error dan lag, tidak bisa dibuka, kecewa",
  "Bagus sih, tapi sering lag dan iklannya banyak",
];
const NAMA = { positive: "😊 POSITIF", negative: "😠 NEGATIF" };

export default function Home() {
  const [model, setModel] = useState(null);
  const [galat, setGalat] = useState("");
  const [teks, setTeks] = useState("");

  useEffect(() => {
    fetch("/model.json")
      .then((r) => { if (!r.ok) throw new Error("model.json tidak ditemukan"); return r.json(); })
      .then(setModel)
      .catch((e) => setGalat(e.message));
  }, []);

  const ada = model && teks.trim().length > 0;
  const hasil = ada ? prediksi(teks, model) : null;
  const beda = hasil && hasil.nb.label !== hasil.svm.label;

  return (
    <main>
      <h1>Prediktor Sentimen Ulasan TikTok</h1>
      <p className="sub">Ketik ulasan berbahasa Indonesia. Naive Bayes dan SVM memprediksi secara berdampingan.</p>

      <textarea value={teks} onChange={(e) => setTeks(e.target.value)} placeholder="Ketik ulasan di sini..." />
      <div className="contoh">
        {CONTOH.map((c) => (<button key={c} onClick={() => setTeks(c)}>{c}</button>))}
      </div>

      {galat && <div className="info">Gagal memuat model: {galat}</div>}
      {!model && !galat && <p className="sub">Memuat model...</p>}
      {ada && !hasil && <div className="info">Kata-kata pada ulasan ini belum dikenal model, jadi tidak bisa diprediksi.</div>}

      {hasil && (
        <>
          <div className="grid">
            <div className={`kartu ${hasil.nb.label}`}>
              <h2>Naive Bayes</h2>
              <div className="hasil">{NAMA[hasil.nb.label]}</div>
              <small>Probabilitas positif: {(hasil.nb.probPositif * 100).toFixed(1)}%</small>
            </div>
            <div className={`kartu ${hasil.svm.label}`}>
              <h2>SVM</h2>
              <div className="hasil">{NAMA[hasil.svm.label]}</div>
              <small>Skor margin: {hasil.svm.skor.toFixed(2)} (di atas 0 = positif)</small>
            </div>
          </div>
          {beda && <div className="info">⚠ Kedua model berbeda pendapat untuk ulasan ini.</div>}
          <p className="sub" style={{ marginTop: 12 }}>Fitur dikenali model: {hasil.kataDikenal}</p>
        </>
      )}

      <p className="catatan">
        Demo penelitian: model dilatih dari 3.996 ulasan TikTok di Google Play Store dengan label turunan peringkat
        bintang. Akurasi pada data uji sekitar 71% (Naive Bayes 70,70%, SVM 71,00%), sehingga prediksi bisa salah,
        terutama untuk ulasan bernada campuran atau sarkasme. Skor margin SVM bukan probabilitas.
      </p>
    </main>
  );
}
