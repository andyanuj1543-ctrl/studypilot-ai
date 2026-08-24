import Link from 'next/link'
import { BookOpen, Brain, Calendar, ChartBar, CheckCircle, Zap, ArrowRight, Star } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI Study Agent',
    description: 'Tell the AI your exam date and hours available. It creates a personalized day-by-day study plan instantly.',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
  },
  {
    icon: Calendar,
    title: 'Smart Study Plans',
    description: 'Adaptive scheduling that automatically reschedules missed tasks and reprioritizes based on your progress.',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    icon: ChartBar,
    title: 'AI-Generated Quizzes',
    description: 'Instant quizzes on any topic. The AI identifies weak spots and adjusts your study plan accordingly.',
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  {
    icon: Zap,
    title: '"What Should I Study?"',
    description: 'One-click AI recommendation for the single best task to do right now based on your progress.',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  {
    icon: BookOpen,
    title: 'PDF & Notes Analysis',
    description: 'Upload your notes or syllabus PDF. The AI extracts topics, generates summaries, and creates practice questions.',
    color: 'text-pink-600',
    bg: 'bg-pink-50',
  },
  {
    icon: CheckCircle,
    title: 'Progress Analytics',
    description: 'Visual dashboards showing study hours, quiz performance, topic completion, and weak vs strong areas.',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
  },
]

const testimonials = [
  { name: 'Priya S.', exam: 'UPSC CSE', quote: 'Cleared mains with 87 marks above cutoff. The adaptive planning was a game-changer.', stars: 5 },
  { name: 'Rahul M.', exam: 'JEE Advanced', quote: 'The AI kept rescheduling my plan when I fell behind. Never felt lost.', stars: 5 },
  { name: 'Ananya K.', exam: 'CAT 2024', quote: 'The quiz analysis identified my weak areas in DILR. Scored 99.2 percentile.', stars: 5 },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="StudyPilot AI" className="w-8 h-8 object-contain" />
              <span className="font-bold text-gray-900 text-xl">Study<span className="text-blue-600">Pilot</span></span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">How it works</a>
              <a href="#testimonials" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Reviews</a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/auth/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors font-medium">
                Log in
              </Link>
              <Link
                href="/auth/signup"
                className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-white to-purple-50 -z-10" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-200/30 rounded-full blur-3xl -z-10" />
        
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-100 text-violet-700 text-sm font-medium px-4 py-1.5 rounded-full mb-8">
            <Zap className="w-4 h-4" />
            Powered by Gemini AI
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">
            Your AI{' '}
            <span className="bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              Study Agent
            </span>
          </h1>

          <p className="text-xl sm:text-2xl text-gray-500 max-w-2xl mx-auto mb-4 leading-relaxed">
            Tell it your exam date. It builds your study plan, tracks progress, and adapts when life happens.
          </p>

          {/* Example prompt */}
          <div className="inline-flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-5 py-3 mb-10 text-left max-w-xl">
            <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Brain className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Example prompt</p>
              <p className="text-sm text-gray-700 font-medium">
                &quot;My DSA exam is on Sept 15. I can study 2 hours/day. I&apos;m weak in trees and graphs.&quot;
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/auth/signup"
              className="group flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold px-8 py-4 rounded-xl hover:opacity-90 transition-all shadow-lg shadow-violet-200 text-lg"
            >
              Start Studying Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/auth/login"
              className="flex items-center gap-2 bg-white text-gray-700 font-semibold px-8 py-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-all text-lg"
            >
              Log In
            </Link>
          </div>

          {/* Social proof */}
          <p className="text-sm text-gray-400 mt-8">
            No credit card required · Free to get started
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to ace your exam
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              StudyPilot AI combines intelligent planning, adaptive learning, and real-time feedback.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="group p-6 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-200"
                >
                  <div className={`w-12 h-12 ${feature.bg} rounded-xl flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-500 leading-relaxed text-sm">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-xl text-gray-500">Get from zero to a complete study plan in under 2 minutes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Tell the AI your goal',
                description: 'Share your subject, exam date, available hours, and current preparation level in natural language.',
                color: 'bg-violet-600',
              },
              {
                step: '02',
                title: 'Get your study plan',
                description: 'The AI generates a personalized day-by-day schedule with topic prioritization and study tips.',
                color: 'bg-purple-600',
              },
              {
                step: '03',
                title: 'Study & adapt',
                description: 'Complete tasks, take quizzes, and let the AI continuously optimize your plan based on progress.',
                color: 'bg-indigo-600',
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-6`}>
                  <span className="text-2xl font-bold text-white">{item.step}</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Students love StudyPilot AI</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic leading-relaxed">&quot;{t.quote}&quot;</p>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                  <p className="text-gray-400 text-xs">{t.exam}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-violet-600 to-purple-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to study smarter?
          </h2>
          <p className="text-xl text-violet-100 mb-10">
            Join thousands of students who use StudyPilot AI to ace their exams.
          </p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 bg-white text-violet-700 font-bold px-8 py-4 rounded-xl hover:bg-violet-50 transition-colors text-lg shadow-xl"
          >
            Start Studying Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-gray-900 text-center">
        <div className="flex items-center justify-center gap-2.5 mb-3">
          <img src="/logo.png" alt="StudyPilot AI" className="w-6 h-6 object-contain" />
          <span className="font-bold text-white text-lg">Study<span className="text-blue-500">Pilot</span></span>
        </div>
        <p className="text-gray-400 text-sm">© 2026 StudyPilot AI. Your AI Study Agent.</p>
      </footer>
    </div>
  )
}
