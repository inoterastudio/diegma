import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { Package, Briefcase, MessageSquare, FolderKanban, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, services: 0, projects: 0, messages: 0 });
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodSnap, svcSnap, projSnap, msgSnap] = await Promise.all([
          getDocs(collection(db, "products")),
          getDocs(collection(db, "services")),
          getDocs(collection(db, "projects")),
          getDocs(collection(db, "messages")),
        ]);
        setStats({
          products: prodSnap.size,
          services: svcSnap.size,
          projects: projSnap.size,
          messages: msgSnap.size,
        });

        const recentQ = query(collection(db, "messages"), orderBy("createdAt", "desc"), limit(5));
        const recentSnap = await getDocs(recentQ);
        setRecentMessages(recentSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    { label: "Total Produk", value: stats.products, icon: Package, href: "/diegma-panel/produk", color: "bg-blue-50 text-blue-600" },
    { label: "Total Layanan", value: stats.services, icon: Briefcase, href: "/diegma-panel/layanan", color: "bg-purple-50 text-purple-600" },
    { label: "Total Proyek", value: stats.projects, icon: FolderKanban, href: "/diegma-panel/proyek", color: "bg-green-50 text-green-600" },
    { label: "Pesan Masuk", value: stats.messages, icon: MessageSquare, href: "/diegma-panel/pesan", color: "bg-yellow-50 text-yellow-600" },
  ];

  return (
    <AdminLayout title="Dashboard">
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Welcome */}
          <div className="bg-gradient-to-r from-[#111] to-[#333] rounded-2xl p-6 text-white">
            <h2 className="text-xl font-bold mb-1">Selamat datang di Admin Panel DIEGMA 👋</h2>
            <p className="text-gray-300 text-sm">Kelola seluruh konten website Anda dari sini.</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(card => {
              const Icon = card.icon;
              return (
                <Link key={card.label} href={card.href}>
                  <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{card.label}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Recent Messages */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Pesan Terbaru</h3>
              <Link href="/diegma-panel/pesan">
                <span className="text-xs text-[#B8860B] hover:underline cursor-pointer flex items-center gap-1">
                  Lihat semua <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
            {recentMessages.length === 0 ? (
              <div className="px-6 py-10 text-center text-gray-400 text-sm">
                Belum ada pesan masuk.
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {recentMessages.map(msg => (
                  <div key={msg.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-sm text-gray-900">{msg.name}</p>
                        <p className="text-xs text-gray-500">{msg.email}</p>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-1">{msg.message}</p>
                      </div>
                      {!msg.read && (
                        <span className="flex-shrink-0 w-2 h-2 rounded-full bg-[#FFD700] mt-1.5" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: "Tambah Produk", href: "/diegma-panel/produk" },
              { label: "Kelola Layanan", href: "/diegma-panel/layanan" },
              { label: "Edit Halaman Home", href: "/diegma-panel/pengaturan" },
              { label: "Edit Tentang Kami", href: "/diegma-panel/tim" },
              { label: "Pengaturan Website", href: "/diegma-panel/pengaturan" },
              { label: "Lihat Pesan", href: "/diegma-panel/pesan" },
            ].map(action => (
              <Link key={action.label} href={action.href}>
                <div className="bg-white border border-gray-100 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:border-[#FFD700] hover:text-black transition-all cursor-pointer flex items-center justify-between group">
                  {action.label}
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#FFD700]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
