import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { motion } from "framer-motion";
import { ArrowLeft, ImageIcon, Loader2, MessageCircle, Phone, CheckCircle } from "lucide-react";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, getDocs, query, orderBy } from "firebase/firestore";

interface Product {
  id: string;
  name: string;
  category: string;
  price: string;
  description: string;
  specs: string;
  features: string;
  imageUrl: string;
  visible: boolean;
}

const getCatLabel = (val: string) => {
  const map: Record<string, string> = {
    interior: "Desain Interior & Eksterior",
    konstruksi: "Konstruksi",
    furniture: "Furniture",
  };
  return map[val] || val;
};

const WA_NUMBER = "6281239243317";

export default function ProductDetailPage() {
  const [, params] = useRoute("/products/:id");
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!params?.id) return;
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, "products", params.id));
        if (!snap.exists()) { setNotFound(true); setLoading(false); return; }
        const data = { id: snap.id, ...snap.data() } as Product;
        setProduct(data);

        // Fetch related (same category)
        const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
        const allSnap = await getDocs(q);
        const all = allSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
        setRelated(all.filter(p => p.id !== data.id && p.category === data.category && p.visible !== false).slice(0, 4));
      } catch (e) {
        console.error(e);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [params?.id]);

  if (loading) return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-[#FFD700]" />
      </div>
      <Footer />
    </div>
  );

  if (notFound || !product) return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <p className="text-xl font-bold text-gray-700">Produk tidak ditemukan</p>
        <Link href="/products">
          <button className="flex items-center gap-2 bg-black text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Produk
          </button>
        </Link>
      </div>
      <Footer />
    </div>
  );

  const waMessage = encodeURIComponent(`Halo DIEGMA, saya tertarik dengan produk *${product.name}*. Boleh saya tahu info lebih lanjut?`);
  const featuresList = product.features ? product.features.split("\n").filter(Boolean) : [];
  const specsList = product.specs ? product.specs.split("\n").filter(Boolean) : [];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-28 pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
            <Link href="/products"><span className="hover:text-black cursor-pointer transition-colors">Produk</span></Link>
            <span>/</span>
            <span className="text-gray-400">{getCatLabel(product.category)}</span>
            <span>/</span>
            <span className="text-black font-medium line-clamp-1">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
            {/* Image */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <div className="rounded-2xl overflow-hidden bg-gray-100 aspect-[4/3]">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name}
                    className="w-full h-full object-cover"
                    onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-20 h-20 text-gray-300" />
                  </div>
                )}
              </div>
            </motion.div>

            {/* Info */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
              className="flex flex-col justify-center"
            >
              <span className="inline-block bg-[#FFD700]/10 text-[#B8860B] text-xs font-semibold px-3 py-1 rounded-full mb-4 w-fit">
                {getCatLabel(product.category)}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>

              {product.price && (
                <div className="mb-6">
                  <span className="text-2xl font-bold text-[#B8860B]">
                    Rp {Number(product.price).toLocaleString("id-ID")}
                  </span>
                </div>
              )}

              {product.description && (
                <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>
              )}

              {/* Features */}
              {featuresList.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-semibold text-gray-900 mb-3">Keunggulan</h3>
                  <ul className="space-y-2">
                    {featuresList.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-[#FFD700] flex-shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <a href={`https://wa.me/${WA_NUMBER}?text=${waMessage}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] text-white font-bold py-4 px-6 rounded-xl hover:bg-[#1ebe5d] transition-colors shadow-lg text-sm"
                >
                  <MessageCircle className="w-5 h-5" />
                  Tanya via WhatsApp
                </a>
                <a href={`tel:+${WA_NUMBER}`}
                  className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 font-medium py-4 px-6 rounded-xl hover:border-black hover:text-black transition-colors text-sm"
                >
                  <Phone className="w-4 h-4" />
                  Telepon
                </a>
              </div>
            </motion.div>
          </div>

          {/* Specs */}
          {specsList.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="bg-gray-50 rounded-2xl p-8 mb-20"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-6">Spesifikasi</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {specsList.map((s, i) => {
                  const [label, ...rest] = s.split(":");
                  const value = rest.join(":").trim();
                  return (
                    <div key={i} className="flex gap-2 text-sm">
                      {value ? (
                        <>
                          <span className="font-medium text-gray-700 min-w-[120px]">{label}</span>
                          <span className="text-gray-500">: {value}</span>
                        </>
                      ) : (
                        <span className="text-gray-600">{s}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Related Products */}
          {related.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Produk Terkait</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {related.map(p => (
                  <Link key={p.id} href={`/products/${p.id}`}>
                    <div className="group bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-all cursor-pointer">
                      <div className="h-40 bg-gray-100 overflow-hidden">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 group-hover:text-[#B8860B] transition-colors">{p.name}</h3>
                        {p.price && (
                          <p className="text-xs text-[#B8860B] font-medium mt-1">Rp {Number(p.price).toLocaleString("id-ID")}</p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Back button */}
          <div className="mt-16 text-center">
            <Link href="/products">
              <button className="inline-flex items-center gap-2 border border-gray-200 text-gray-600 px-6 py-3 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Kembali ke Semua Produk
              </button>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
