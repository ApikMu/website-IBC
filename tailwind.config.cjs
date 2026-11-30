module.exports = {
  content: [
    './index.html',
    './404.html',
    './app.js',
    './pengurus/**/*.html',
    './pendaftaran/**/*.html',
    './turnamen_eksternal/**/*.html',
    './pengukuhan/**/*.html',
    './musyawarah_Anggota/**/*.html',
    './bukber/**/*.html',
    './gathering/**/*.html',
    './latihan_rutin/**/*.html',
    './persahabatan/**/*.html',
    './sparing_rangking/**/*.html',
    './turnamen_internal/**/*.html',
    './demo_unc/**/*.html',
    './anniversarry/**/*.html',
    './endgrading/**/*.html',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 20px 50px rgba(37, 99, 235, 0.18)',
      },
    },
  },
  plugins: [],
};
