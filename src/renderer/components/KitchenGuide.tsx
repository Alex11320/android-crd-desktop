import { BookOpen, Shield, Zap, Terminal } from 'lucide-react';

export default function KitchenGuide() {
  const sections = [
    {
      title: "Getting Started",
      icon: <Zap className="w-5 h-5 text-amber-400" />,
      content: "Learn the basics of ACRD and how to bind your first device."
    },
    {
      title: "ROM Kitchen Basics",
      icon: <Terminal className="w-5 h-5 text-emerald-400" />,
      content: "How to unpack, modify, and repack Android firmware images."
    },
    {
      title: "Security & Safety",
      icon: <Shield className="w-5 h-5 text-blue-400" />,
      content: "Understanding TermiGuard policies and AVB signing."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center mb-12">
        <BookOpen className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-white mb-2">ACRD Documentation</h1>
        <p className="text-zinc-400">Master the art of Android modding with our comprehensive guide.</p>
      </div>

      <div className="grid gap-6">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6 flex gap-6 items-start">
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              {section.icon}
            </div>
            <div>
              <h3 className="text-lg font-medium text-white mb-2">{section.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{section.content}</p>
              <button className="mt-4 text-xs font-mono font-bold text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-widest">
                Read More →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
