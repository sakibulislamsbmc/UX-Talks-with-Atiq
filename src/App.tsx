import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import YouTube from 'react-youtube';
import ReactMarkdown from 'react-markdown';
import { GoogleGenAI } from '@google/genai';
import Confetti from 'react-confetti';
import { 
  Check, PlayCircle, Layers, Briefcase, Rocket, Zap, Palette, Sparkles, MonitorPlay, 
  Folder, Component, ExternalLink, Plus, Minus, PenTool, Users, ChevronLeft, 
  Compass, Type, Pipette, FileCode, MonitorSmartphone, Video, 
  Crosshair, Ruler, Activity, Image as ImageIcon, Dribbble, Camera, Box, ShoppingCart, Trophy, Coffee, 
  Target, X, BrainCircuit, PlaySquare, ChevronRight, Menu, AlignLeft, Clock, Play
} from "lucide-react";

// Initialize Gemini
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
} catch (e) {
  console.warn("Failed to initialize Gemini API", e);
}

// --- Data Models --- //
const episodes = [
  { id: 1, title: "UX QnA", videoId: "yeCGjkqhx9g", duration: "10:00" },
  { id: 2, title: "Bias in UX Design", videoId: "yfepOKw88u8", duration: "12:30" },
  { id: 3, title: "UX QnA 2", videoId: "SxIOx28esHo", duration: "15:45" },
  { id: 4, title: "Dunning Kruger Effect & Imposter Syndrome", videoId: "eMxiGE_pGhc", duration: "14:20" },
  { id: 5, title: "UX QnA 3", videoId: "oAHR46_OncA", duration: "18:10" },
  { id: 6, title: "How to do Requirement Analysis in Product Design", videoId: "kn1GOsddCKg", duration: "20:05" },
  { id: 7, title: "How to Get Remote Jobs | Firoz Ahmad, Senior Product Designer, Goava", videoId: "5MA_qC1KOws", duration: "25:30" },
  { id: 8, title: "Don’t Design without Context", videoId: "osY7DadRKqA", duration: "11:15" },
  { id: 9, title: "Are you a “Google Certified Designer”?", videoId: "zT1_UEXHDQE", duration: "09:45" },
  { id: 10, title: "Are You Growing as a Product Designer?", videoId: "j89BhKj3k70", duration: "16:20" },
  { id: 11, title: "My Toptal Experience | Shoaib Mahmud, Senior Product Designer, Toptal", videoId: "gvJieLTJr5E", duration: "22:10" },
  { id: 12, title: "Agency or Startup? Where Should I Join?", videoId: "jQNs1Xc8RI4", duration: "13:50" },
  { id: 13, title: "Photoshop, XD or Figma? What should I use for Product Design?", videoId: "SIDwc3IvHIY", duration: "17:40" },
  { id: 14, title: "How to prepare a better CV as Product Designer", videoId: "5Zej7c8T574", duration: "19:25" },
  { id: 15, title: "11 Mindblowing User Psychology Every UX Designer Should Know", videoId: "WQf73CuZQYI", duration: "24:15" },
  { id: 16, title: "Pathao Design Life | Shamsuddin Chowdhury Delwar, Lead Product Designer", videoId: "W0RBUU-6AuI", duration: "28:50" },
  { id: 17, title: "UX Portfolio | The Only UX Portfolio Guide You'll Ever Need", videoId: "KgRFXT1TuIE", duration: "32:10" },
  { id: 18, title: "10 Minute School Design Life | Shad Iqbal, Lead Product Designer", videoId: "X4yh1O2VEWY", duration: "26:40" },
  { id: 19, title: "Remote Job Preparation 101: Everything You Need To Know", videoId: "tNUA-rnK8io", duration: "35:15" },
  { id: 20, title: "Joomshaper & Design Adda | Risat Rajin, Former Chief Design Officer (CDO)", videoId: "V7v9Gdozr18", duration: "30:20" }
];

const overviewData = [
  { icon: <Users className="w-6 h-6 text-violet-400" />, title: "Students & Professionals", desc: "স্কুল-কলেজ ও ইউনিভার্সিটিতে পড়ুয়া ছাত্রছাত্রী এবং যারা ক্যারিয়ার গড়তে আগ্রহী।" },
  { icon: <Briefcase className="w-6 h-6 text-violet-400" />, title: "Freelancers", desc: "চাকরি বা ব্যবসার পাশাপাশি যারা Graphic Design শিখে Extra ইনকাম করতে চান।" },
  { icon: <Rocket className="w-6 h-6 text-violet-400" />, title: "Career Seekers", desc: "যারা গ্রাফিক ডিজাইন শিখতে ইচ্ছুক এবং এই ইন্ডাস্ট্রিতে প্রফেশনাল ক্যারিয়ার গড়তে চান।" }
];

const outcomesData = [
  { icon: <Zap className="w-6 h-6 text-orange-400" />, title: "Modern AI Integration", desc: "Midjourney, Adobe Firefly, DALL·E এবং অন্যান্য AI টুলসের প্রফেশনাল ব্যবহার।" },
  { icon: <Palette className="w-6 h-6 text-blue-400" />, title: "Advanced PS & AI", desc: "Adobe Illustrator এবং Photoshop এর মাধ্যমে অ্যাডভান্সড ডিজাইন টেকনিক।" },
  { icon: <Sparkles className="w-6 h-6 text-pink-400" />, title: "Branding & Logo Design", desc: "AI-powered লোগো এবং ব্র্যান্ডিং ডিজাইন প্রসেস এবং রিয়েল-ওয়ার্ল্ড প্রোজেক্ট।" },
  { icon: <Rocket className="w-6 h-6 text-yellow-400" />, title: "Marketplace Strategy", desc: "Fiverr, Upwork, Behance এবং Dribbble-এ কাজ করার কার্যকরী কৌশল।" },
  { icon: <MonitorPlay className="w-6 h-6 text-green-400" />, title: "Modern Portfolio", desc: "ফ্রীল্যান্সিং এবং চাকরির জন্য একটি স্ট্রং এবং মডার্ন পোর্টফোলিও তৈরি করা।" },
  { icon: <Zap className="w-6 h-6 text-emerald-400" />, title: "Efficient AI Workflow", desc: "AI টুলস ব্যবহার করে প্রোডাক্টিভিটি বাড়ানো এবং স্মার্ট ডিজাইন স্কিল অর্জন।" }
];

const curriculumData = [
  {
    category: "Adobe Photoshop",
    items: ["প্রয়োজনীয় সকল টুল ও এর প্রয়োগ", "টাইপোগ্রাফি, ইমেজ এডিটিং ও ম্যানিপুলেশন", "ফটোশপ সংক্রান্ত বিভিন্ন প্রফেশনাল প্রোজেক্ট", "ডিজাইন জগতের সেরা সফটওয়্যার গুলোর গাইডলাইন"]
  },
  {
    category: "Adobe Illustrator",
    items: ["প্রয়োজনীয় সকল টুল ও এর প্রয়োগ", "লোগো, ব্র্যান্ড ও স্টেশনারি ডিজাইন", "প্রিন্ট ডিজাইন ও ডিজিটাল কন্টেন্ট ডিজাইন", "বিভিন্ন প্র্যাক্টিক্যাল প্রোজেক্ট ও পোর্টফোলিও তৈরি"]
  },
  {
    category: "Artificial Intelligence (AI)",
    items: ["AI ব্যবহার করে কিভাবে আইডিয়া বের করতে হয়", "আইডিয়াকে ডিজাইন রূপে রূপান্তর করার বিস্তারিত লেসন", "Midjourney, Firefly এবং DALL·E ইন্টিগ্রেশন"]
  },
  {
    category: "Freelancing & Marketplace",
    items: ["মার্কেটপ্লেসে যথাযথভাবে অ্যাকাউন্ট খোলা ও গিগ তৈরি", "ক্লায়েন্ট কমিউনিকেশন ও বিডিং কৌশল", "মার্কেটপ্লেস থেকে ডলার ট্রান্সফার ও টাকা উত্তোলন"]
  },
  {
    category: "Local Job Market & Career",
    items: ["বাংলাদেশি লোকাল কোম্পানিতে চাকরি সন্ধান", "প্রফেশনাল সিভি তৈরির প্রক্রিয়া ও গাইডলাইন", "ইন্টারভিউ সংক্রান্ত বিভিন্ন টেকনিক ও ৩টি স্পেশাল অ্যাসাইনমেন্ট"]
  }
];

const bonusData = [
  { icon: <Folder className="w-6 h-6 text-yellow-400" />, title: "Practice Files", desc: "প্র্যাকটিসের জন্য project file, assets, demo materials যা editable sample files" },
  { icon: <Component className="w-6 h-6 text-emerald-400" />, title: "Preset / Template Ideas", desc: "Text Presets, Logo Animation Templates, Motion Graphics Templates এবং Liquid Glass Effect Templates" },
  { icon: <ExternalLink className="w-6 h-6 text-blue-400" />, title: "Freelance Direction", desc: "কীভাবে নিজের স্কিল সেলস করে ক্লায়েন্টের কাজ করার জন্য উপযুক্ত হবেন, পোর্টফোলিও বিল্ড করবেন ও প্রজেক্টের কাজ রেডি করবেন।" }
];

const faqs = [
  "এই course কি beginner-দের জন্য suitable?",
  "এই course শেষ করে কি client work-এর জন্য প্রস্তুত হওয়া যাবে?",
  "Mobile দিয়ে কি করা যাবে?",
  "Payment করার পরে কীভাবে join করব?"
];

const islamicEbooks = [
  { title: "আল্লাহর প্রতি সুধারণা -ইমাম ইবনু আবিদ দুনইয়া", imgUrl: "https://www.image2url.com/r2/default/images/1776584776194-5efc7a00-29f1-44d3-893a-86027f89d40c.webp", pdfId: "1fyh2bs_ZreUjiyYcBGbgtbM8e3jZ2hHN", originalPrice: "300" },
  { title: "রাসূলুল্লাহ (সঃ) এর সকাল-সন্ধ্যার দু'আ ও যিকর", imgUrl: "https://www.image2url.com/r2/default/images/1776585610178-f1901858-b26f-40f1-9247-480c37b8be53.jpg", pdfId: "1_Uoaxqg2MJ1igbgQw99a2tGAymzCY4h4", originalPrice: "50" },
  { title: "মুমিনের_ক্যারিয়ার_ভাবনা", imgUrl: "https://www.image2url.com/r2/default/images/1776585579242-65e31148-4ebf-4243-8050-7cec27ecaced.webp", pdfId: "1K_qlXTlwnGQxufD5w3ntyy0tvWGs2Gos", originalPrice: "500" },
  { title: "ফুল হয়ে ফোটো -শাইখ আহমাদ মুসা জিবরিল (হাফি.) ও মোহাম্মাদ হোবলস", imgUrl: "https://www.image2url.com/r2/default/images/1776585536751-3b446f00-8083-4cd2-91ea-504ca3618b52.webp", pdfId: "1U4qhjkWMSiwhe9_hyq0Fghvn3kUildOr", originalPrice: "1050" },
  { title: "এবার_ভিন্ন_কিছু_হোক", imgUrl: "https://www.image2url.com/r2/default/images/1776585393309-b40d82d2-92c1-435d-acfd-6c9a9f731592.webp", pdfId: "1E5sW81zPG713ksSNwo7W8uTSiAtvovk4", originalPrice: "400" }
];

const assessmentQuestions = [
  "আমি সুন্দর ব্যাকগ্রাউন্ড বানাতে পারি।",
  "আমি লোগো বানানোর সময় খুব সহজেই আইডিয়া পেয়ে যাই।",
  "টাইপোগ্রাফি নিয়ে আমার কোনো ধরণের সমস্যা হয় না।",
  "আমি ডিজাইনের বেসিক সব গ্রামার আগে থেকেই জানি।",
  "আমার ডিজাইন প্রথমবারেই অ্যাপ্রুভ হয়ে যায়।",
  "ফন্ট নিয়ে আমি কখনও ঝামেলায় পড়িনি।",
  "আমি ফটোশপ ও ইলাস্ট্রেটর - উভয় সফটওয়্যারেই ডিজাইনের কাজ করতে পারি।",
  "আমি পোস্টার, ইনফোগ্রাফিক, ব্যানার, লোগোসহ সব ধরনের ডিজাইন করতে পারি।",
  "কালার কম্বিনেশন ঠিক করতে আমার কোনো সমস্যাই হয়বিধা হয় না।",
  "আমি ডিজাইন ফ্রিল্যান্সার হিসেবে অনেকগুলো কাজ ইতিমধ্যে করেছি।"
];

// --- Utilities --- //
function Accordion({ title, idx }: { title: string, idx: number, key?: number | string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ scale: 1.01 }} transition={{ delay: (idx % 10) * 0.05, duration: 0.3 }}
      className="bg-[#161a2b] border border-[#262c43] rounded-xl overflow-hidden mb-3 transition-colors hover:bg-[#1a1f33]"
    >
      <button className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none" onClick={() => setIsOpen(!isOpen)}>
        <span className="font-semibold text-gray-200">{title}</span>
        {isOpen ? <Minus className="w-5 h-5 text-violet-400" /> : <Plus className="w-5 h-5 text-gray-400" />}
      </button>
      {isOpen && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="px-6 pb-5 text-gray-400 text-sm">
          Details and answers will be published soon. Stay tuned!
        </motion.div>
      )}
    </motion.div>
  );
}

function SectionBadge({ text }: { text: string }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/10 mb-6">
      <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]"></span>
      <span className="text-xs font-semibold text-gray-300 uppercase tracking-widest">{text}</span>
    </div>
  );
}

// --- Main Components --- //
export function MainNavbar() {
  const navigate = useNavigate();
  return (
    <nav className="border-b border-[#262c43] bg-[#0d1017]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <motion.div whileHover={{ rotate: 180, scale: 1.1 }} transition={{ duration: 0.5 }} className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-2 shadow-lg">
            <Layers className="w-full h-full text-white" />
          </motion.div>
          <div className="font-bold text-xl tracking-tight text-white hidden sm:block">UX Talks<span className="text-purple-400 font-light"> with Atiq</span></div>
        </Link>
        <div className="hidden md:flex gap-8 text-sm font-semibold text-gray-200">
          <a href="/#overview" className="hover:text-white transition-colors">Overview</a>
          <a href="/#outcomes" className="hover:text-white transition-colors">কী শিখবেন</a>
          <a href="/#curriculum" className="hover:text-white transition-colors">Curriculum</a>
          <a href="/#ebook" className="hover:text-white transition-colors text-fuchsia-400">Ebook</a>
          <a href="/#faq" className="hover:text-white transition-colors">FAQ</a>
        </div>
        <motion.button 
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/learn/1')}
          className="bg-white text-black hover:bg-gray-200 px-6 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(255,255,255,0.2)]"
        >
          <PlayCircle size={18} /> Enroll Now
        </motion.button>
      </div>
    </nav>
  );
}

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0d1017] text-gray-200 font-sans selection:bg-purple-500/30">
      <MainNavbar />
      
      {/* 🚀 THE UPDATED COURSE HERO SECTION 🚀 */}
      <section className="relative pt-20 pb-32 overflow-hidden items-center flex flex-col justify-center min-h-[90vh]">
        <div className="absolute top-0 inset-x-0 h-full flex items-center justify-center pointer-events-none opacity-20">
          <div className="w-[800px] h-[500px] bg-purple-600 rounded-full blur-[120px] mix-blend-screen mix-blend-lighten will-change-transform translate-y-[-20%] animate-pulse duration-1000"></div>
          <div className="w-[600px] h-[600px] bg-indigo-600 rounded-full blur-[150px] mix-blend-screen absolute will-change-transform translate-x-[20%]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 w-full grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
              <span className="text-xs font-semibold text-purple-300 tracking-wider uppercase">100% Free Live Course</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1]">
              UI/UX Design
              <span className="block mt-2 font-light text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                Fundamentals
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-400 font-light leading-relaxed max-w-2xl border-l-4 border-purple-500 pl-4">
              বাংলা ভাষায় UI-UX ডিজাইন শেখার সবচেয়ে বড় প্ল্যাটফর্ম। 
              <br />
              <span className="text-lg mt-2 inline-block font-normal text-gray-500">x UX Talks with Atiq</span>
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 w-full sm:w-auto">
              <motion.button 
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/learn/1')}
                className="w-full sm:w-auto bg-white text-gray-950 px-8 py-4 rounded-full font-bold text-lg flex items-center justify-center gap-3 shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.25)] transition-all"
              >
                Start Learning Now <PlayCircle className="fill-black w-6 h-6" />
              </motion.button>
              <div className="flex items-center gap-3 text-sm font-medium text-gray-400 px-4 py-2 border border-white/10 rounded-full bg-white/5 backdrop-blur-sm">
                <span className="line-through text-gray-500">৳6000</span>
                <span className="text-green-400 font-bold ml-1 flex items-center gap-1"><Check size={14}/> FREE</span>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-8 border-t border-white/5 w-full">
               <div className="flex -space-x-4">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-gray-950 bg-gray-800 flex items-center justify-center overflow-hidden">
                       <img src={"https://api.dicebear.com/7.x/avataaars/svg?seed=" + (i+10)} alt="avatar" />
                    </div>
                  ))}
               </div>
               <div className="text-sm text-gray-400">
                 <span className="text-white font-bold block">10,000+</span> 
                 Designers Enrolled
               </div>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.9, rotateX: 10 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ duration: 0.8, type: "spring", bounce: 0.4 }} className="relative lg:h-[600px] flex justify-center items-center perspective-1000">
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-indigo-500/20 rounded-[2rem] blur-3xl transform -rotate-6"></div>
            <img src="https://www.image2url.com/r2/default/images/1776880223964-6670e0b6-dc86-4a07-b1b6-c5da3d928e58.jpg" alt="Course Thumbnail" className="w-full max-w-lg object-cover rounded-[2rem] border border-white/10 shadow-2xl relative z-10 hover:-translate-y-2 transition-transform duration-500" />
            
            <div className="absolute top-10 -left-6 bg-gray-900/80 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-xl z-20 flex items-center gap-3 animate-bounce shadow-purple-500/20" style={{animationDuration: '3s'}}>
               <Video className="text-purple-400 w-8 h-8" />
               <div><div className="text-white font-bold text-sm">20 Episodes</div><div className="text-gray-400 text-xs text-nowrap">Deep dive into UI/UX</div></div>
            </div>
            <div className="absolute bottom-20 -right-8 bg-gray-900/80 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-xl z-20 flex items-center gap-3 animate-bounce shadow-indigo-500/20" style={{animationDuration: '4s', animationDelay: '1s'}}>
               <BrainCircuit className="text-indigo-400 w-8 h-8" />
               <div><div className="text-white font-bold text-sm">AI Powered</div><div className="text-gray-400 text-xs text-nowrap">Generative Tools integration</div></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Tools Section Update */}
      <section className="py-20 bg-[#121626]/50 border-y border-[#262c43]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm font-semibold tracking-widest text-gray-500 uppercase mb-8">Master the Industry Standard Tools</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-70 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 bg-[#F24E1E]/10 rounded-2xl flex items-center justify-center p-3 group-hover:scale-110 transition-transform"><img src="https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg" alt="Figma" className="w-full h-full" /></div><span className="text-xs font-bold font-mono">Figma</span></div>
            <div className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 bg-[#31A8FF]/10 rounded-2xl flex items-center justify-center p-3 group-hover:scale-110 transition-transform"><img src="https://upload.wikimedia.org/wikipedia/commons/a/af/Adobe_Photoshop_CC_icon.svg" alt="Photoshop" className="w-full h-full" /></div><span className="text-xs font-bold font-mono">Photoshop</span></div>
            <div className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 bg-[#FF9A00]/10 rounded-2xl flex items-center justify-center p-3 group-hover:scale-110 transition-transform"><img src="https://upload.wikimedia.org/wikipedia/commons/f/fb/Adobe_Illustrator_CC_icon.svg" alt="Illustrator" className="w-full h-full" /></div><span className="text-xs font-bold font-mono">Illustrator</span></div>
            <div className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 bg-[#FF3366]/10 rounded-2xl flex items-center justify-center p-3 group-hover:scale-110 transition-transform"><img src="https://upload.wikimedia.org/wikipedia/commons/4/48/Adobe_InDesign_CC_icon.svg" alt="InDesign" className="w-full h-full" /></div><span className="text-xs font-bold font-mono">InDesign</span></div>
            <div className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center p-4 group-hover:scale-110 transition-transform"><BrainCircuit className="w-full h-full text-purple-400" /></div><span className="text-xs font-bold font-mono">Generative AI</span></div>
          </div>
        </div>
      </section>

      {/* Detailed Hero Intro Continuation */}
      <section className="py-24 border-b border-[#262c43]">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-12">
          <div><h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">Why Learn UI/UX?</h2><p className="text-lg text-gray-400 leading-relaxed">এই কোর্সটি বিশেষভাবে তৈরি করা হয়েছে তাদের জন্য যারা UI/UX ডিজাইন এর গভীরে প্রবেশ করতে চান। আপনি যদি গ্রাফিক ডিজাইনার, ওয়েব ডেভেলপার অথবা সম্পূর্ণ নতুন কেউ হয়ে থাকেন, প্রোডাক্ট ডিজাইনের এই দুনিয়ার সব বেসিক এবং অ্যাডভান্সড কনসেপ্ট আপনি এই কোর্স থেকে শিখতে পারবেন।</p></div>
          <div className="grid md:grid-cols-2 gap-6 text-left">
             <div className="bg-[#121626] border border-[#262c43] p-8 rounded-3xl"><div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center mb-6"><Target className="w-6 h-6 text-indigo-400" /></div><h3 className="text-xl font-bold text-white mb-3">Portfolio Ready</h3><p className="text-gray-400">বাস্তব প্রোজেক্ট ভিত্তিক আলোচনা এবং পোর্টফোলিও তৈরির সম্পূর্ণ গাইডলাইন।</p></div>
             <div className="bg-[#121626] border border-[#262c43] p-8 rounded-3xl"><div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-6"><Briefcase className="w-6 h-6 text-purple-400" /></div><h3 className="text-xl font-bold text-white mb-3">Career Focused</h3><p className="text-gray-400">রিমোট জব, ফ্রিল্যান্সিং এবং এজেন্সিতে কাজের জন্য নিজেকে প্রস্তুত করুন।</p></div>
          </div>
        </div>
      </section>

      {/* 🏛 PREVIOUS SECTIONS RESTORED 🏛 */}

      {/* Overview Section */}
      <section id="overview" className="py-24 relative z-10 border-b border-[#262c43]">
        <div className="max-w-7xl mx-auto px-6">
          <SectionBadge text="Course Target Audience" />
          <h2 className="text-3xl md:text-5xl font-bold mb-12">কাদের জন্য এই কোর্স?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {overviewData.map((item, idx) => (
              <div key={idx} className="bg-[#121626] p-8 rounded-3xl border border-[#262c43]">
                <div className="w-12 h-12 bg-violet-500/20 rounded-xl flex items-center justify-center mb-6">{item.icon}</div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Outcomes Section */}
      <section id="outcomes" className="py-24 bg-[#121626] border-b border-[#262c43]">
        <div className="max-w-7xl mx-auto px-6">
          <SectionBadge text="Course Outcomes" />
          <h2 className="text-3xl md:text-5xl font-bold mb-12">কী কী শিখবেন?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {outcomesData.map((outcome, idx) => (
              <motion.div key={idx} whileHover={{ y: -5 }} className="bg-[#0d1017] p-8 rounded-[2rem] border border-[#262c43] hover:border-violet-500/30 transition-all">
                <div className="mb-6">{outcome.icon}</div>
                <h3 className="text-xl font-bold text-gray-200 mb-3">{outcome.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{outcome.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Curriculum */}
      <section id="curriculum" className="py-24 border-b border-[#262c43]">
        <div className="max-w-7xl mx-auto px-6">
          <SectionBadge text="Syllabus" />
          <h2 className="text-3xl md:text-5xl font-bold mb-12">কোর্স কারিকুলাম</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {curriculumData.map((section, idx) => (
               <div key={idx} className="bg-[#121626] border border-[#262c43] p-8 rounded-3xl">
                 <h3 className="text-xl font-bold mb-6 text-fuchsia-400">{section.category}</h3>
                 <ul className="space-y-4">
                   {section.items.map((item, i) => (
                     <li key={i} className="flex gap-3 text-gray-300">
                       <Check className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                       <span className="leading-relaxed">{item}</span>
                     </li>
                   ))}
                 </ul>
               </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bonuses */}
      <section id="bonus" className="py-24 border-b border-[#262c43] bg-[#121626]">
        <div className="max-w-7xl mx-auto px-6">
          <SectionBadge text="Special Bonuses" />
          <h2 className="text-3xl md:text-5xl font-bold mb-12">কোর্সের সাথে পাচ্ছেন</h2>
          <div className="grid md:grid-cols-3 gap-6 text-left">
            {bonusData.map((bonus, idx) => (
              <div key={idx} className="bg-[#0d1017] p-8 rounded-3xl border border-[#262c43] relative overflow-hidden group">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6">{bonus.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{bonus.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{bonus.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ebooks */}
      <section id="ebook" className="py-24 border-b border-[#262c43]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <div>
              <SectionBadge text="Premium Resources" />
              <h2 className="text-3xl md:text-5xl font-bold">Islamic Ebooks Collection</h2>
              <p className="text-gray-400 mt-4 max-w-xl">কোর্সে জয়েন করলেই পাচ্ছেন এই প্রয়োজনীয় এবং মূল্যবান ই-বুকগুলো সম্পূর্ণ বিনামূল্যে!</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {islamicEbooks.map((book, idx) => (
              <motion.div key={idx} whileHover={{ y: -5 }} className="bg-[#121626] border border-[#262c43] rounded-3xl overflow-hidden flex flex-col group">
                <div className="h-64 overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121626] via-transparent to-transparent z-10"></div>
                  <img src={book.imgUrl} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 right-3 bg-fuchsia-500 text-white text-xs font-bold px-3 py-1 rounded-full z-20 shadow-lg">FREE</div>
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="font-bold text-gray-200 mb-4 line-clamp-2 leading-snug" title={book.title}>{book.title}</h3>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-gray-500 line-through mr-2">৳{book.originalPrice}</span>
                      <span className="text-emerald-400 font-bold">৳0</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pre Assessment Teaser */}
      <section className="py-24 border-b border-[#262c43] bg-[#121626] text-center">
         <div className="max-w-4xl mx-auto px-6">
           <h2 className="text-4xl font-bold mb-6">Test Your Design Skills</h2>
           <p className="text-gray-400 text-lg mb-8">Take our self-assessment test to see if you are ready for advanced level design challenges.</p>
           <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/assessment')}
              className="px-8 py-4 bg-cyan-600 rounded-2xl font-bold text-white shadow-[0_0_20px_rgba(8,145,178,0.3)] hover:shadow-[0_0_30px_rgba(8,145,178,0.5)] transition-all"
           >
             Start Self-Assessment
           </motion.button>
         </div>
      </section>

      {/* FAQs */}
      <section id="faq" className="py-24">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-12">
            <SectionBadge text="Questions" />
            <h2 className="text-3xl md:text-5xl font-bold">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
             {faqs.map((q, idx) => <Accordion key={idx} title={q} idx={idx} />)}
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 border-t border-[#262c43] text-center text-gray-500">
         <p>© {new Date().getFullYear()} Bismahsoft Academy. All rights reserved.</p>
      </footer>
    </div>
  );
}

// --- Assessment Page (Reconstructed) --- //
function AssessmentPage() {
  const [step, setStep] = useState<'info' | 'questions' | 'result'>('info');
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [answers, setAnswers] = useState<(boolean | null)[]>(Array(10).fill(null));
  
  const handleAnswer = (index: number, answer: boolean) => {
    const newAnswers = [...answers];
    newAnswers[index] = answer;
    setAnswers(newAnswers);
  };

  const score = answers.filter(a => a === true).length * 10;
  const isPassed = score >= 80;
  const allAnswered = answers.every(a => a !== null);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0d1017] text-white font-sans">
      <MainNavbar />
      {step === 'result' && <div className="fixed inset-0 z-50 pointer-events-none"><Confetti recycle={false} numberOfPieces={400} /></div>}
      
      <div className="max-w-4xl mx-auto px-6 py-16 text-center">
         <h1 className="text-4xl font-black mb-8 italic text-cyan-400">Skill Evaluation Assessment</h1>
         
         {step === 'info' && (
           <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#121626] border border-[#262c43] rounded-[2rem] p-8 max-w-2xl mx-auto text-left">
             <h3 className="text-2xl font-bold text-white mb-6">Let's get to know you first</h3>
             <div className="space-y-6">
               <div><label className="block text-gray-400 mb-2">Your Name</label><input value={name} onChange={e => setName(e.target.value)} className="w-full bg-[#0d1017] border border-[#262c43] p-4 rounded-xl outline-none focus:border-cyan-500" placeholder="e.g. Shakib"/></div>
               <div><label className="block text-gray-400 mb-2">Design Field</label><input value={designation} onChange={e => setDesignation(e.target.value)} className="w-full bg-[#0d1017] border border-[#262c43] p-4 rounded-xl outline-none focus:border-cyan-500" placeholder="e.g. UX/UI Design"/></div>
               <button disabled={!name || !designation} onClick={() => setStep('questions')} className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold disabled:opacity-50 mt-4 transition-colors">Proceed to Questions</button>
             </div>
           </motion.div>
         )}

         {step === 'questions' && (
           <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#121626] border border-[#262c43] rounded-[2rem] p-8 max-w-3xl mx-auto text-left">
              <h3 className="text-2xl font-bold mb-6">Answer Honestly</h3>
              <div className="space-y-4">
                 {assessmentQuestions.map((q, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-[#0d1017] p-4 rounded-xl border border-[#262c43]">
                       <span className="text-sm font-medium pr-4 text-gray-300">{idx + 1}. {q}</span>
                       <div className="flex gap-2">
                         <button onClick={() => handleAnswer(idx, true)} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${answers[idx] === true ? 'bg-cyan-500 text-white' : 'bg-[#1a1f33] text-gray-400 hover:bg-[#262c43]'}`}>Yes</button>
                         <button onClick={() => handleAnswer(idx, false)} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${answers[idx] === false ? 'bg-red-500 text-white' : 'bg-[#1a1f33] text-gray-400 hover:bg-[#262c43]'}`}>No</button>
                       </div>
                    </div>
                 ))}
              </div>
              <button disabled={!allAnswered} onClick={() => setStep('result')} className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold disabled:opacity-50 mt-8 transition-colors">Submit Assessment</button>
           </motion.div>
         )}

         {step === 'result' && (
           <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#121626] border border-[#262c43] rounded-[2rem] p-12 max-w-2xl mx-auto relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full"></div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4 z-10 relative">{isPassed ? 'Fantastic Job!' : 'Keep Learning!'}</h2>
              <div className="text-6xl font-black mb-6 z-10 relative" style={{ color: isPassed ? '#06b6d4' : '#f43f5e' }}>{score}%</div>
              <p className="text-gray-400 mb-8 z-10 relative">{isPassed ? 'You are completely ready for this advanced curriculum.' : 'We recommend brushing up on fundamentals first, but you can still join!'}</p>
              <button onClick={() => navigate('/learn/1')} className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-bold text-white shadow-[0_0_20px_rgba(8,145,178,0.3)] transition-colors z-10 relative">Enroll Now for Free</button>
           </motion.div>
         )}
      </div>
    </div>
  );
}

// --- Player Page (Existing) --- //
function CoursePlayerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [summary, setSummary] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const currentEpisodeId = parseInt(id || "1", 10);
  const currentEpisode = episodes.find(e => e.id === currentEpisodeId) || episodes[0];

  useEffect(() => {
    if (scrollRef.current) {
       const activeEl = scrollRef.current.querySelector('.active-episode');
       if (activeEl) { activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
  }, [currentEpisodeId]);

  useEffect(() => { setSummary(null); setError(null); }, [currentEpisodeId]);

  const handleVideoEnd = () => { if (currentEpisodeId < episodes.length) { navigate(`/learn/${currentEpisodeId + 1}`); } };

  const generateSummary = async () => {
    if (!ai) { setError("AI is not configured. Missing API Key."); return; }
    setIsGeneratingSummary(true); setError(null);
    try {
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Please parse and provide a comprehensive summary and key takeaways for this UI/UX design video titled: "${currentEpisode.title}". The video is from UX Talks with Atiq. Format the output in Markdown. Use clear headings, bullet points, and highlight important UI/UX concepts.`
      });
      setSummary(result.text || "No summary generated.");
    } catch (err: any) {
      console.error(err); setError("Failed to generate summary. Please try again.");
    } finally { setIsGeneratingSummary(false); }
  };

  return (
    <div className="h-screen bg-[#0a0a0a] text-white flex flex-col font-sans overflow-hidden">
      <header className="h-16 border-b border-white/5 bg-[#0f0f0f] flex items-center justify-between px-4 shrink-0 z-20">
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white/10 rounded-lg lg:hidden text-gray-400"><Menu size={20} /></button>
          <Link to="/" className="flex items-center gap-2"><div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"><Layers size={16} /></div><span className="font-bold text-sm hidden sm:block">Fundamentals</span></Link>
        </div>
        <div className="flex items-center gap-4">
           <div className="text-xs text-gray-400 hidden md:block">Episode {currentEpisodeId} of {episodes.length}</div>
           <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-1 p-1">
             <button onClick={() => navigate(`/learn/${currentEpisodeId - 1}`)} disabled={currentEpisodeId === 1} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-30"><ChevronLeft size={16} /></button>
             <button onClick={() => navigate(`/learn/${currentEpisodeId + 1}`)} disabled={currentEpisodeId === episodes.length} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-30"><ChevronRight size={16} /></button>
           </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        <main className="flex-1 flex flex-col overflow-y-auto bg-black relative">
          <div className="w-full aspect-video bg-black relative shadow-2xl flex-shrink-0 border-b border-white/5">
             <YouTube videoId={currentEpisode.videoId} className="absolute inset-0 w-full h-full" opts={{width: '100%', height: '100%', playerVars: {autoplay: 1, modestbranding: 1, rel: 0, showinfo: 0, iv_load_policy: 3}}} onEnd={handleVideoEnd} />
          </div>

          <div className="max-w-5xl mx-auto w-full p-6 md:p-10 space-y-8 pb-32">
             <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{currentEpisode.id}. {currentEpisode.title}</h1>
                  <div className="flex items-center gap-4 text-sm text-gray-400"><span className="flex items-center gap-1.5"><Clock size={16}/> {currentEpisode.duration}</span><span className="flex items-center gap-1.5"><PlaySquare size={16}/> UX Talks with Atiq</span></div>
                </div>
                <button onClick={generateSummary} disabled={isGeneratingSummary || !!summary} className="shrink-0 bg-white/5 hover:bg-white/10 border border-white/10 px-5 py-3 rounded-xl font-medium text-sm flex items-center gap-2 transition-all disabled:opacity-50 group">
                  <BrainCircuit size={18} className="text-purple-400" />{isGeneratingSummary ? "Generating AI Summary..." : summary ? "Summary Generated" : "Generate AI Summary"}
                </button>
             </div>
             <div className="h-px bg-white/10 w-full"></div>
             {error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
             {isGeneratingSummary && <div className="p-10 rounded-2xl bg-white/5 flex flex-col items-center justify-center gap-6 animate-pulse"><div className="w-16 h-16 rounded-full border-b-2 border-r-2 border-purple-500 animate-spin"></div><div className="text-gray-400 text-sm">Analyzing Video Context...</div></div>}
             {summary && !isGeneratingSummary && (
               <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-8 rounded-2xl bg-[#111] border border-white/10 shadow-xl">
                 <div className="flex items-center gap-3 mb-6 bg-purple-500/10 w-fit px-4 py-2 rounded-lg border border-purple-500/20"><Sparkles size={16} className="text-purple-400" /><span className="font-bold text-sm text-purple-300">AI Generated Summary</span></div>
                 <div className="prose prose-invert prose-purple max-w-none"><ReactMarkdown>{summary}</ReactMarkdown></div>
               </motion.div>
             )}
          </div>
        </main>

        {!isSidebarOpen && <div className="lg:hidden absolute inset-0 bg-black/50 z-30" onClick={() => setIsSidebarOpen(true)}></div>}

        <aside className={`absolute lg:relative right-0 top-0 bottom-0 w-[320px] lg:w-[400px] bg-[#0f0f0f] border-l border-white/5 transform transition-transform duration-300 z-40 flex flex-col ${isSidebarOpen ? 'translate-x-full lg:translate-x-0' : 'translate-x-0'}`}>
          <div className="p-4 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#0f0f0f] z-10 shadow-sm relative"><div className="font-semibold text-white flex items-center gap-2"><AlignLeft size={18} className="text-gray-400" /> Course Content</div><button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-gray-400 hover:text-white"><X size={20} /></button><div className="text-xs font-bold text-gray-500">{episodes.length} Episodes</div></div>
          <div className="flex-1 overflow-y-auto w-full p-2 space-y-1 pb-20 custom-scrollbar" ref={scrollRef}>
             {episodes.map((ep) => {
               const isActive = ep.id === currentEpisodeId;
               return (
                 <button key={ep.id} onClick={() => navigate(`/learn/${ep.id}`)} className={`w-full text-left p-3 rounded-xl flex items-start gap-4 transition-all group ${isActive ? 'bg-purple-600/10 border border-purple-500/20 active-episode' : 'hover:bg-white/5 border border-transparent'}`}>
                   <div className="shrink-0 pt-1">{isActive ? <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center"><Play size={10} className="text-white ml-0.5" fill="currentColor"/></div> : <span className="text-sm font-bold text-gray-600 w-5 text-center inline-block">{ep.id}</span>}</div>
                   <div className="flex-1 overflow-hidden"><h4 className={`text-sm font-medium line-clamp-2 leading-snug mb-1 ${isActive ? 'text-purple-300' : 'text-gray-300 group-hover:text-white'}`}>{ep.title}</h4><div className="flex items-center gap-3 text-[11px] text-gray-500 font-medium"><Clock size={10}/> {ep.duration}</div></div>
                 </button>
               )
             })}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/assessment" element={<AssessmentPage />} />
        <Route path="/learn" element={<Navigate to="/learn/1" replace />} />
        <Route path="/learn/:id" element={<CoursePlayerPage />} />
      </Routes>
    </Router>
  );
}
