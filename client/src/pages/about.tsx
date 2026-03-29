import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { About as AboutSection } from "@/components/sections/about";
import { motion } from "framer-motion";
import { Facebook, Instagram, Linkedin, Award, Users, Clock, GraduationCap, ImageIcon } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, getDoc, query, orderBy } from "firebase/firestore";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  instagram?: string;
  linkedin?: string;
}

interface AboutSettings {
  headline: string;
  description1: string;
  description2: string;
  vision: string;
  mission: string;
  values: { title: string; description: string }[];
}

const DEFAULT_VALUES = [
  { title: "Kualitas Premium", description: "Kami berkomitmen memberikan hasil dengan standar tertinggi" },
  { title: "Kolaborasi", description: "Kami percaya pada kekuatan kolaborasi antara tim dan klien" },
  { title: "Ketepatan Waktu", description: "Menghargai waktu Anda dengan menyelesaikan proyek sesuai jadwal" },
  { title: "Inovasi", description: "Terus berinovasi dan mengembangkan solusi desain terkini" },
];

const VALUE_ICONS = [
  <Award className="w-8 h-8 text-[#FFD700]" />,
  <Users className="w-8 h-8 text-[#FFD700]" />,
  <Clock className="w-8 h-8 text-[#FFD700]" />,
  <GraduationCap className="w-8 h-8 text-[#FFD700]" />,
];

export default function AboutPage() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [settings, setSettings] = useState<AboutSettings>({
    headline: "Studio Arsitektur & Desain Interior",
    description1: "DIEGMA adalah studio arsitektur dan desain interior yang berdedikasi untuk menciptakan ruang yang fungsional, estetis, dan bermakna.",
    description2: "Dengan tim yang terdiri dari para profesional berpengalaman, kami menawarkan solusi desain komprehensif mulai dari konsep awal hingga implementasi akhir.",
    aboutSectionImage: "",
    aboutStudioImage: "",
    vision: "Menjadi studio desain terkemuka yang mengubah ruang menjadi pengalaman hidup yang luar biasa.",
    mission: "Memberikan solusi desain terbaik yang memadukan estetika, fungsi, dan keberlanjutan.",
    values: DEFAULT_VALUES,
  });

  useEffect(() => {
    const fetchAll = async () => {
      try {
        // Fetch team
        const q = query(collection(db, "tim"), orderBy("createdAt", "asc"));
        const snap = await getDocs(q);
        if (snap.size > 0) {
          setTeam(snap.docs.map(d => ({ id: d.id, ...d.data() } as TeamMember)));
        }
        // Fetch about settings
        const aboutSnap = await getDoc(doc(db, "settings", "about"));
        if (aboutSnap.exists()) {
          setSettings(prev => ({ ...prev, ...(aboutSnap.data() as Partial<AboutSettings>) }));
        }
      } catch (e) { console.error(e); }
    };
    fetchAll();
  }, []);

  const displayValues = settings.values?.length > 0 ? settings.values : DEFAULT_VALUES;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <AboutSection />

        {/* About Studio */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">{settings.headline}</h2>
                <div className="w-16 h-1 bg-[#FFD700] mb-8" />
                <p className="text-[#4A4A4A] mb-5 text-lg leading-relaxed">{settings.description1}</p>
                <p className="text-[#4A4A4A] text-lg leading-relaxed">{settings.description2}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <div className="rounded-2xl overflow-hidden shadow-xl">
                  <img src={settings.aboutStudioImage || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c"} alt="Studio DIEGMA" className="w-full h-80 object-cover" onError={e => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c"; }} />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Visi & Misi */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100"
              >
                <div className="w-10 h-10 bg-[#FFD700] rounded-xl flex items-center justify-center mb-4">
                  <Award className="w-5 h-5 text-black" />
                </div>
                <h3 className="text-xl font-bold mb-3">Visi</h3>
                <p className="text-gray-500 leading-relaxed">{settings.vision}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100"
              >
                <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center mb-4">
                  <Users className="w-5 h-5 text-[#FFD700]" />
                </div>
                <h3 className="text-xl font-bold mb-3">Misi</h3>
                <p className="text-gray-500 leading-relaxed">{settings.mission}</p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Nilai Perusahaan */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Nilai Perusahaan Kami</h2>
              <div className="w-20 h-1 bg-[#FFD700] mx-auto" />
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayValues.map((v, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all text-center group"
                >
                  <div className="mb-5 flex justify-center">
                    {VALUE_ICONS[i % VALUE_ICONS.length]}
                  </div>
                  <h3 className="text-lg font-bold mb-3">{v.title}</h3>
                  <p className="text-gray-500 text-sm">{v.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Tim */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Tim Kami</h2>
              <div className="w-20 h-1 bg-[#FFD700] mx-auto mb-6" />
              <p className="text-gray-500 max-w-xl mx-auto">Kenali para profesional berbakat yang membentuk DIEGMA.</p>
            </motion.div>

            {team.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {team.map((member, i) => (
                  <motion.div key={member.id}
                    initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                    className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all"
                  >
                    <div className="flex flex-col sm:flex-row">
                      <div className="sm:w-2/5 h-56 sm:h-auto bg-gray-100 relative overflow-hidden">
                        {member.image ? (
                          <img src={member.image} alt={member.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="w-12 h-12 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <div className="sm:w-3/5 p-8 flex flex-col justify-between">
                        <div>
                          <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                          <p className="text-[#FFD700] font-medium text-sm mb-3">{member.role}</p>
                          <div className="w-10 h-0.5 bg-gray-200 mb-4" />
                          {member.bio && <p className="text-gray-500 text-sm leading-relaxed">{member.bio}</p>}
                        </div>
                        <div className="flex gap-3 mt-5">
                          {member.instagram && (
                            <a href={member.instagram} target="_blank" rel="noopener noreferrer"
                              className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-[#FFD700] hover:text-black transition-colors">
                              <Instagram className="w-4 h-4" />
                            </a>
                          )}
                          {member.linkedin && (
                            <a href={member.linkedin} target="_blank" rel="noopener noreferrer"
                              className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-[#FFD700] hover:text-black transition-colors">
                              <Linkedin className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-gray-400">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Tim kami akan segera ditampilkan.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
