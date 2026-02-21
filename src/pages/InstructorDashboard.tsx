import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Plus, Users, BookOpen, BarChart3, MoreVertical, Edit, Trash2, ExternalLink } from "lucide-react";
import { motion } from "motion/react";

interface Course {
  id: number;
  title: string;
  category: string;
  price_type: string;
  student_count: number;
  thumbnail: string;
}

export const InstructorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/instructor/courses")
      .then((res) => res.json())
      .then((data) => {
        setCourses(data);
        setLoading(false);
      });
  }, []);

  const totalStudents = courses.reduce((acc, curr) => acc + curr.student_count, 0);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      const res = await fetch(`/api/instructor/courses/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCourses(courses.filter((c) => c.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Instructor Dashboard</h1>
          <p className="mt-1 text-slate-500">Manage your courses and track student performance.</p>
        </div>
        <Link
          to="/instructor/create-course"
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all"
        >
          <Plus size={20} />
          Create New Course
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Courses", value: courses.length, icon: BookOpen, color: "bg-blue-500" },
          { label: "Total Students", value: totalStudents, icon: Users, color: "bg-emerald-500" },
          { label: "Avg. Students", value: courses.length ? (totalStudents / courses.length).toFixed(1) : 0, icon: BarChart3, color: "bg-amber-500" },
          { label: "Course Rating", value: "4.8", icon: BarChart3, color: "bg-indigo-500" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color} text-white`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Courses Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
          <h2 className="font-bold text-slate-900">Your Published Courses</h2>
        </div>
        
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading courses...</div>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 rounded-full bg-slate-50 p-6 text-slate-300">
              <BookOpen size={48} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No courses yet</h3>
            <p className="text-slate-500">Start by creating your first course.</p>
            <Link to="/instructor/create-course" className="mt-6 font-bold text-indigo-600 hover:text-indigo-700">
              Create Course
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Students</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => (
                  <tr key={course.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={course.thumbnail || `https://picsum.photos/seed/${course.id}/100/100`}
                          alt=""
                          className="h-12 w-12 rounded-lg object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="font-bold text-slate-900 line-clamp-1">{course.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                        {course.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-bold ${course.price_type === 'free' ? 'text-emerald-600' : 'text-indigo-600'}`}>
                        {course.price_type.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-bold text-slate-700">
                        <Users size={16} className="text-slate-400" />
                        {course.student_count}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/courses/${course.id}`}
                          className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-indigo-600 hover:shadow-sm transition-all"
                          title="View Public Page"
                        >
                          <ExternalLink size={18} />
                        </Link>
                        <button className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-amber-600 hover:shadow-sm transition-all">
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(course.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-600 hover:shadow-sm transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
