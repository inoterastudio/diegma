import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, Search, ImageIcon, Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, where } from "firebase/firestore";

type CategoryKey = "all" | "interior" | "konstruksi" | "furniture";

interface Product {
  id: string;
  name: string;
  category: CategoryKey;
  price: string;
  description: string;
  imageUrl: string;
  visible: boolean;
}

const CATEGORIES = [
  { value: "all",         label: "Semua Produk" },
  { value: "interior",    label: "Desain Interior & Eksterior" },
  { value: "konstruksi",  label: "Konstruksi" },
  { value: "furniture",   label: "Furniture" },
];

const getCatLabel = (val: string) =>
  CATEGORIES.find(c => c.value === val)?.label || val;

const WA_NUMBER = "6281239243317";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const data = snap.docs
          .map(d => ({ id: d.id, ...d.data() } as Product))
          .filter(p => p.visible !== false);
        setProducts(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filtered = products.filter(p => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    const matchSearch =
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-12 bg-white border-b border-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }} className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Produk Kami</h1>
            <div className="w-20 h-1 bg-[#FFD700] mx-auto mb-6" />
            <p className="text-[#4A4A4A] max-w-2xl mx-auto text-lg">
              Temukan solusi desain dan konstruksi terbaik untuk kebutuhan Anda.
              Setiap produk kami dikerjakan dengan standar kualitas tertinggi.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter & Search */}
      <section className="py-6 bg-white sticky top-20 z-30 border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button key={cat.value}
                  onClick={() => setActiveCategory(cat.value as CategoryKey)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    activeCategory === cat.value
                      ? "bg-[#FFD700] text-black shadow-md"
                      : "bg-white border border-gray-200 text-gray-600 hover:border-[#FFD700] hover:text-black"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Cari produk..." value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:border-[#FFD700] transition-colors" />
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-[#FFD700]" />
              <p className="text-gray-400">Memuat produk...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {filtered.length > 0 ? (
                <motion.div
                  key={activeCategory + searchQuery}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                >
                  {filtered.map((product, index) => (
                    <motion.div key={product.id}
                      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.07 }}
                    >
                      <Link href={`/products/${product.id}`}>
                        <div className="group bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer h-full flex flex-col">
                          {/* Image */}
                          <div className="relative overflow-hidden h-56 bg-gray-100">
                            {product.imageUrl ? (
                              <img src={product.imageUrl} alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ImageIcon className="w-12 h-12 text-gray-300" />
                              </div>
                            )}
                            <div className="absolute top-3 left-3">
                              <span className="bg-white/90 backdrop-blur-sm text-xs font-medium px-3 py-1 rounded-full text-gray-700">
                                {getCatLabel(product.category)}
                              </span>
                            </div>
                          </div>
                          {/* Content */}
                          <div className="p-5 flex flex-col flex-grow">
                            <h3 className="font-bold text-gray-900 mb-2 group-hover:text-[#B8860B] transition-colors duration-200 line-clamp-2">
                              {product.name}
                            </h3>
                            <p className="text-sm text-[#4A4A4A] mb-4 line-clamp-2 flex-grow">
                              {product.description}
                            </p>
                            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                              {product.price && (
                                <span className="text-xs font-semibold text-[#B8860B]">
                                  Rp {Number(product.price).toLocaleString("id-ID")}
                                </span>
                              )}
                              <span className="flex items-center gap-1 text-xs font-medium text-gray-500 group-hover:text-black transition-colors ml-auto">
                                Detail <ArrowRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-center py-24"
                >
                  <ImageIcon className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg mb-2">
                    {products.length === 0 ? "Belum ada produk tersedia." : "Produk tidak ditemukan."}
                  </p>
                  {products.length === 0 && (
                    <p className="text-gray-300 text-sm">Produk akan segera hadir.</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-black">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-white mb-4">Tidak menemukan yang Anda cari?</h2>
            <p className="text-gray-300 mb-8 max-w-xl mx-auto">
              Kami juga melayani proyek custom sesuai kebutuhan Anda. Konsultasikan langsung dengan tim kami.
            </p>
            <a
              href={`https://wa.me/${WA_NUMBER}?text=Halo%20DIEGMA%2C%20saya%20ingin%20konsultasi%20mengenai%20produk`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#FFD700] text-black font-semibold px-8 py-3 rounded-full hover:bg-[#FFD700]/90 transition-colors shadow-lg"
            >
              Konsultasi via WhatsApp
            </a>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
