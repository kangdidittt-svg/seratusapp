import Link from 'next/link';

const navigation = {
  main: [
    { name: 'Portfolio', href: '/portfolio' },
    { name: 'Digital Products', href: '/products' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ],
  social: [
    {
      name: 'Instagram',
      href: '#',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
          <path
            fillRule="evenodd"
            d="M12.017 0C8.396 0 7.929.013 6.71.072 5.493.131 4.68.333 3.982.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.139C.333 4.836.131 5.649.072 6.866.013 8.085 0 8.552 0 12.017s.013 3.932.072 5.151c.059 1.217.261 2.03.558 2.728.306.789.717 1.459 1.384 2.126s1.337 1.078 2.126 1.384c.698.297 1.511.499 2.728.558C7.929 23.987 8.396 24 12.017 24s3.932-.013 5.151-.072c1.217-.059 2.03-.261 2.728-.558.789-.306 1.459-.717 2.126-1.384s1.078-1.337 1.384-2.126c.297-.698.499-1.511.558-2.728.059-1.219.072-1.686.072-5.151s-.013-3.932-.072-5.151c-.059-1.217-.261-2.03-.558-2.728-.306-.789-.717-1.459-1.384-2.126S15.314.935 14.525.63C13.827.333 13.014.131 11.797.072 10.578.013 10.111 0 6.546 0h5.471zm-.024 5.838a6.179 6.179 0 1 0 0 12.358 6.179 6.179 0 0 0 0-12.358zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      name: 'Behance',
      href: '#',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
          <path d="M6.938 4.503c.702 0 1.34.06 1.92.188.577.13 1.07.33 1.485.61.41.28.733.65.96 1.12.225.47.34 1.05.34 1.73 0 .74-.17 1.36-.507 1.86-.338.5-.837.9-1.502 1.22.906.26 1.576.72 2.022 1.37.448.66.665 1.45.665 2.36 0 .75-.13 1.39-.41 1.93-.28.55-.67 1-1.16 1.35-.48.348-1.05.6-1.67.76-.62.16-1.25.24-1.89.24H0V4.51h6.938v-.007zM3.495 8.42h2.876c.62 0 1.11-.13 1.46-.4.35-.27.53-.68.53-1.22 0-.55-.18-.96-.53-1.22-.35-.26-.84-.4-1.46-.4H3.495v3.24zm0 7.17h3.62c.75 0 1.33-.16 1.72-.48.4-.32.59-.82.59-1.48 0-.67-.2-1.15-.59-1.48-.39-.32-.97-.48-1.72-.48H3.495v3.94zm15.488-3.34c-.376-.72-.884-1.26-1.54-1.64-.65-.38-1.39-.58-2.23-.58-.85 0-1.58.2-2.23.58-.65.38-1.16.92-1.54 1.64-.37.72-.56 1.55-.56 2.47 0 .92.19 1.75.56 2.47.38.72.89 1.26 1.54 1.64.65.38 1.38.58 2.23.58.85 0 1.58-.2 2.23-.58.656-.38 1.164-.92 1.54-1.64.376-.72.564-1.55.564-2.47 0-.92-.188-1.75-.564-2.47zm-2.958 4.31c-.4 0-.74-.13-1.03-.4-.29-.27-.44-.65-.44-1.14h2.94c0 .49-.15.87-.44 1.14-.29.27-.63.4-1.03.4zm-6.95-12.23h5.432v1.378h-5.432z"/>
        </svg>
      ),
    },
    {
      name: 'ArtStation',
      href: '#',
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
          <path d="M0 17.723l2.027 3.505h.001a2.424 2.424 0 0 0 2.164 1.333h13.457l-2.792-4.838H0zm24 .025c0-.484-.143-.935-.388-1.314L15.728 2.728a2.424 2.424 0 0 0-2.142-1.289H9.419L21.598 22.54l1.92-3.325c.378-.65.482-1.392.482-1.467zm-11.129-3.462L7.428 4.858l-5.444 9.428h10.887z"/>
        </svg>
      ),
    },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-gray-900 border-t border-gray-800">
      <div className="mx-auto max-w-7xl overflow-hidden px-6 py-20 sm:py-24 lg:px-8">
        <div className="mb-8 flex justify-center">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            SERATUS STUDIO
          </Link>
        </div>
        
        <nav className="-mb-6 columns-2 sm:flex sm:justify-center sm:space-x-12" aria-label="Footer">
          {navigation.main.map((item) => (
            <div key={item.name} className="pb-6">
              <Link
                href={item.href}
                className="text-sm leading-6 text-gray-400 hover:text-purple-400 transition-colors"
              >
                {item.name}
              </Link>
            </div>
          ))}
        </nav>
        
        <div className="mt-10 flex justify-center space-x-10">
          {navigation.social.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="text-gray-400 hover:text-purple-400 transition-colors"
            >
              <span className="sr-only">{item.name}</span>
              <item.icon className="h-6 w-6" aria-hidden="true" />
            </a>
          ))}
        </div>
        
        <div className="mt-10 border-t border-gray-800 pt-8">
          <p className="text-center text-xs leading-5 text-gray-400">
            &copy; {new Date().getFullYear()} Seratus Studio. All rights reserved.
          </p>
          <p className="text-center text-xs leading-5 text-gray-500 mt-2">
            Crafted with passion for digital art and creativity.
          </p>
        </div>
      </div>
    </footer>
  );
}