import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  PlayCircle, 
  CheckCircle2, 
  Clock, 
  Users, 
  Globe, 
  ShieldCheck, 
  ChevronRight, 
  Lock,
  Loader2,
  ArrowLeft,
  FileText
} from "lucide-react";
import { motion } from "motion/react";

interface Lesson {
  id: number;
  title: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  category: string;
  price_type: "free" | "paid";
  instructor_name: string;
  lessons: Lesson[];
}

export const CourseDetails: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const courseRes = await fetch(`/api/courses/${id}`);
        const courseData = await courseRes.json();
        setCourse(courseData);

        if (user) {
          const myCoursesRes = await fetch("/api/student/my-courses");
          const myCourses = await myCoursesRes.json();
          setIsEnrolled(myCourses.some((c: any) => c.id === Number(id)));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const handleEnroll = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setEnrolling(true);
    try {
      const res = await fetch("/api/student/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course_id: id }),
      });
      if (res.ok) {
        setIsEnrolled(true);
        navigate(`/learning/${id}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
  if (!course) return <div className="text-center py-20">Course not found</div>;

  return (
    <div className="bg-slate-50/50 min-h-screen pb-20">
      {/* Header / Hero */}
      <div className="bg-slate-900 text-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <button
                onClick={() => navigate(-1)}
                className="mb-8 flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft size={18} />
                Back
              </button>
              <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-400">
                {course.category}
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl leading-tight">
                {course.title}
              </h1>
              <p className="mt-6 text-lg text-slate-300 leading-relaxed max-w-xl">
                {course.description}
              </p>
              
              <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                  <Users size={18} />
                  <span className="font-medium">1,234 Students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={18} />
                  <span className="font-medium">12.5 Hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe size={18} />
                  <span className="font-medium">English</span>
                </div>
              </div>

              <div className="mt-10 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                  <CheckCircle2 size={24} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Instructor</p>
                  <p className="text-lg font-bold">{course.instructor_name}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-video overflow-hidden rounded-3xl border-4 border-white/10 shadow-2xl"
            >
              <img
                src={course.thumbnail || `https://picsum.photos/seed/${course.id}/1280/720`}
                alt={course.title}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="h-20 w-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 cursor-pointer hover:scale-110 transition-transform">
                  <PlayCircle size={48} className="text-white" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left: Curriculum */}
          <div className="lg:col-span-2 space-y-12">
            <section className="rounded-3xl bg-white p-8 shadow-sm border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                Course Curriculum
                <span className="text-sm font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                  {course.lessons.length} Lessons
                </span>
              </h2>
              
              <div className="space-y-3">
                {course.lessons.map((lesson, i) => (
                  <div 
                    key={lesson.id}
                    className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/50 group hover:bg-white hover:border-indigo-100 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-400 font-bold text-sm group-hover:text-indigo-600 group-hover:border-indigo-200 transition-colors">
                        {i + 1}
                      </div>
                      <span className="font-bold text-slate-700 group-hover:text-slate-900 transition-colors">{lesson.title}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-400">10:00</span>
                      <Lock size={16} className="text-slate-300" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl bg-white p-8 shadow-sm border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">What you'll learn</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  "Comprehensive understanding of the core concepts",
                  "Hands-on experience with real-world projects",
                  "Industry best practices and advanced techniques",
                  "Building a professional portfolio to showcase skills",
                  "Troubleshooting common issues effectively",
                  "Optimizing performance and scalability"
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-slate-600 text-sm leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Enrollment Card */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="rounded-3xl bg-white p-8 shadow-xl shadow-indigo-500/5 border border-slate-200">
              <div className="mb-8">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {course.price_type === "free" ? "Free" : "$99.99"}
                  </span>
                  {course.price_type === "paid" && (
                    <span className="text-lg text-slate-400 line-through font-bold">$199.99</span>
                  )}
                </div>
                <p className="mt-2 text-sm font-medium text-emerald-600 flex items-center gap-1">
                  <ShieldCheck size={16} />
                  30-Day Money-Back Guarantee
                </p>
              </div>

              {isEnrolled ? (
                <Link
                  to={`/learning/${course.id}`}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 font-bold text-white hover:bg-emerald-700 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  Continue Learning
                  <ChevronRight size={20} />
                </Link>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-4 font-bold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 disabled:opacity-70 transition-all"
                >
                  {enrolling ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                      {course.price_type === "free" ? "Enroll Now" : "Buy Now"}
                      <ChevronRight size={20} />
                    </>
                  )}
                </button>
              )}

              <div className="mt-8 space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400 text-center">This course includes</p>
                <ul className="space-y-3">
                  {[
                    { icon: PlayCircle, text: "12.5 hours on-demand video" },
                    { icon: FileText, text: "15 downloadable resources" },
                    { icon: Globe, text: "Full lifetime access" },
                    { icon: ShieldCheck, text: "Certificate of completion" }
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                      <item.icon size={18} className="text-slate-400" />
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
