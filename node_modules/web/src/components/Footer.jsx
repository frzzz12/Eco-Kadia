const Footer = () => {
  return (
    <footer className="bg-inverse-surface text-inverse-on-surface pt-2xl pb-lg mt-auto">
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-4 gap-xl">
        <div className="col-span-1 md:col-span-2 space-y-md">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-inverse-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>recycling</span>
            <span className="text-headline-sm font-headline-md font-bold text-inverse-primary">EcoKadia</span>
          </div>
          <p className="text-body-md font-body-md text-surface-variant max-w-sm">
            Inisiatif cerdas Kecamatan Kadia untuk pengelolaan sampah yang berkelanjutan. Mari bersama ciptakan lingkungan yang lebih baik untuk generasi mendatang.
          </p>
        </div>
        <div className="space-y-md">
          <h4 className="text-label-md font-label-md font-bold text-white uppercase tracking-wider">Kontak Kami</h4>
          <ul className="space-y-sm text-body-md font-body-md text-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-[20px] mt-1 text-inverse-primary">location_on</span>
              <span>Kantor Kecamatan Kadia<br/>Jl. Budi Utomo No. 1, Kendari</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-inverse-primary">mail</span>
              <span>halo@ecokadia.id</span>
            </li>
          </ul>
        </div>
        <div className="space-y-md">
          <h4 className="text-label-md font-label-md font-bold text-white uppercase tracking-wider">Sosial Media</h4>
          <div className="flex gap-md">
            <a className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-inverse-primary hover:text-on-primary-fixed transition-colors" href="#">
              <span className="material-symbols-outlined">share</span>
            </a>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop mt-xl pt-lg border-t border-white/10 text-center text-label-sm font-label-sm text-surface-variant/70">
        © 2023 EcoKadia. All rights reserved. Kecamatan Kadia, Kota Kendari.
      </div>
    </footer>
  );
};

export default Footer;
