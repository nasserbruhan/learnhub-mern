import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Video, FileText, Layout, Save, ArrowLeft, Loader2, Image as ImageIcon } from "lucide-react";
import { motion } from "motion/react";

interface Lesson {
  title: string;
  content: string;
  video_url: string;
  order_index: number;
}

export const CreateCourse: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [courseData, setCourseData] = useState({
    title: "",
    description: "",
    thumbnail: "",
    category: "Development",
    price_type: "free" as "free" | "paid",
  });
  const [lessons, setLessons] = useState<Lesson[]>([
    { title: "", content: "", video_url: "", order_index: 0 },
  ]);

  const handleAddLesson = () => {
    setLessons([...lessons, { title: "", content: "", video_url: "", order_index: lessons.length }]);
  };

  const handleRemoveLesson = (index: number) => {
    setLessons(lessons.filter((_, i) => i !== index));
  };

  const handleLessonChange = (index: number, field: keyof Lesson, value: string) => {
    const newLessons = [...lessons];
    newLessons[index] = { ...newLessons[index], [field]: value };
    setLessons(newLessons);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Create Course
      const courseRes = await fetch("/api/instructor/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(courseData),
      });
      const { id: courseId } = await courseRes.json();

      // 2. Add Lessons
      for (const lesson of lessons) {
        await fetch(`/api/instructor/courses/${courseId}/lessons`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(lesson),
        });
      }

      navigate("/instructor/dashboard");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-8 flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Create New Course</h1>
        <p className="mt-1 text-slate-500">Fill in the details below to publish your course.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* Basic Info */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <div className="mb-8 flex items-center gap-3 border-b border-slate-100 pb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Layout size={20} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Basic Information</h2>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Course Title</label>
              <input
                type="text"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 px-4 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                placeholder="e.g. Master React.js from Scratch"
                value={courseData.title}
                onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Description</label>
              <textarea
                required
                rows={4}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 px-4 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                placeholder="What will students learn in this course?"
                value={courseData.description}
                onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Category</label>
              <select
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 px-4 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                value={courseData.category}
                onChange={(e) => setCourseData({ ...courseData, category: e.target.value })}
              >
                <option>Development</option>
                <option>Design</option>
                <option>Business</option>
                <option>Marketing</option>
                <option>Personal Development</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Pricing</label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setCourseData({ ...courseData, price_type: "free" })}
                  className={`flex-1 rounded-xl border-2 py-3 font-bold transition-all ${
                    courseData.price_type === "free"
                      ? "border-indigo-600 bg-indigo-50 text-indigo-600"
                      : "border-slate-100 bg-slate-50 text-slate-500"
                  }`}
                >
                  Free
                </button>
                <button
                  type="button"
                  onClick={() => setCourseData({ ...courseData, price_type: "paid" })}
                  className={`flex-1 rounded-xl border-2 py-3 font-bold transition-all ${
                    courseData.price_type === "paid"
                      ? "border-indigo-600 bg-indigo-50 text-indigo-600"
                      : "border-slate-100 bg-slate-50 text-slate-500"
                  }`}
                >
                  Paid
                </button>
              </div>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Thumbnail URL</label>
              <div className="relative">
                <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="url"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  placeholder="https://example.com/image.jpg"
                  value={courseData.thumbnail}
                  onChange={(e) => setCourseData({ ...courseData, thumbnail: e.target.value })}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Lessons */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Video size={20} />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Course Content</h2>
            </div>
            <button
              type="button"
              onClick={handleAddLesson}
              className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-600 hover:bg-indigo-100 transition-all"
            >
              <Plus size={18} />
              Add Lesson
            </button>
          </div>

          <div className="space-y-6">
            {lessons.map((lesson, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="group relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              >
                <div className="absolute -left-3 top-8 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-lg">
                  {index + 1}
                </div>
                
                <div className="flex flex-col gap-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Lesson Title</label>
                      <input
                        type="text"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all"
                        placeholder="e.g. Introduction to Hooks"
                        value={lesson.title}
                        onChange={(e) => handleLessonChange(index, "title", e.target.value)}
                      />
                    </div>
                    {lessons.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLesson(index)}
                        className="mt-8 rounded-xl p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Video URL (Optional)</label>
                      <div className="relative">
                        <Video className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                          type="url"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all"
                          placeholder="https://youtube.com/..."
                          value={lesson.video_url}
                          onChange={(e) => handleLessonChange(index, "video_url", e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">Text Content</label>
                      <div className="relative">
                        <FileText className="absolute left-4 top-4 text-slate-400" size={16} />
                        <textarea
                          rows={1}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none transition-all"
                          placeholder="Add lesson notes or instructions..."
                          value={lesson.content}
                          onChange={(e) => handleLessonChange(index, "content", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-200">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl px-8 py-4 font-bold text-slate-500 hover:bg-slate-100 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-10 py-4 font-bold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 disabled:opacity-70 transition-all"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            {loading ? "Publishing..." : "Publish Course"}
          </button>
        </div>
      </form>
    </div>
  );
};
