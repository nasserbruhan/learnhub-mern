import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  CheckCircle2, 
  Circle, 
  ChevronLeft, 
  ChevronRight, 
  PlayCircle, 
  FileText, 
  Menu, 
  X,
  ArrowLeft,
  Loader2,
  Trophy
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

interface Lesson {
  id: number;
  title: string;
  content: string;
  video_url: string;
}

interface Course {
  id: number;
  title: string;
  lessons: Lesson[];
}

export const LearningView: React.FC = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const courseRes = await fetch(`/api/courses/${courseId}`);
        const courseData = await courseRes.json();
        setCourse(courseData);

        const progressRes = await fetch(`/api/student/progress/${courseId}`);
        const progressData = await progressRes.json();
        setCompletedLessons(progressData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [courseId]);

  const currentLesson = course?.lessons[currentLessonIndex];

  const handleComplete = async () => {
    if (!currentLesson) return;
    if (completedLessons.includes(currentLesson.id)) {
      // Already completed, just move to next
      if (currentLessonIndex < (course?.lessons.length || 0) - 1) {
        setCurrentLessonIndex(currentLessonIndex + 1);
      }
      return;
    }

    try {
      const res = await fetch("/api/student/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lesson_id: currentLesson.id }),
      });
      if (res.ok) {
        setCompletedLessons([...completedLessons, currentLesson.id]);
        
        // Check if course is finished
        if (completedLessons.length + 1 === course?.lessons.length) {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5000);
        }

        if (currentLessonIndex < (course?.lessons.length || 0) - 1) {
          setCurrentLessonIndex(currentLessonIndex + 1);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
  if (!course || !currentLesson) return <div className="text-center py-20">Course or lesson not found</div>;

  const progressPercent = Math.round((completedLessons.length / course.lessons.length) * 100);

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-white">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="flex flex-col border-r border-slate-200 bg-slate-50/50"
          >
            <div className="p-6 border-b border-slate-200 bg-white">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-900 line-clamp-1">{course.title}</h2>
                <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-500">COURSE PROGRESS</span>
                  <span className="text-indigo-600">{progressPercent}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    className="h-full bg-indigo-600" 
                  />
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {course.lessons.map((lesson, i) => (
                <button
                  key={lesson.id}
                  onClick={() => setCurrentLessonIndex(i)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl p-3 text-left transition-all",
                    currentLessonIndex === i 
                      ? "bg-white border border-indigo-100 shadow-sm ring-2 ring-indigo-500/5" 
                      : "hover:bg-white hover:border-slate-200 border border-transparent"
                  )}
                >
                  <div className="shrink-0">
                    {completedLessons.includes(lesson.id) ? (
                      <CheckCircle2 size={20} className="text-emerald-500" />
                    ) : (
                      <Circle size={20} className={currentLessonIndex === i ? "text-indigo-600" : "text-slate-300"} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "text-sm font-bold truncate",
                      currentLessonIndex === i ? "text-indigo-600" : "text-slate-600"
                    )}>
                      {i + 1}. {lesson.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <PlayCircle size={12} className="text-slate-400" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">10:00</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200 px-6 bg-white shrink-0">
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition-all"
              >
                <Menu size={20} />
              </button>
            )}
            <h1 className="font-bold text-slate-900 line-clamp-1">{currentLesson.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/student/dashboard"
              className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              <ArrowLeft size={16} />
              Exit Course
            </Link>
          </div>
        </header>

        {/* Lesson Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-slate-50/30">
          <div className="mx-auto max-w-4xl space-y-8">
            {/* Video Player Mock */}
            <div className="aspect-video overflow-hidden rounded-3xl bg-slate-900 shadow-2xl relative group">
              {currentLesson.video_url ? (
                <iframe
                  src={currentLesson.video_url.replace("watch?v=", "embed/")}
                  className="h-full w-full"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-slate-500">
                  <PlayCircle size={64} className="mb-4 opacity-20" />
                  <p className="font-bold text-slate-600">No video available for this lesson</p>
                </div>
              )}
            </div>

            {/* Content Text */}
            <div className="rounded-3xl bg-white p-8 sm:p-12 shadow-sm border border-slate-200">
              <div className="prose prose-slate max-w-none">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">{currentLesson.title}</h2>
                <div className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {currentLesson.content || "No additional content for this lesson."}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <footer className="h-20 border-t border-slate-200 px-6 bg-white flex items-center justify-between shrink-0">
          <button
            disabled={currentLessonIndex === 0}
            onClick={() => setCurrentLessonIndex(currentLessonIndex - 1)}
            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-30 transition-all"
          >
            <ChevronLeft size={20} />
            Previous
          </button>

          <button
            onClick={handleComplete}
            className={cn(
              "flex items-center gap-2 rounded-xl px-8 py-3 font-bold text-white shadow-lg transition-all",
              completedLessons.includes(currentLesson.id)
                ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
                : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20"
            )}
          >
            {completedLessons.includes(currentLesson.id) ? (
              <>
                <CheckCircle2 size={20} />
                Completed
              </>
            ) : (
              "Mark as Complete"
            )}
            {currentLessonIndex < course.lessons.length - 1 && <ChevronRight size={20} />}
          </button>
        </footer>

        {/* Completion Overlay */}
        <AnimatePresence>
          {showConfetti && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm p-6"
            >
              <div className="text-center max-w-md">
                <div className="mb-6 inline-flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <Trophy size={48} />
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Congratulations!</h2>
                <p className="text-slate-600 mb-8">
                  You've successfully completed the course <span className="font-bold text-slate-900">"{course.title}"</span>. 
                  Keep up the great work and continue your learning journey!
                </p>
                <button
                  onClick={() => setShowConfetti(false)}
                  className="rounded-xl bg-indigo-600 px-8 py-3 font-bold text-white shadow-lg shadow-indigo-500/20"
                >
                  Awesome!
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
