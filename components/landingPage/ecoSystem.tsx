import { ArrowUpRight, LayoutDashboard, Monitor, QrCode, Smartphone } from 'lucide-react';

export const EcosystemSection = () => {
  const platforms = [
    {
      title: "User App",
      desc: "Order food, shop groceries, and book banquet halls from our sleek mobile app.",
      icon: <Smartphone className="w-8 h-8 text-brand-600" />,
      links: [
        { label: "App Store", url: "#" },
        { label: "Play Store", url: "#" }
      ],
      tag: "Customer"
    },
    {
      title: "Admin Dashboard",
      desc: "A powerful web-based command center to manage orders, inventory, and analytics.",
      icon: <LayoutDashboard className="w-8 h-8 text-blue-600" />,
      links: [
        { label: "Login to Admin", url: "/admin" }
      ],
      tag: "Management"
    },
    {
      title: "Vendor App",
      desc: "Specialized app for our kitchen and store partners to manage their storefronts.",
      icon: <Monitor className="w-8 h-8 text-orange-600" />,
      links: [
        { label: "Partner Login", url: "/vendor" }
      ],
      tag: "Partners"
    },
    {
      title: "Smart QR System",
      desc: "Instant table booking and digital menu access via our seamless QR technology.",
      icon: <QrCode className="w-8 h-8 text-purple-600" />,
      links: [
        { label: "Learn More", url: "#" }
      ],
      tag: "In-Store"
    }
  ];

  return (
    <section className="py-20 bg-white dark:bg-gray-950">
      <div className="w-[90%] lg:w-[85%] mx-auto">
        <div className="text-center mb-16">
          <span className="px-4 py-1.5 bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-600 text-xs font-bold uppercase tracking-widest rounded-full">
            Our Ecosystem
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mt-4 tracking-tight">
            Sattvic Foods, <span className="text-brand-600">Everywhere.</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-2xl mx-auto text-lg">
            Experience the power of our unified platform across all your devices, designed for speed, purity, and ease of use.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {platforms.map((p, i) => (
            <div 
              key={i} 
              className="group p-8 bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 hover:border-brand-500/50 hover:bg-white dark:hover:bg-slate-900 transition-all duration-500 hover:shadow-xl hover:shadow-brand-500/5"
            >
              {/* Icon & Tag */}
              <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-500">
                  {p.icon}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {p.tag}
                </span>
              </div>

              {/* Text */}
              <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
                {p.title}
              </h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
                {p.desc}
              </p>

              {/* Links */}
              <div className="flex flex-wrap gap-3">
                {p.links.map((link, idx) => (
                  <a 
                    key={idx} 
                    href={link.url}
                    className="flex items-center text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 ml-1" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner (The "QR" Link) */}
        <div className="mt-16 p-8 md:p-12 bg-gradient-to-r from-brand-600 to-brand-800 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between overflow-hidden relative">
          <div className="relative z-10 text-center md:text-left">
            <h3 className="text-2xl md:text-3xl font-bold mb-2">Ready to grow your business?</h3>
            <p className="text-brand-100 opacity-90 max-w-md">Join hundreds of sattvic vendors and reach thousands of health-conscious customers today.</p>
          </div>
          <button className="relative z-10 mt-8 md:mt-0 px-10 py-4 bg-white text-brand-700 font-black rounded-full hover:bg-brand-50 transition-all transform hover:scale-105 active:scale-95 shadow-xl">
            Get Started Now
          </button>
          
          {/* Decorative background circle */}
          <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        </div>

      </div>
    </section>
  );
};