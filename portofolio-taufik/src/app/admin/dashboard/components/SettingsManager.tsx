import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { isSafeImageUrl, isSafeUrl } from "@/lib/validation";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export default function SettingsManager() {
  const [cvUrl, setCvUrl] = useState("");
  const [aboutText, setAboutText] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [skills, setSkills] = useState("");
  const [aboutImageUrl, setAboutImageUrl] = useState("");

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [aboutImageFile, setAboutImageFile] = useState<File | null>(null);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingAbout, setSavingAbout] = useState(false);
  const [savingHero, setSavingHero] = useState(false);
  const [savingSkills, setSavingSkills] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const res = await axios.get<Record<string, string>>("/api/settings");
        if (!active) return;
        setCvUrl(res.data.cvUrl || "");
        setAboutText(res.data.aboutText || "");
        setHeroSubtitle(res.data.heroSubtitle || "");
        setSkills(res.data.skills || "");
        setAboutImageUrl(res.data.aboutImageUrl || "");
      } catch (error) {
        console.error("Gagal mengambil data settings", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const handleCvFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCvFile(e.target.files[0]);
    }
  };

  const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAboutImageFile(e.target.files[0]);
    }
  };

  const handleCvUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!cvFile) return;
    setUploadingCv(true);
    try {
      const formData = new FormData();
      formData.append("file", cvFile);
      const uploadRes = await axios.post<{ urls: string[] }>("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const uploadedUrl = uploadRes.data.urls[0];
      await axios.post("/api/settings", { key: "cvUrl", value: uploadedUrl });
      setCvUrl(uploadedUrl);
      setCvFile(null);
      alert("CV berhasil diperbarui!");
    } catch (error: unknown) {
      console.error("Gagal upload CV", error);
      alert(`Gagal mengunggah CV: ${getErrorMessage(error, "Terjadi kesalahan tidak dikenal")}`);
    } finally {
      setUploadingCv(false);
    }
  };

  const handleImageUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!aboutImageFile) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", aboutImageFile);
      const uploadRes = await axios.post<{ urls: string[] }>("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const uploadedUrl = uploadRes.data.urls[0];
      await axios.post("/api/settings", { key: "aboutImageUrl", value: uploadedUrl });
      setAboutImageUrl(uploadedUrl);
      setAboutImageFile(null);
      alert("Foto About Me berhasil diperbarui!");
    } catch (error: unknown) {
      console.error("Gagal upload foto About Me", error);
      alert(`Gagal mengunggah foto: ${getErrorMessage(error, "Terjadi kesalahan tidak dikenal")}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAboutSave = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAbout(true);
    try {
      await axios.post("/api/settings", { key: "aboutText", value: aboutText });
      alert("Deskripsi About Me berhasil disimpan!");
    } catch (error: unknown) {
      console.error("Gagal menyimpan About Me", error);
      alert(`Gagal menyimpan deskripsi About Me: ${getErrorMessage(error, "Terjadi kesalahan")}`);
    } finally {
      setSavingAbout(false);
    }
  };

  const handleHeroSave = async (e: FormEvent) => {
    e.preventDefault();
    setSavingHero(true);
    try {
      await axios.post("/api/settings", { key: "heroSubtitle", value: heroSubtitle });
      alert("Subjudul Hero berhasil disimpan!");
    } catch (error: unknown) {
      console.error("Gagal menyimpan Subjudul Hero", error);
      alert(`Gagal menyimpan Subjudul Hero: ${getErrorMessage(error, "Terjadi kesalahan")}`);
    } finally {
      setSavingHero(false);
    }
  };

  const handleSkillsSave = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSkills(true);
    try {
      await axios.post("/api/settings", { key: "skills", value: skills });
      alert("Daftar keahlian berhasil disimpan!");
    } catch (error: unknown) {
      console.error("Gagal menyimpan Skills", error);
      alert(`Gagal menyimpan daftar keahlian: ${getErrorMessage(error, "Terjadi kesalahan")}`);
    } finally {
      setSavingSkills(false);
    }
  };

  if (loading) {
    return <p className="text-gray-400">Memuat pengaturan...</p>;
  }

  const safeCvHref = cvUrl && isSafeUrl(cvUrl, true) ? cvUrl : null;
  const safeAboutImageHref = aboutImageUrl && isSafeImageUrl(aboutImageUrl) ? aboutImageUrl : null;

  return (
    <div className="mt-16 border-t border-gray-800 pt-10">
      <h2 className="text-2xl font-bold text-[#CFB53B] mb-8 font-heading">
        Pengaturan Web (CV, Hero, About &amp; Skills)
      </h2>

      <div className="flex flex-col gap-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* CV Section */}
          <div className="bg-[#1E1E1E] p-6 rounded-xl border border-gray-800 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#FFF44F] mb-4 border-b border-gray-700 pb-2">
                Kelola CV (PDF)
              </h3>
              <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                Unggah file resume/CV Anda dalam format PDF. File ini akan menggantikan CV lama Anda di link unduh halaman depan secara otomatis.
              </p>
              <div className="mb-4">
                <span className="text-xs text-gray-400 block mb-1">CV Aktif Saat Ini:</span>
                {safeCvHref ? (
                  <a
                    href={safeCvHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-400 hover:underline break-all block"
                  >
                    {safeCvHref}
                  </a>
                ) : (
                  <span className="text-sm text-gray-500 italic">Menggunakan default local PDF</span>
                )}
              </div>
            </div>
            <form onSubmit={handleCvUpload} className="flex flex-col gap-3 mt-4">
              <div className="relative border border-dashed border-gray-600 hover:border-[#FFF44F] p-4 rounded text-center cursor-pointer transition">
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleCvFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <p className="text-xs text-gray-400">
                  {cvFile ? `File terpilih: ${cvFile.name}` : "Pilih file PDF CV baru"}
                </p>
              </div>
              <button
                type="submit"
                disabled={uploadingCv || !cvFile}
                className="w-full bg-[#FFF44F] hover:bg-[#CFB53B] text-black font-bold py-2 rounded text-sm transition disabled:opacity-50 cursor-pointer font-semibold"
              >
                {uploadingCv ? "Mengunggah..." : "Unggah CV Baru"}
              </button>
            </form>
          </div>

          {/* About Image Section */}
          <div className="bg-[#1E1E1E] p-6 rounded-xl border border-gray-800 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#FFF44F] mb-4 border-b border-gray-700 pb-2">
                Kelola Foto About Me
              </h3>
              <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                Unggah foto terbaru Anda. Foto ini akan tampil di bagian &quot;About Me&quot; pada halaman utama.
              </p>
              <div className="mb-4">
                <span className="text-xs text-gray-400 block mb-1">Foto Saat Ini:</span>
                {safeAboutImageHref ? (
                  <a
                    href={safeAboutImageHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-400 hover:underline break-all block"
                  >
                    {safeAboutImageHref}
                  </a>
                ) : (
                  <span className="text-sm text-gray-500 italic">Menggunakan foto default</span>
                )}
              </div>
            </div>
            <form onSubmit={handleImageUpload} className="flex flex-col gap-3 mt-4">
              <div className="relative border border-dashed border-gray-600 hover:border-[#FFF44F] p-4 rounded text-center cursor-pointer transition">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleImageFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <p className="text-xs text-gray-400">
                  {aboutImageFile ? `File terpilih: ${aboutImageFile.name}` : "Pilih foto baru"}
                </p>
              </div>
              <button
                type="submit"
                disabled={uploadingImage || !aboutImageFile}
                className="w-full bg-[#FFF44F] hover:bg-[#CFB53B] text-black font-bold py-2 rounded text-sm transition disabled:opacity-50 cursor-pointer font-semibold"
              >
                {uploadingImage ? "Mengunggah..." : "Unggah Foto Baru"}
              </button>
            </form>
          </div>
        </div>

        {/* About Text Section */}
        <div className="bg-[#1E1E1E] p-6 rounded-xl border border-gray-800 flex flex-col">
          <h3 className="text-lg font-bold text-[#FFF44F] mb-4 border-b border-gray-700 pb-2">
            Kelola Teks About Me
          </h3>
          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            Perbarui deskripsi biografi singkat Anda yang muncul di section &quot;About Me&quot; pada halaman utama.
          </p>
          <form onSubmit={handleAboutSave} className="flex flex-col gap-4 flex-grow justify-between">
            <textarea
              className="w-full p-3 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition h-36 resize-none leading-relaxed"
              placeholder="Tulis biografi singkat Anda di sini..."
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              required
            />
            <button
              type="submit"
              disabled={savingAbout}
              className="w-full bg-[#FFF44F] hover:bg-[#CFB53B] text-black font-bold py-2 rounded text-sm transition disabled:opacity-50 cursor-pointer mt-4 font-semibold"
            >
              {savingAbout ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>
        </div>

        {/* Hero & Skills sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#1E1E1E] p-6 rounded-xl border border-gray-800 flex flex-col">
            <h3 className="text-lg font-bold text-[#FFF44F] mb-4 border-b border-gray-700 pb-2">
              Kelola Subjudul Hero
            </h3>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Ubah deskripsi subjudul perkenalan singkat yang berada tepat di bawah nama besar Anda di bagian atas halaman (Hero Section).
            </p>
            <form onSubmit={handleHeroSave} className="flex flex-col gap-4 flex-grow justify-between">
              <textarea
                className="w-full p-3 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition h-36 resize-none leading-relaxed"
                placeholder="Seorang mahasiswa Informatika ITERA yang gemar mengubah..."
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                required
              />
              <button
                type="submit"
                disabled={savingHero}
                className="w-full bg-[#FFF44F] hover:bg-[#CFB53B] text-black font-bold py-2 rounded text-sm transition disabled:opacity-50 cursor-pointer mt-4 font-semibold"
              >
                {savingHero ? "Menyimpan..." : "Simpan Subjudul"}
              </button>
            </form>
          </div>

          <div className="bg-[#1E1E1E] p-6 rounded-xl border border-gray-800 flex flex-col">
            <h3 className="text-lg font-bold text-[#FFF44F] mb-4 border-b border-gray-700 pb-2">
              Kelola Keahlian (Skills)
            </h3>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Tuliskan teknologi/keahlian yang Anda kuasai. Pisahkan masing-masing keahlian menggunakan tanda koma (contoh: Next.js, React, Tailwind).
            </p>
            <form onSubmit={handleSkillsSave} className="flex flex-col gap-4 flex-grow justify-between">
              <textarea
                className="w-full p-3 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition h-36 resize-none leading-relaxed"
                placeholder="Next.js, React, TypeScript, Tailwind, Node.js, Prisma"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                required
              />
              <button
                type="submit"
                disabled={savingSkills}
                className="w-full bg-[#FFF44F] hover:bg-[#CFB53B] text-black font-bold py-2 rounded text-sm transition disabled:opacity-50 cursor-pointer mt-4 font-semibold"
              >
                {savingSkills ? "Menyimpan..." : "Simpan Keahlian"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
