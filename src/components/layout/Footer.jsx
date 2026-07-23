import React from 'react';
import { Link } from 'react-router-dom';
import { HiGlobeAlt } from 'react-icons/hi';
import { FaTwitter, FaInstagram, FaYoutube, FaGithub } from 'react-icons/fa';
import Logo from '../brand/Logo';

const footerLinks = {
  Company: [
    { label: 'About', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Press', href: '#' },
    { label: 'Blog', href: '#' },
  ],
  Support: [
    { label: 'Help Center', href: '#' },
    { label: 'Contact Us', href: '#' },
    { label: 'FAQ', href: '#' },
    { label: 'Community', href: '#' },
  ],
  Legal: [
    { label: 'Terms of Service', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Cookie Policy', href: '#' },
    { label: 'DMCA', href: '#' },
  ],
};

const socialLinks = [
  { icon: FaTwitter, href: '#', label: 'Twitter' },
  { icon: FaInstagram, href: '#', label: 'Instagram' },
  { icon: FaYoutube, href: '#', label: 'YouTube' },
  { icon: FaGithub, href: '#', label: 'GitHub' },
];

export default function Footer() {
  return (
    <footer className="dark:bg-dark-surface/50 bg-light-card border-t dark:border-white/5 border-black/5 mt-20">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-12 md:py-16">
        {/* Top section */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-12 mb-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-2">
            <Logo size="md" />
            <p className="mt-4 text-sm dark:text-white/40 text-dark-bg/40 max-w-sm leading-relaxed">
              Beyond the Pull of Ordinary. Experience cinema like never before with
              ANTIGRAVITY — your premium streaming destination.
            </p>
            {/* TMDB Attribution (required by TMDB API terms of use) */}
            <div className="mt-6 flex items-start gap-3">
              <a
                href="https://www.themoviedb.org/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="The Movie Database"
                className="flex-shrink-0"
              >
                <span
                  className="inline-flex items-center px-2 py-1 rounded font-display font-bold text-xs tracking-wide text-white"
                  style={{ background: 'linear-gradient(90deg,#0d253f,#01b4e4)' }}
                >
                  TMDB
                </span>
              </a>
              <p className="text-xs dark:text-white/40 text-dark-bg/40 leading-relaxed max-w-sm">
                This product uses the TMDB API but is not endorsed or certified by TMDB.
                Movie data and images provided by{' '}
                <a
                  href="https://www.themoviedb.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gravity-gold underline"
                >
                  The Movie Database
                </a>
                .
              </p>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3 mt-6">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-9 h-9 rounded-full dark:bg-white/5 bg-black/5 flex items-center justify-center
                    dark:text-white/40 text-dark-bg/40 hover:text-gravity-gold dark:hover:bg-white/10 hover:bg-black/10
                    transition-all duration-200"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-display font-semibold text-sm dark:text-white text-dark-bg mb-4 uppercase tracking-wider">
                {category}
              </h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm dark:text-white/40 text-dark-bg/40 hover:text-gravity-gold transition-colors duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom section */}
        <div className="pt-8 border-t dark:border-white/5 border-black/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs dark:text-white/30 text-dark-bg/30 text-center md:text-left">
            © {new Date().getFullYear()} ANTIGRAVITY. Beyond the Pull of Ordinary. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <HiGlobeAlt className="w-4 h-4 dark:text-white/30 text-dark-bg/30" />
            <select className="bg-transparent text-xs dark:text-white/30 text-dark-bg/30 focus:outline-none cursor-pointer">
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="ja">日本語</option>
            </select>
          </div>
        </div>
      </div>
    </footer>
  );
}
