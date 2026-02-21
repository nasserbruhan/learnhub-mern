import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BookOpen, Clock, Play, Search, Filter, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "motion/react";

interface Course {
  id: number;
  title: string;
  thumbnail: string;
  category: string;
  instructor_name: string;
}

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/my-courses")
      .then((res) => res.json())
      .then((data) => {
        setCourses(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My Learning</h1>
          <p className="mt-1 text-slate-500">Welcome back, {user?.name}! Continue where you left off.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search my courses..."
              className="rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
          <button className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 transition-all">
            <Filter size={20} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-indigo-600" size={40} />
        </div>
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center rounded-3xl border-2 border-dashed border-slate-200 bg-white">
          <div className="mb-6 rounded-full bg-slate-50 p-8 text-slate-300">
            <BookOpen size={64} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">No courses enrolled yet</h3>
          <p className="mt-2 text-slate-500 max-w-md">
            Explore our catalog and start learning today. Thousands of courses are waiting for you.
          </p>
          <Link
            to="/"
            className="mt-8 rounded-xl bg-indigo-600 px-8 py-3 font-bold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:shadow-xl hover:-translate-y-1"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={course.thumbnail || `https://picsum.photos/seed/${course.id}/800/450`}
                  alt={course.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Link
                    to={`/learning/${course.id}`}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-indigo-600 shadow-xl"
                  >
                    <Play size={24} fill="currentColor" />
                  </Link>
                </div>
              </div>
              
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                    {course.category}
                  </span>
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                    <Clock size={12} />
                    <span>65% Complete</span>
                  </div>
                </div>
                
                <h3 className="mb-2 text-lg font-bold text-slate-900 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">
                  {course.title}
                </h3>
                <p className="mb-6 text-sm text-slate-500 font-medium">
                  By {course.instructor_name}
                </p>

                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[65%] rounded-full bg-indigo-600" />
                  </div>
                </div>
                
                <div className="mt-auto pt-4 border-t border-slate-100">
                  <Link
                    to={`/learning/${course.id}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 py-3 text-sm font-bold text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all"
                  >
                    Continue Learning
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
