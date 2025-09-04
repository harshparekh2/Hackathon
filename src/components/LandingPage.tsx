import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Sliders, Users, Zap, Award, ShieldCheck, MapPin, BookOpen } from 'lucide-react';

const FeatureCard = ({ icon, title, description, delay }: { icon: React.ReactNode; title: string; description: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    viewport={{ once: true }}
    className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg hover:bg-white/10 transition-all duration-300 h-full"
  >
    <div className="flex items-center justify-center h-12 w-12 rounded-full bg-blue-500/20 mb-4 border border-blue-400/30">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
    <p className="text-gray-300">{description}</p>
  </motion.div>
);

const FloatingIcon = ({ icon: Icon, className, delay, size = 64 }: { icon: React.ElementType; className: string; delay: number; size?: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.5 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.5, delay: delay + 0.5 }}
    className={`absolute z-0 text-white/10 ${className}`}
  >
    <motion.div
      animate={{ y: [0, -10, 0, 10, 0] }}
      transition={{ duration: Math.random() * 5 + 5, repeat: Infinity, ease: 'easeInOut', delay: delay * 2 }}
    >
      <Icon size={size} />
    </motion.div>
  </motion.div>
);

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const handleNavigateToLogin = () => navigate('/login');

  return (
    <div className="min-h-screen bg-gray-900 text-white overflow-hidden relative">
      {/* Glowing Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[40rem] h-[40rem] bg-purple-600/30 rounded-full filter blur-3xl animate-blob"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[40rem] h-[40rem] bg-blue-600/30 rounded-full filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10">
        {/* Navbar */}
        <header className="py-5 px-4 sm:px-6 lg:px-8">
          <nav className="flex justify-between items-center max-w-7xl mx-auto">
            <div className="flex items-center space-x-3">
              <Calendar className="h-8 w-8 text-blue-400" />
              <span className="text-2xl font-bold">EduScheduler</span>
            </div>
            <motion.button
              onClick={handleNavigateToLogin}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold py-2 px-6 rounded-lg hover:bg-white/20 transition-colors"
            >
              Login
            </motion.button>
          </nav>
        </header>

        {/* Hero Section */}
        <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-24 pb-32">
          <FloatingIcon icon={Calendar} className="top-[10%] left-[15%]" delay={0.1} size={80} />
          <FloatingIcon icon={Users} className="top-[20%] right-[20%]" delay={0.3} size={60} />
          <FloatingIcon icon={MapPin} className="bottom-[25%] left-[25%]" delay={0.5} size={50} />
          <FloatingIcon icon={BookOpen} className="bottom-[15%] right-[10%]" delay={0.2} size={70} />

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500"
          >
            Intelligent Timetable Scheduling
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-gray-300"
          >
            Automate your institution's scheduling process with our AI-powered, clash-free timetable generator. Save time, optimize resources, and enhance efficiency.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10"
          >
            <motion.button
              onClick={handleNavigateToLogin}
              whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(99, 102, 241, 0.5)" }}
              whileTap={{ scale: 0.95 }}
              className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-indigo-500 transition-all duration-300"
            >
              Get Started Now
            </motion.button>
          </motion.div>
        </main>

        {/* Features Section */}
        <section className="py-20 bg-gray-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold">Why Choose EduScheduler?</h2>
              <p className="mt-4 text-lg text-gray-400">Everything you need for seamless academic planning.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <FeatureCard
                icon={<Zap size={24} className="text-blue-400" />}
                title="Automated Generation"
                description="Create complex, clash-free timetables in minutes with our powerful optimization algorithm."
                delay={0}
              />
              <FeatureCard
                icon={<Sliders size={24} className="text-blue-400" />}
                title="Resource Management"
                description="Efficiently manage classrooms, faculty availability, and subject constraints all in one place."
                delay={0.1}
              />
              <FeatureCard
                icon={<Users size={24} className="text-blue-400" />}
                title="Multi-User Ready"
                description="Designed for administrators, with clear views and role-based access for your entire institution."
                delay={0.2}
              />
              <FeatureCard
                icon={<Award size={24} className="text-blue-400" />}
                title="Customizable Breaks"
                description="Easily schedule lunch breaks, recesses, and other non-academic activities across all timetables."
                delay={0.3}
              />
              <FeatureCard
                icon={<ShieldCheck size={24} className="text-blue-400" />}
                title="Secure & Reliable"
                description="Built on modern, secure technology to keep your institution's data safe and accessible."
                delay={0.4}
              />
              <FeatureCard
                icon={<Calendar size={24} className="text-blue-400" />}
                title="Easy Export"
                description="Export your finalized timetables to PDF or Excel with a single click for easy distribution."
                delay={0.5}
              />
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-3xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500"
            >
              Ready to Revolutionize Your Scheduling?
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="mt-4 text-lg text-gray-300"
            >
              Join leading institutions in optimizing planning with EduScheduler. Get started in minutes.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              viewport={{ once: true }}
              className="mt-8"
            >
              <motion.button
                onClick={handleNavigateToLogin}
                whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(99, 102, 241, 0.5)" }}
                whileTap={{ scale: 0.95 }}
                className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-indigo-500 transition-all duration-300"
              >
                Start Your Free Trial
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center py-10">
          <p className="text-gray-400">&copy; {new Date().getFullYear()} EduScheduler. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default LandingPage;
