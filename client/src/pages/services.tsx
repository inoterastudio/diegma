import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { motion } from "framer-motion";
import { ArrowRight, ImageIcon, Loader2, Check, Clock, CheckSquare, Sparkles, PencilRuler, HardHat, Sofa } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, getDoc, doc } from "firebase/firestore";

interface LayananItem {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  startPrice: string;
}

const WA_NUMBER = "6281239243317";

const CATEGORY_CONFIG = [
  {
    key: "interior-eksterior",
    title: "Desain Interior & Eksterior",
    description: "Layanan desain komprehensif untuk menciptakan ruang yang fungsional, estetis, dan sesuai dengan kebutuhan Anda.",
    icon: <PencilRuler className="w-6 h-6 text-[#FFD700]" />,
    benefits: [
      "Desain yang disesuaikan dengan kebutuhan dan gaya hidup Anda",
      "Pendekatan holistik yang menggabungkan estetika dan fungsionalitas",
      "Penggunaan material berkualitas tinggi dengan perhatian pada detail",
      "Proses kolaboratif yang melibatkan Anda dalam setiap tahapan",
    ],
  },
  {
    key: "konstruksi",
    title: "Konstruksi",
    description: "Implementasi proyek yang profesional dengan fokus pada kualitas, efisiensi, dan kepatuhan terhadap standar keamanan.",
    icon: <HardHat className="w-6 h-6 text-[#FFD700]" />,
    benefits: [
      "Manajemen proyek yang efisien dan tepat waktu",
      "Tim berpengalaman dengan keahlian teknis tinggi",
      "Kepatuhan terhadap standar keamanan dan kualitas",
      "Komunikasi transparan selama proses konstruksi",
    ],
  },
  {
    key: "furniture",
    title: "Furniture",
    description: "Desain dan produksi furniture custom yang menggabungkan estetika, fungsionalitas, dan kualitas terbaik.",
    icon: <Sofa className="w-6 h-6 text-[#FFD700]" />,
    benefits: [
      "Desain furniture yang sesuai dengan ruang dan kebutuhan spesifik",
      "Penggunaan material berkualitas tinggi dan tahan lama",
      "Kualitas craftsmanship dengan perhatian pada detail",
      "Memberikan sentunya estetika dan fungsi",
    ],
  },
];

const QUALITY_BADGES = [
  { icon: <CheckSquare className="w-6 h-6 text-[#FFD700]" />, title: "Kualitas Premium", desc: "Tingkat layanan kami diukur berdasarkan standar kualitas tertinggi untuk memastikan hasil yang memuaskan." },
  { icon: <Clock className="w-6 h-6 text-[#FFD700]" />, title: "Tepat Waktu", desc: "Kami berkomitmen untuk menyelesaikan setiap proyek sesuai dengan jadwal dan timeline yang ditetapkan." },
  { icon: <Check className="w-6 h-6 text-[#FFD700]" />, title: "Hasil Terjamin", desc: "Kami menjamin kepuasan Anda dengan memberikan hasil yang sesuai dengan ekspektasi dan spesifikasi awal." },
  { icon: <Sparkles className="w-6 h-6 text-[#FFD700]" />, title: "Inovasi", desc: "Pemikiran inovatif selalu di terapkan dalam setiap proyek untuk menghadirkan solusi desain yang unik dan tepat guna." },
];

export default function ServicesPage() {
  const [services, setServices] = useState<LayananItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [catImages, setCatImages] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [q_snap, img_snap] = await Promise.all([
          getDocs(query(collection(db, "layanan"), orderBy("createdAt", "desc"))),
          getDoc(doc(db, "settings", "layanan-images")),
        ]);
        setServices(q_snap.docs.map(d => ({ id: d.id, ...d.data() } as LayananItem)));
        if (img_snap.exists()) setCatImages(img_snap.data() as Record<string, string>);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const getByCategory = (key: string) => services.filter(s => s.category === key);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Layanan Kami</h1>
            <div className="w-20 h-1 bg-[#FFD700] mx-auto mb-6" />
            <p className="text-[#4A4A4A] max-w-2xl mx-auto text-lg">
              Kami menawarkan berbagai layanan desain dan konstruksi untuk memenuhi kebutuhan proyek Anda, dari konsep awal hingga implementasi akhir.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Quality Badges */}
      <section className="py-12 bg-white border-y border-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {QUALITY_BADGES.map((badge, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center text-center p-6 rounded-2xl bg-white border border-gray-100 shadow-sm"
              >
                <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-4">{badge.icon}</div>
                <h3 className="font-bold text-gray-900 mb-2">{badge.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{badge.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Sections */}
      {loading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-10 h-10 animate-spin text-[#FFD700]" />
        </div>
      ) : (
        CATEGORY_CONFIG.map((cat, catIdx) => {
          const items = getByCategory(cat.key);
          const isEven = catIdx % 2 === 0;
          const firstItem = items[0];

          return (
            <section key={cat.key} className={`py-20 bg-white ${catIdx > 0 ? "border-t border-gray-100" : ""}`}>
              <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Category Header */}
                <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16 ${!isEven ? "lg:grid-flow-dense" : ""}`}>
                  {/* Text */}
                  <motion.div
                    initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                    whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                    className={!isEven ? "lg:col-start-2" : ""}
                  >
                    <div className="w-12 h-12 bg-[#FFD700]/10 rounded-xl flex items-center justify-center mb-6">
                      {cat.icon}
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">{cat.title}</h2>
                    <p className="text-gray-500 mb-6 leading-relaxed">{cat.description}</p>
                    <div className="mb-8">
                      <p className="text-sm font-semibold text-gray-700 mb-3">Keuntungan</p>
                      <ul className="space-y-2">
                        {cat.benefits.map((b, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                            <span className="w-5 h-5 bg-[#FFD700]/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <Check className="w-3 h-3 text-[#B8860B]" />
                            </span>
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <a
                      href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo DIEGMA, saya tertarik dengan layanan *${cat.title}*. Boleh info lebih lanjut?`)}`}
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#FFD700] text-black text-sm font-bold px-6 py-3 rounded-xl hover:bg-[#FFD700]/90 transition-colors"
                    >
                      Konsultasi Sekarang <ArrowRight className="w-4 h-4" />
                    </a>
                  </motion.div>

                  {/* Image */}
                  <motion.div
                    initial={{ opacity: 0, x: isEven ? 30 : -30 }}
                    whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                    className={!isEven ? "lg:col-start-1 lg:row-start-1" : ""}
                  >
                    <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-gray-100">
                      {firstItem?.image ? (
                        <img src={firstItem.image} alt={cat.title}
                          className="w-full h-full object-cover"
                          onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-16 h-16 text-gray-300" />
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                        <span className="text-white font-semibold">{cat.title}</span>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Sub-service Cards */}
                {items.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold text-gray-900">Layanan {cat.title}</h3>
                      <span className="text-sm text-[#B8860B] font-medium">{items.length} Layanan Tersedia</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {items.map((item, i) => (
                        <motion.div key={item.id}
                          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                          className="group bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
                        >
                          <div className="h-40 bg-gray-100 overflow-hidden">
                            {item.image ? (
                              <img src={item.image} alt={item.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ImageIcon className="w-8 h-8 text-gray-300" />
                              </div>
                            )}
                          </div>
                          <div className="p-4">
                            <h4 className="font-semibold text-sm text-gray-900 mb-1 line-clamp-2">{item.title}</h4>
                            {item.description && (
                              <p className="text-xs text-gray-500 line-clamp-2 mb-3">{item.description}</p>
                            )}
                            {item.startPrice && (
                              <p className="text-xs font-semibold text-[#B8860B] mb-3">
                                Rp {Number(item.startPrice).toLocaleString("id-ID")}
                              </p>
                            )}
                            <a
                              href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo DIEGMA, saya tertarik dengan layanan *${item.title}*. Boleh info lebih lanjut?`)}`}
                              target="_blank" rel="noopener noreferrer"
                              className="text-xs font-medium text-gray-500 hover:text-[#B8860B] flex items-center gap-1 transition-colors"
                            >
                              Pelajari Lebih Lanjut <ArrowRight className="w-3 h-3" />
                            </a>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state per category */}
                {items.length === 0 && (
                  <div className="border border-dashed border-gray-200 rounded-2xl p-10 text-center">
                    <p className="text-gray-400 text-sm">Layanan untuk kategori ini akan segera hadir.</p>
                  </div>
                )}
              </div>
            </section>
          );
        })
      )}

      {/* CTA Section */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} className="bg-black rounded-3xl p-12 text-center"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Butuh Konsultasi?</h2>
            <p className="text-gray-300 mb-8 max-w-xl mx-auto">
              Tim profesional kami siap membantu Anda menemukan solusi desain yang sesuai dengan kebutuhan dan anggaran Anda.
            </p>
            <a
              href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo DIEGMA, saya ingin konsultasi mengenai layanan Anda.")}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#FFD700] text-black font-bold px-8 py-4 rounded-xl hover:bg-[#FFD700]/90 transition-colors"
            >
              Hubungi Kami <ArrowRight className="w-5 h-5" />
            </a>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
