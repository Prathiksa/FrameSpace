import { Camera, Instagram, Twitter, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#0e0f0d] text-[#8d8e84]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="brand text-[#eeeae2]">
              <span className="brand-mark">
                <Camera size={15} />
              </span>
              <span>
                framespace<span className="brand-dot">.</span>
              </span>
            </Link>
            <p className="text-sm text-[#8d8e84] max-w-sm leading-relaxed">
              A quiet, editorial home for photographers to share stories, curate collections, and participate in creative challenges.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center hover:border-[#c7cbb0] hover:text-[#eeeae2] transition"
              >
                <Instagram size={14} />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center hover:border-[#c7cbb0] hover:text-[#eeeae2] transition"
              >
                <Twitter size={14} />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Website"
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center hover:border-[#c7cbb0] hover:text-[#eeeae2] transition"
              >
                <Globe size={14} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[2px] text-[#c7cbb0] uppercase mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/explore" className="hover:text-[#eeeae2] transition">Discover Feed</Link></li>
              <li><Link to="/challenges" className="hover:text-[#eeeae2] transition">Challenges</Link></li>
              <li><Link to="/explore?sort=popular" className="hover:text-[#eeeae2] transition">Popular Frames</Link></li>
              <li><Link to="/collections" className="hover:text-[#eeeae2] transition">Collections</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[2px] text-[#c7cbb0] uppercase mb-4">
              Community
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register" className="hover:text-[#eeeae2] transition">Join FrameSpace</Link></li>
              <li><Link to="/login" className="hover:text-[#eeeae2] transition">Sign In</Link></li>
              <li><Link to="/upload" className="hover:text-[#eeeae2] transition">Upload a Photograph</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6f7068]">
          <span>© 2026 FrameSpace. All rights reserved.</span>
          <span>A Space for Every Perspective.</span>
        </div>
      </div>
    </footer>
  );
}
