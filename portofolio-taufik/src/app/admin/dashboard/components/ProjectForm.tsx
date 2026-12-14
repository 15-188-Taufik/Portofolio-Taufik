import { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import axios from "axios";
import Image from "next/image";
import type { Project } from "@/types/project";

interface ProjectFormProps {
  editingProject: Project | null;
  onSuccess: () => void;
  onCancel: () => void;
}

function getInitialFormState(editingProject: Project | null) {
  if (editingProject) {
    return {
      title: editingProject.title,
      description: editingProject.description,
      liveDemoUrl: editingProject.liveDemoUrl || "",
      githubUrl: editingProject.githubUrl || "",
      featuresString: editingProject.features ? editingProject.features.join("\n") : "",
      isTopProject: editingProject.isTopProject || false,
      techStackString: editingProject.techStack.join(", "),
      existingImages: editingProject.images || [],
    };
  }
  return {
    title: "",
    description: "",
    liveDemoUrl: "",
    githubUrl: "",
    featuresString: "",
    isTopProject: false,
    techStackString: "",
    existingImages: [] as string[],
  };
}

export default function ProjectForm({
  editingProject,
  onSuccess,
  onCancel,
}: ProjectFormProps) {
  const [form, setForm] = useState(() => getInitialFormState(editingProject));
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const createdUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const revokeAllPreviewUrls = () => {
    createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    createdUrlsRef.current = [];
  };

  const resetFormState = () => {
    revokeAllPreviewUrls();
    setForm(getInitialFormState(null));
    setNewFiles([]);
    setPreviewUrls([]);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const newPreviews = filesArray.map((file) => URL.createObjectURL(file));
      createdUrlsRef.current.push(...newPreviews);
      setNewFiles((prev) => [...prev, ...filesArray]);
      setPreviewUrls((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeExistingImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      existingImages: prev.existingImages.filter((_, i) => i !== index),
    }));
  };

  const removeNewFile = (index: number) => {
    const targetUrl = previewUrls[index];
    if (targetUrl) {
      URL.revokeObjectURL(targetUrl);
      createdUrlsRef.current = createdUrlsRef.current.filter((u) => u !== targetUrl);
    }
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      let finalImageUrls = [...form.existingImages];

      if (newFiles.length > 0) {
        const formData = new FormData();
        newFiles.forEach((file) => formData.append("file", file));
        const uploadRes = await axios.post<{ urls: string[] }>("/api/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        finalImageUrls = [...finalImageUrls, ...uploadRes.data.urls];
      }

      const techStackArray = form.techStackString
        .split(",")
        .map((item) => item.trim())
        .filter((i) => i !== "");

      const featuresArray = form.featuresString
        .split("\n")
        .map((item) => item.trim())
        .filter((i) => i !== "");

      const payload = {
        title: form.title,
        description: form.description,
        liveDemoUrl: form.liveDemoUrl || null,
        githubUrl: form.githubUrl || null,
        features: featuresArray,
        isTopProject: form.isTopProject,
        techStack: techStackArray,
        images: finalImageUrls,
      };

      if (editingProject) {
        await axios.put(`/api/taiking/projects/${editingProject.id}`, payload);
        alert("Proyek berhasil diupdate!");
      } else {
        await axios.post("/api/taiking/projects", payload);
        alert("Proyek berhasil ditambah!");
      }

      resetFormState();
      onSuccess();
    } catch (error: unknown) {
      console.error(error);
      const message = axios.isAxiosError(error)
        ? error.response?.data?.error || error.message
        : "Gagal menyimpan data.";
      alert(`Gagal menyimpan data: ${message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-[#1E1E1E] p-6 rounded-xl border border-gray-800 sticky top-8">
      <h3 className="text-xl font-bold text-[#FFF44F] mb-4 border-b border-gray-700 pb-2">
        {editingProject ? "Edit Proyek" : "Tambah Proyek Baru"}
      </h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="project-title" className="text-xs text-gray-400 block mb-1">
            Judul Proyek
          </label>
          <input
            id="project-title"
            className="w-full p-2 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition"
            placeholder="Judul Proyek"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div>
          <label htmlFor="project-description" className="text-xs text-gray-400 block mb-1">
            Deskripsi Singkat
          </label>
          <textarea
            id="project-description"
            className="w-full p-2 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition h-24"
            placeholder="Deskripsi Singkat"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="project-features" className="text-xs text-gray-400">
            Fitur Utama (Satu per baris)
          </label>
          <textarea
            id="project-features"
            className="w-full p-2 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition h-32"
            placeholder="Login System&#10;Dark Mode&#10;Payment Gateway"
            value={form.featuresString}
            onChange={(e) => setForm({ ...form, featuresString: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="project-tech-stack" className="text-xs text-gray-400 block mb-1">
            Tech Stack (Pisahkan dengan koma)
          </label>
          <input
            id="project-tech-stack"
            className="w-full p-2 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition"
            placeholder="Next.js, Tailwind, Prisma"
            value={form.techStackString}
            onChange={(e) => setForm({ ...form, techStackString: e.target.value })}
          />
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <label htmlFor="project-live-demo" className="text-xs text-gray-400 block mb-1">
              Live Demo URL
            </label>
            <input
              id="project-live-demo"
              type="url"
              className="w-full p-2 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition"
              placeholder="https://example.com"
              value={form.liveDemoUrl}
              onChange={(e) => setForm({ ...form, liveDemoUrl: e.target.value })}
            />
          </div>
          <div className="flex-1">
            <label htmlFor="project-github" className="text-xs text-gray-400 block mb-1">
              GitHub URL
            </label>
            <input
              id="project-github"
              type="url"
              className="w-full p-2 bg-black/40 border border-gray-700 rounded text-sm text-white focus:border-[#FFF44F] focus:outline-none transition"
              placeholder="https://github.com/user/repo"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <input
            type="checkbox"
            id="isTopProject"
            checked={form.isTopProject}
            onChange={(e) => setForm({ ...form, isTopProject: e.target.checked })}
            className="w-4 h-4 text-[#FFF44F] bg-gray-800 border-gray-600 rounded focus:ring-[#FFF44F] focus:ring-2 cursor-pointer"
          />
          <label
            htmlFor="isTopProject"
            className="text-sm font-medium text-gray-300 cursor-pointer select-none"
          >
            Jadikan sebagai Top Project (Halaman utama)
          </label>
        </div>

        <div>
          <label htmlFor="project-images" className="text-xs text-gray-400 block mb-1">
            Gambar Proyek
          </label>
          <div className="border border-dashed border-gray-600 p-4 rounded text-center cursor-pointer hover:border-[#FFF44F] transition relative">
            <input
              id="project-images"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <p className="text-sm text-gray-400">Klik untuk upload gambar</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          {form.existingImages.map((src, i) => (
            <div
              key={`old-${i}`}
              className="relative w-16 h-16 border border-blue-500 rounded overflow-hidden group"
            >
              <Image src={src} alt="old" fill sizes="64px" className="object-cover" />
              <button
                type="button"
                aria-label={`Hapus gambar lama ${i + 1}`}
                onClick={() => removeExistingImage(i)}
                className="absolute top-0 right-0 bg-red-600 text-white text-[10px] w-4 h-4 flex items-center justify-center font-bold cursor-pointer"
              >
                x
              </button>
            </div>
          ))}
          {previewUrls.map((src, i) => (
            <div
              key={`new-${i}`}
              className="relative w-16 h-16 border border-green-500 rounded overflow-hidden group"
            >
              <Image
                src={src}
                alt="new"
                fill
                unoptimized
                sizes="64px"
                className="object-cover"
              />
              <button
                type="button"
                aria-label={`Hapus gambar baru ${i + 1}`}
                onClick={() => removeNewFile(i)}
                className="absolute top-0 right-0 bg-red-600 text-white text-[10px] w-4 h-4 flex items-center justify-center font-bold cursor-pointer"
              >
                x
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-2">
          <button
            type="submit"
            disabled={uploading}
            className="flex-1 bg-[#FFF44F] hover:bg-[#CFB53B] text-black font-bold py-2 rounded transition disabled:opacity-50 cursor-pointer"
          >
            {uploading ? "Mengupload..." : editingProject ? "Update" : "Simpan"}
          </button>
          {(editingProject || form.title || form.description) && (
            <button
              type="button"
              onClick={() => {
                resetFormState();
                onCancel();
              }}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 transition cursor-pointer"
            >
              Batal
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
