import { Instagram, Youtube, MessageSquare, Mail } from "lucide-react";

export function Footer() {
  const socials = [
    { Icon: Youtube, href: "https://www.youtube.com/@Thugaming-h5d/videos", label: "YouTube" },
    { Icon: Instagram, href: "https://www.instagram.com/thuggamer34?igsh=MW9saGFsanRqeWZjdA%3D%3D&utm_source=qr", label: "Instagram" },
    { Icon: MessageSquare, href: "https://discord.com/channels/@me/1485700223878697112", label: "Discord" },
  ];

  return (
    <footer id="contact" className="bg-background pt-32 pb-12 border-t border-border relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-24">
          
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <img
                src="/logo.png"
                alt="Thug Cinematic Logo"
                className="h-12 w-auto object-contain"
              />
              <span className="font-display text-3xl tracking-widest text-foreground">
                THUG<span className="text-primary">CINEMATIC</span>
              </span>
            </div>
            <p className="text-muted-foreground text-lg max-w-sm mb-8 font-light">
              Crafting cinematic worlds in motion. Elevating your narrative through premium editing and post-production.
            </p>
            <div className="flex gap-4">
              {socials.map(({ Icon, href, label }) => (
                <a 
                  key={label} 
                  href={href} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-12 h-12 border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all duration-300"
                  aria-label={label}
                >
                  <Icon size={20} strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-display text-2xl mb-6 text-foreground">EXPLORE</h4>
            <ul className="space-y-4">
              {['Services', 'Showcase', 'About Us', 'Careers', 'Contact'].map(link => (
                <li key={link}>
                  <a href={`#${link.toLowerCase()}`} className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium tracking-wider uppercase">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-2xl mb-6 text-foreground">INQUIRIES</h4>
            <ul className="space-y-6">
              <li>
                <span className="block text-xs font-bold tracking-widest text-primary mb-1 uppercase">Email</span>
                <a href="mailto:contact@thugcinematic.com" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                  <Mail size={16} />
                  contact@thugcinematic.com
                </a>
              </li>
              <li>
                <span className="block text-xs font-bold tracking-widest text-primary mb-1 uppercase">Studio</span>
                <span className="text-muted-foreground block">
                  123 Cinematic Blvd.<br />
                  Los Angeles, CA 90028
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-border/50 text-sm text-muted-foreground font-light">
          <p>© {new Date().getFullYear()} THUG CINEMATIC. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
