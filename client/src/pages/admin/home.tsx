import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Save, Loader2, CheckCircle, Type, BarChart3, Image as ImageIcon } from "lucide-react";

interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroButtonText: string;
  heroImage: string;
  statProyek: string;
  statTahun: string;
  statKlien: string;
  statKepuasan: string;
  aboutTitle: string;
  aboutDesc1: string;
  aboutDesc2: string;
}

const defaultContent: HomeContent = {
  heroTitle: "Menciptakan desain, yang berbicara tentang dan untuk Anda",
  heroSubtitle: "Kami percaya bahwa dengan berkomunikasi dengan Anda, kami dapat menghasilkan solusi khusus yang dibuat secara profesional.",
  heroButtonText: "Konsultasi Sekarang",
  heroImage: "",
  statProyek: "250",
  statTahun: "27",
  statKlien: "150",
  statKepuasan: "98",
  aboutTitle: "Tentang Studio Kami",
  aboutDesc1: "DIEGMA adalah studio arsitektur dan desain interior yang berdedikasi untuk menciptakan ruang yang fungsional, estetis, dan bermakna.",
  aboutDesc2: "Dengan tim yang terdiri dari para profesional berpengalaman, kami menawarkan solusi desain komprehensif mulai dari konsep awal hingga implementasi akhir.",
};

type TabType = "hero" | "gambar-hero" | "stats" | "about";

const inputClass = "w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#FFD700] focus:ring-2 focus:ring-[#FFD700]/20 transition-all";

export default function AdminHalamanHome() {
  const [content, setContent] = useState<HomeContent>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("hero");

  useEffect(() => {
    const fetch = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "main"));
        if (snap.exists()) setContent({ ...defaultContent, ...snap.data() as HomeContent });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true); setSaved(false);
    try {
      await setDoc(doc(db, "settings", "main"), content, { merge: true });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error(e);
      alert("Gagal menyimpan. Coba lagi.");
    } finally { setSaving(false); }
  };

  const set = (key: keyof HomeContent, val: string) =>
    setContent(prev => ({ ...prev, [key]: val }));

  const tabs: { key: TabType; label: string; icon: any }[] = [
    { key: "hero",       label: "Section Hero",       icon: Type      },
    { key: "gambar-hero",label: "Gambar Hero",         icon: ImageIcon },
    { key: "stats",      label: "Angka Statistik",     icon: BarChart3 },
    { key: "about",      label: "Preview Tentang Kami",icon: Type      },
  ];

  if (loading) return (
    <ProtectedRoute>
      <AdminLayout title="Halaman Home">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-[#FFD700]" />
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );

  return (
    <ProtectedRoute>
      <AdminLayout title="Halaman Home">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeTab === t.key ? "bg-black text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}>
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Section Hero */}
        {activeTab === "hero" && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
            <h3 className="font-bold text-gray-900">Konten Section Hero</h3>
            <p className="text-sm text-gray-500">Bagian pertama yang dilihat pengunjung ketika membuka website.</p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Judul Utama (Hero Title)</label>
              <textarea rows={3} value={content.heroTitle} onChange={e => set("heroTitle", e.target.value)}
                placeholder="Judul besar halaman utama..." className={`${inputClass} resize-none`} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Subjudul / Deskripsi</label>
              <textarea rows={3} value={content.heroSubtitle} onChange={e => set("heroSubtitle", e.target.value)}
                placeholder="Deskripsi singkat di bawah judul..." className={`${inputClass} resize-none`} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Teks Tombol CTA</label>
              <input value={content.heroButtonText} onChange={e => set("heroButtonText", e.target.value)}
                placeholder="Konsultasi Sekarang" className={inputClass} />
            </div>
            <SaveButton saving={saving} saved={saved} onSave={handleSave} />
          </div>
        )}

        {/* Gambar Hero */}
        {activeTab === "gambar-hero" && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
            <h3 className="font-bold text-gray-900">Gambar Hero</h3>
            <p className="text-sm text-gray-500">
              Gambar besar yang tampil di halaman Beranda di bawah judul utama. Masukkan URL gambar dari internet.
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">URL Gambar Hero</label>
              <input value={content.heroImage} onChange={e => set("heroImage", e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className={inputClass} />
              <p className="text-xs text-gray-400 mt-1">
                Gunakan link dari Unsplash, ibb.co, Imgur, atau hosting gambar lainnya. Rasio ideal: landscape / 16:9.
              </p>
            </div>
            {content.heroImage ? (
              <div className="rounded-xl overflow-hidden border border-gray-200">
                <img src={content.heroImage} alt="Hero preview"
                  className="w-full h-64 object-cover"
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
              </div>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-gray-200 h-48 flex flex-col items-center justify-center text-gray-300 gap-2">
                <ImageIcon className="w-10 h-10" />
                <p className="text-sm">Preview gambar akan muncul di sini</p>
              </div>
            )}
            <SaveButton saving={saving} saved={saved} onSave={handleSave} />
          </div>
        )}

        {/* Angka Statistik */}
        {activeTab === "stats" && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
            <h3 className="font-bold text-gray-900">Angka Statistik</h3>
            <p className="text-sm text-gray-500">Angka-angka pencapaian yang tampil di halaman utama. Isi angka saja tanpa simbol.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jumlah Proyek</label>
                <input type="number" value={content.statProyek} onChange={e => set("statProyek", e.target.value)}
                  placeholder="250" className={inputClass} />
                <p className="text-xs text-gray-400 mt-1">Tampil sebagai: 250+</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tahun Pengalaman</label>
                <input type="number" value={content.statTahun} onChange={e => set("statTahun", e.target.value)}
                  placeholder="27" className={inputClass} />
                <p className="text-xs text-gray-400 mt-1">Tampil sebagai: 27+</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jumlah Klien</label>
                <input type="number" value={content.statKlien} onChange={e => set("statKlien", e.target.value)}
                  placeholder="150" className={inputClass} />
                <p className="text-xs text-gray-400 mt-1">Tampil sebagai: 150+</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tingkat Kepuasan (%)</label>
                <input type="number" value={content.statKepuasan} onChange={e => set("statKepuasan", e.target.value)}
                  placeholder="98" className={inputClass} />
                <p className="text-xs text-gray-400 mt-1">Tampil sebagai: 98%</p>
              </div>
            </div>
            <SaveButton saving={saving} saved={saved} onSave={handleSave} />
          </div>
        )}

        {/* Preview Tentang Kami di Home */}
        {activeTab === "about" && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
            <h3 className="font-bold text-gray-900">Section "Tentang Studio Kami" di Beranda</h3>
            <p className="text-sm text-gray-500">Teks preview tentang studio yang tampil di halaman utama (bukan halaman Tentang Kami penuh).</p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Judul Section</label>
              <input value={content.aboutTitle} onChange={e => set("aboutTitle", e.target.value)}
                placeholder="Tentang Studio Kami" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Paragraf 1</label>
              <textarea rows={3} value={content.aboutDesc1} onChange={e => set("aboutDesc1", e.target.value)}
                placeholder="Deskripsi singkat studio..." className={`${inputClass} resize-none`} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Paragraf 2</label>
              <textarea rows={3} value={content.aboutDesc2} onChange={e => set("aboutDesc2", e.target.value)}
                placeholder="Paragraf kedua..." className={`${inputClass} resize-none`} />
            </div>
            <SaveButton saving={saving} saved={saved} onSave={handleSave} />
          </div>
        )}
      </AdminLayout>
    </ProtectedRoute>
  );
}

function SaveButton({ saving, saved, onSave }: { saving: boolean; saved: boolean; onSave: () => void }) {
  return (
    <div className="flex items-center gap-4 pt-2">
      <button onClick={onSave} disabled={saving}
        className="flex items-center gap-2 bg-[#FFD700] text-black px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-[#FFD700]/90 transition-colors disabled:opacity-60">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? "Menyimpan..." : "Simpan"}
      </button>
      {saved && (
        <span className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
          <CheckCircle className="w-4 h-4" /> Tersimpan!
        </span>
      )}
    </div>
  );
}
