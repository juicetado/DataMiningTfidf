import { Fingerprint, FileText, TrendingUp, Code, BookOpen, LogIn, UserPlus } from 'lucide-react';

export function Navigation() {
  return (
    <nav className="bg-slate-900 border-b border-slate-800">
      <div className="max-w-[1600px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <Fingerprint className="w-8 h-8 text-teal-400" />
              <div className="absolute top-0 right-0 w-3 h-3 bg-purple-400 rounded-full opacity-70" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">Stylometry AI Detective</h1>
              <p className="text-xs text-slate-400">Writing Style Fingerprint Analysis</p>
            </div>
          </div>

          {/* Main Navigation */}
          <div className="flex items-center gap-8">
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg text-white border-b-2 border-teal-400">
              <FileText className="w-4 h-4" />
              <span className="text-sm font-medium">Analysis Dashboard</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white transition-colors">
              <Fingerprint className="w-4 h-4" />
              <span className="text-sm font-medium">Authorship Baseline</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white transition-colors">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">Historical Trends</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white transition-colors">
              <Code className="w-4 h-4" />
              <span className="text-sm font-medium">API Access</span>
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white transition-colors">
              <BookOpen className="w-4 h-4" />
              <span className="text-sm">Documentation</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white transition-colors">
              <LogIn className="w-4 h-4" />
              <span className="text-sm">Log in</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg transition-colors">
              <UserPlus className="w-4 h-4" />
              <span className="text-sm font-medium">Sign Up</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
