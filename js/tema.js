/**
 * Daftar tema. Satu tema = warna tiap latar, huruf, hiasan, bingkai, dan susunan bawaan tiap bagian.
 * Menambah tema baru cukup menambah satu objek di sini dan satu blok gaya di undangan.css.
 * Urutan warna latar: [latar, teks, judul, aksen, kartu, garis, tombol, teksTombol]
 */
(function (G) {
  'use strict';
  const P = 'rgba(255,255,255,';
  G.TEMA = {
    pematang: {
      nama: 'Pematang', ket: 'Cat air, ranting, bingkai miring', huruf: { judul: 'Italianno', isi: 'Alegreya Sans', nama: 'Italianno' }, tepi: 'sobek', buka: 'naik',
      palet: [
        { nama: 'Lumut', contoh: ['#F7EFE4', '#454F2C', '#8A5238'], terang: ['#F7EFE4', '#3B342B', '#6B3F2A', '#55672F', P + '.6)', '#CDB79C', '#55672F', '#FFFFFF'], gelap: ['#454F2C', '#F3EEDD', '#FDF6E1', '#EBCB98', P + '.09)', 'rgba(235,203,152,.5)', '#F5E6CA', '#39421F'], aksen: ['#8A5238', '#FDF1E7', '#FFFFFF', '#F8D5AE', P + '.12)', 'rgba(248,213,174,.5)', '#FDF1E7', '#6B3A24'], cerah: ['#E8D8BF', '#3B342B', '#6B3F2A', '#4C5C2A', P + '.5)', '#BFA57F', '#6B3F2A', '#FFFFFF'] },
        { nama: 'Mawar', contoh: ['#FBF0EE', '#6B2F42', '#B2566C'], hue: 'hue-rotate(-18deg) saturate(1.25)', terang: ['#FBF0EE', '#42292F', '#8C3048', '#8C3048', P + '.65)', '#E2BDC1', '#8C3048', '#FFFFFF'], gelap: ['#6B2F42', '#FBEBEC', '#FFFFFF', '#F6C6BE', P + '.1)', 'rgba(246,198,190,.5)', '#FBEBEC', '#6B2F42'], aksen: ['#9E4259', '#FFF4F4', '#FFFFFF', '#FFDDD2', P + '.14)', 'rgba(255,221,210,.5)', '#FFF4F4', '#83304A'], cerah: ['#F3D7D3', '#42292F', '#8C3048', '#8C3048', P + '.55)', '#D9A5A9', '#8C3048', '#FFFFFF'] },
        { nama: 'Telaga', contoh: ['#EFF3F1', '#23454F', '#4F7F87'], hue: 'hue-rotate(150deg) saturate(.8)', terang: ['#EFF3F1', '#263538', '#1F5160', '#1F5160', P + '.65)', '#B5CBCB', '#1F5160', '#FFFFFF'], gelap: ['#23454F', '#E8F1F0', '#FFFFFF', '#F2D3A0', P + '.09)', 'rgba(200,225,225,.4)', '#E8F1F0', '#1D3B44'], aksen: ['#366570', '#F1F8F7', '#FFFFFF', '#FBE0B4', P + '.13)', 'rgba(220,240,240,.45)', '#F1F8F7', '#23505A'], cerah: ['#D5E3E0', '#263538', '#1F5160', '#1F5160', P + '.55)', '#9FBDBC', '#1F5160', '#FFFFFF'] }
      ],
      latar: { sampul: 'terang', pembuka: 'foto', ayat: 'terang', mempelai: 'terang', mundur: 'gelap', acara: 'terang', galeri: 'gelap', cerita: 'cerah', video: 'aksen', siaran: 'terang', busana: 'cerah', keluarga: 'terang', suara: 'gelap', amplop: 'terang', rsvp: 'aksen', penutup: 'foto', bebas: 'terang' },
      tata: { sampul: 'belah', mempelai: 'berdua', acara: 'miring', galeri: 'geser', cerita: 'garis', video: 'bingkai' },
      bentuk: { sampul: 'kotak', mempelai: 'karangan', acara: 'miring', cerita: 'kotak', suara: 'bulat', keluarga: 'miring', bebas: 'miring' },
      hias: { atas: 'p-atas', bawah: 'p-bawah', batas: 'p-batas' }, padaTanpa: 'atas bawah>', pada: { ayat: 'atas bawah>', mempelai: 'atas', acara: 'atas> bawah', amplop: 'atas> bawah', siaran: 'atas', busana: 'bawah>', keluarga: 'bawah', bebas: 'atas' }
    },
    melati: {
      nama: 'Ronce Melati', ket: 'Malam hijau, melati, lengkung emas', huruf: { judul: 'Italiana', isi: 'Figtree', nama: 'Italiana' }, tepi: 'lengkung', buka: 'tirai',
      palet: [
        { nama: 'Malam hijau', contoh: ['#12291F', '#F4F1E2', '#E3C877'], terang: ['#F4F1E2', '#2A3B31', '#1B3A2B', '#7A5C17', P + '.7)', '#CFC79B', '#1F4A38', '#FFFFFF'], gelap: ['#12291F', '#E6EAD9', '#FDFCEF', '#E9CF82', P + '.06)', 'rgba(233,207,130,.5)', '#E9CF82', '#152D22'], aksen: ['#1F5240', '#EDF3E2', '#FFFFFF', '#F1DA96', P + '.09)', 'rgba(241,218,150,.5)', '#F6EFD2', '#173F31'], cerah: ['#DDE4C6', '#26372D', '#1B3A2B', '#5F4A10', P + '.6)', '#AEBB86', '#1F4A38', '#FFFFFF'] },
        { nama: 'Malam biru', contoh: ['#121F3D', '#F2F1EA', '#E5CB8C'], terang: ['#F2F1EA', '#272F42', '#1A2C55', '#74591C', P + '.7)', '#C6C7B9', '#213868', '#FFFFFF'], gelap: ['#121F3D', '#E4E8F2', '#FFFFFF', '#EACF90', P + '.07)', 'rgba(234,207,144,.5)', '#EACF90', '#14213F'], aksen: ['#2A4478', '#EEF2FA', '#FFFFFF', '#F4DDA4', P + '.1)', 'rgba(244,221,164,.5)', '#F6EFD8', '#1D3360'], cerah: ['#D5DCE8', '#272F42', '#1A2C55', '#5C4614', P + '.6)', '#A3B0C6', '#213868', '#FFFFFF'] },
        { nama: 'Manggis', contoh: ['#34122B', '#F7EFEC', '#E9BE8A'], terang: ['#F7EFEC', '#3D2836', '#5B1E4A', '#7B4A1C', P + '.7)', '#DBC2BC', '#6A2556', '#FFFFFF'], gelap: ['#34122B', '#F3E4EA', '#FFFFFF', '#F0C896', P + '.07)', 'rgba(240,200,150,.5)', '#F0C896', '#3A1530'], aksen: ['#6A2556', '#FAEBF3', '#FFFFFF', '#F8D6A8', P + '.1)', 'rgba(248,214,168,.5)', '#FBEFE0', '#551B45'], cerah: ['#EBD5DA', '#3D2836', '#5B1E4A', '#6B3D13', P + '.6)', '#CBA3AE', '#6A2556', '#FFFFFF'] }
      ],
      latar: { sampul: 'gelap', pembuka: 'gelap', ayat: 'aksen', mempelai: 'terang', mundur: 'foto', acara: 'gelap', galeri: 'terang', cerita: 'gelap', video: 'aksen', siaran: 'gelap', busana: 'terang', keluarga: 'cerah', suara: 'gelap', amplop: 'terang', rsvp: 'aksen', penutup: 'gelap', bebas: 'terang' },
      tata: { sampul: 'bingkai', pembuka: 'bingkai', mempelai: 'sandingan', acara: 'kartu', galeri: 'mozaik', cerita: 'kartu', video: 'bingkai' },
      bentuk: { sampul: 'lengkung', pembuka: 'lengkung', mempelai: 'lengkung', acara: 'kotak', cerita: 'lengkung', suara: 'bulat', keluarga: 'oval', bebas: 'lengkung' },
      hias: { tirai: 'm-tirai', bawah: 'm-sudut', batas: 'm-batas' }, pada: { sampul: 'tirai bawah', pembuka: 'tirai', ayat: 'bawah', mempelai: 'bawah>', acara: 'tirai', amplop: 'bawah>', penutup: 'tirai bawah', siaran: 'bawah', suara: 'tirai', bebas: 'bawah' }
    },
    setaman: {
      nama: 'Kembang Setaman', ket: 'Kertas warna-warni, umbul-umbul, ceria', huruf: { judul: 'Shrikhand', isi: 'Outfit', nama: 'Shrikhand' }, tepi: 'gerigi', buka: 'mekar',
      palet: [
        { nama: 'Pasar bunga', contoh: ['#E0286A', '#FFB52E', '#0B7A7A'], terang: ['#FFF4E0', '#4A1030', '#D01F5E', '#0A6B6B', '#FFFFFF', '#FFCE7A', '#0B7A7A', '#FFFFFF'], gelap: ['#0A6C6C', '#FFFFFF', '#FFDD85', '#FFE08E', P + '.14)', 'rgba(255,255,255,.4)', '#FFDD85', '#0A4F4F'], aksen: ['#C91F58', '#FFFFFF', '#FFE59A', '#FFECB8', P + '.16)', 'rgba(255,255,255,.45)', '#FFFFFF', '#B3134F'], cerah: ['#FFB52E', '#4A1030', '#A50F47', '#930A3E', P + '.55)', '#E08A00', '#B3134F', '#FFFFFF'] },
        { nama: 'Kebun ungu', contoh: ['#5B3AA6', '#FFC94D', '#E85D8F'], hue: 'hue-rotate(-52deg)', terang: ['#F8F2FF', '#2F1C55', '#5B3AA6', '#8A2360', '#FFFFFF', '#D6C2F5', '#5B3AA6', '#FFFFFF'], gelap: ['#432A82', '#FFFFFF', '#FFE08A', '#FFE08A', P + '.14)', 'rgba(255,255,255,.4)', '#FFE08A', '#372070'], aksen: ['#B83372', '#FFFFFF', '#FFE9A8', '#FFE9A8', P + '.16)', 'rgba(255,255,255,.45)', '#FFFFFF', '#93225A'], cerah: ['#FFC94D', '#2F1C55', '#5B3AA6', '#5B3AA6', P + '.55)', '#DB9D10', '#5B3AA6', '#FFFFFF'] },
        { nama: 'Buah segar', contoh: ['#E4512B', '#BFD64A', '#1B7F55'], hue: 'hue-rotate(28deg)', terang: ['#FFF8E7', '#3A2415', '#CB3C18', '#17694A', '#FFFFFF', '#F4CFA0', '#17694A', '#FFFFFF'], gelap: ['#17694A', '#FFFFFF', '#FFE28A', '#FFE28A', P + '.14)', 'rgba(255,255,255,.4)', '#FFE28A', '#12533A'], aksen: ['#BF3512', '#FFFFFF', '#FFEDA6', '#FFEDA6', P + '.16)', 'rgba(255,255,255,.45)', '#FFFFFF', '#A62D0F'], cerah: ['#CFE05F', '#2B3312', '#17694A', '#7A2A0C', P + '.55)', '#9DB12C', '#17694A', '#FFFFFF'] }
      ],
      latar: { sampul: 'aksen', pembuka: 'terang', ayat: 'cerah', mempelai: 'terang', mundur: 'aksen', acara: 'cerah', galeri: 'gelap', cerita: 'terang', video: 'aksen', siaran: 'gelap', busana: 'terang', keluarga: 'cerah', suara: 'aksen', amplop: 'terang', rsvp: 'gelap', penutup: 'aksen', bebas: 'terang' },
      tata: { sampul: 'bingkai', pembuka: 'bingkai', mempelai: 'tumpuk', acara: 'besar', galeri: 'polaroid', cerita: 'selang', video: 'bingkai' },
      bentuk: { sampul: 'kembang', pembuka: 'polaroid', mempelai: 'kembang', acara: 'kotak', cerita: 'polaroid', suara: 'kembang', keluarga: 'polaroid', bebas: 'polaroid' },
      hias: { umbul: 'k-umbul', atas: 'k-atas', bawah: 'k-bawah', batas: 'k-batas' }, pada: { sampul: 'atas bawah', pembuka: 'umbul', ayat: 'bawah>', mundur: 'umbul', galeri: 'umbul', amplop: 'atas> bawah', rsvp: 'umbul', penutup: 'atas> bawah', suara: 'umbul', bebas: 'bawah', siaran: 'atas' }
    },
    layar: {
      nama: 'Layar Lebar', ket: 'Sinematik gelap, foto penuh, tiket bioskop', huruf: { judul: 'Forum', isi: 'Hanken Grotesk', nama: 'Forum' }, tepi: 'lurus', buka: 'layar', nada: 'pudar',
      palet: [
        { nama: 'Beludru', contoh: ['#171412', '#6E1A21', '#EFE7D8'], terang: ['#EFE7D8', '#33291F', '#2A1D16', '#7A1E25', P + '.6)', '#CDBD9F', '#7A1E25', '#FFFFFF'], gelap: ['#171412', '#E6DED0', '#F8F2E6', '#D8C39A', P + '.06)', 'rgba(216,195,154,.4)', '#F1E7D2', '#241B15'], aksen: ['#6E1A21', '#FBEDE6', '#FFF6EA', '#F2D6A4', P + '.1)', 'rgba(242,214,164,.45)', '#F8E8CF', '#5C141A'], cerah: ['#2B2521', '#E6DED0', '#F8F2E6', '#D8C39A', P + '.07)', 'rgba(216,195,154,.4)', '#F1E7D2', '#241B15'] },
        { nama: 'Hujan malam', contoh: ['#0E181B', '#1D4347', '#E6ECEA'], terang: ['#E6ECEA', '#22302F', '#14302F', '#1D5654', P + '.65)', '#B3C6C3', '#1D4347', '#FFFFFF'], gelap: ['#0E181B', '#DDE6E6', '#F6FAF9', '#F0BE9A', P + '.06)', 'rgba(240,190,154,.4)', '#F3E2D3', '#14262A'], aksen: ['#1D4347', '#EAF4F3', '#FFFFFF', '#F6CDAE', P + '.1)', 'rgba(246,205,174,.45)', '#F6E6D8', '#173639'], cerah: ['#1A2B30', '#DDE6E6', '#F6FAF9', '#F0BE9A', P + '.07)', 'rgba(240,190,154,.4)', '#F3E2D3', '#14262A'] },
        { nama: 'Sepia', contoh: ['#241A13', '#6A4426', '#F1E5D0'], terang: ['#F1E5D0', '#3A2A1C', '#4A2F1A', '#6A4020', P + '.55)', '#D2B98F', '#5A3A20', '#FFFFFF'], gelap: ['#241A13', '#EADDC7', '#FBF1DD', '#E0BE88', P + '.07)', 'rgba(224,190,136,.4)', '#F2E2C4', '#33230F'], aksen: ['#6A4426', '#FCEFDC', '#FFF8EA', '#F5D5A4', P + '.1)', 'rgba(245,213,164,.45)', '#FBEBD0', '#55351B'], cerah: ['#3A2A1E', '#EADDC7', '#FBF1DD', '#E0BE88', P + '.08)', 'rgba(224,190,136,.4)', '#F2E2C4', '#33230F'] }
      ],
      latar: { sampul: 'gelap', pembuka: 'slide', ayat: 'gelap', mempelai: 'gelap', mundur: 'aksen', acara: 'gelap', galeri: 'cerah', cerita: 'gelap', video: 'gelap', siaran: 'cerah', busana: 'terang', keluarga: 'terang', suara: 'aksen', amplop: 'terang', rsvp: 'gelap', penutup: 'foto', bebas: 'gelap' },
      tata: { sampul: 'penuh', pembuka: 'penuh', mempelai: 'penuh', acara: 'tiket', galeri: 'film', cerita: 'kartu', video: 'penuh' },
      bentuk: { sampul: 'kotak', pembuka: 'kotak', mempelai: 'kotak', acara: 'kotak', cerita: 'kotak', suara: 'bulat', keluarga: 'kotak', bebas: 'kotak' },
      hias: { tirai: 'l-tirai', batas: 'l-batas' }, padaTanpa: 'tirai', pada: { mundur: 'tirai', suara: 'tirai' }, foto: { danau: 'jalan', sawah: 'jendela', kebun: 'studio', pria: 'pria2', wanita: 'wanita2' }, fotoLatar: { penutup: 'c:jendela', mundur: 'c:jalan' }, slide: ['c:jalan', 'c:senja', 'c:lampion']
    },
    majalah: {
      nama: 'Halaman Muka', ket: 'Gaya majalah, hitam putih, judul raksasa', huruf: { judul: 'Bodoni Moda', isi: 'Barlow', nama: 'Bodoni Moda' }, tepi: 'lurus', buka: 'balik', nada: 'bw',
      palet: [
        { nama: 'Merah cetak', contoh: ['#FFFFFF', '#111111', '#D3221B'], terang: ['#FFFFFF', '#222222', '#111111', '#C81D17', '#F4F4F2', '#111111', '#111111', '#FFFFFF'], gelap: ['#111111', '#EDEDED', '#FFFFFF', '#FF8A80', P + '.08)', P + '.5)', '#FFFFFF', '#111111'], aksen: ['#CF201A', '#FFFFFF', '#FFFFFF', '#FFFFFF', P + '.12)', P + '.6)', '#FFFFFF', '#A81812'], cerah: ['#ECEBE7', '#222222', '#111111', '#B81A14', '#FFFFFF', '#111111', '#111111', '#FFFFFF'] },
        { nama: 'Kobalt', contoh: ['#FFFFFF', '#101426', '#1F3FC9'], terang: ['#FFFFFF', '#20242F', '#101426', '#1F3FC9', '#F2F4FA', '#101426', '#101426', '#FFFFFF'], gelap: ['#101426', '#E9ECF5', '#FFFFFF', '#A9BBFF', P + '.08)', P + '.5)', '#FFFFFF', '#101426'], aksen: ['#1F3FC9', '#FFFFFF', '#FFFFFF', '#FFFFFF', P + '.12)', P + '.6)', '#FFFFFF', '#18329F'], cerah: ['#E6E9F3', '#20242F', '#101426', '#1B37AE', '#FFFFFF', '#101426', '#101426', '#FFFFFF'] },
        { nama: 'Zaitun', contoh: ['#FFFFFF', '#1D2012', '#66702A'], terang: ['#FFFFFF', '#2A2D20', '#1D2012', '#59621F', '#F5F6EE', '#1D2012', '#1D2012', '#FFFFFF'], gelap: ['#1D2012', '#EEF0E2', '#FFFFFF', '#D3DD93', P + '.08)', P + '.5)', '#FFFFFF', '#1D2012'], aksen: ['#59621F', '#FFFFFF', '#FFFFFF', '#FFFFFF', P + '.12)', P + '.6)', '#FFFFFF', '#454C17'], cerah: ['#E9EBDD', '#2A2D20', '#1D2012', '#4F581A', '#FFFFFF', '#1D2012', '#1D2012', '#FFFFFF'] }
      ],
      latar: { sampul: 'gelap', pembuka: 'terang', ayat: 'aksen', mempelai: 'terang', mundur: 'gelap', acara: 'terang', galeri: 'cerah', cerita: 'terang', video: 'gelap', siaran: 'terang', busana: 'cerah', keluarga: 'terang', suara: 'aksen', amplop: 'cerah', rsvp: 'terang', penutup: 'gelap', bebas: 'terang' },
      tata: { sampul: 'majalah', pembuka: 'layar', mempelai: 'tumpuk', acara: 'besar', galeri: 'mozaik', cerita: 'halaman', video: 'penuh' },
      bentuk: { sampul: 'kotak', pembuka: 'kotak', mempelai: 'potret', acara: 'kotak', cerita: 'kotak', suara: 'kotak', keluarga: 'kotak', bebas: 'kotak' },
      hias: {}, pada: {}, foto: { danau: 'studio', sawah: 'jendela', pria: 'pria2', wanita: 'wanita2', lampion: 'jalan' }, fotoLatar: { penutup: 'c:jendela' }
    },
    studio: {
      nama: 'Studio Pagi', ket: 'Kelabu lembut, kain, pampas, kartu membulat', huruf: { judul: 'Gilda Display', isi: 'Jost', nama: 'Gilda Display' }, tepi: 'bulat', buka: 'pudar',
      palet: [
        { nama: 'Kelabu hangat', contoh: ['#EEECE8', '#8B857D', '#4A4641'], terang: ['#EEECE8', '#45413C', '#34302C', '#6F5A46', '#FFFFFF', '#CFC9C0', '#4A4641', '#FFFFFF'], gelap: ['#4A4641', '#F1EEE9', '#FFFFFF', '#E8D6BE', P + '.1)', 'rgba(232,214,190,.45)', '#F3EDE4', '#3A3632'], aksen: ['#6E675F', '#FFFFFF', '#FFFFFF', '#FBEBD6', P + '.13)', P + '.45)', '#FFFFFF', '#4A4540'], cerah: ['#DBD6CE', '#403C37', '#34302C', '#5F4B38', P + '.7)', '#B7AFA4', '#4A4641', '#FFFFFF'] },
        { nama: 'Biru debu', contoh: ['#EBF0F4', '#7C93A6', '#3B5064'], terang: ['#EBF0F4', '#3A4854', '#2C4054', '#41627F', '#FFFFFF', '#C2D0DB', '#3B5064', '#FFFFFF'], gelap: ['#3B5064', '#EAF1F6', '#FFFFFF', '#F3DDC2', P + '.1)', 'rgba(220,235,245,.42)', '#EFF5F9', '#2E4154'], aksen: ['#567187', '#FFFFFF', '#FFFFFF', '#FFEEDA', P + '.13)', P + '.45)', '#FFFFFF', '#3A5268'], cerah: ['#D3DEE7', '#36444F', '#2C4054', '#35546F', P + '.7)', '#A6B9C8', '#3B5064', '#FFFFFF'] },
        { nama: 'Daun sage', contoh: ['#EFF1EA', '#93A087', '#4A5844'], terang: ['#EFF1EA', '#424A3D', '#36432F', '#566B48', '#FFFFFF', '#CBD2C0', '#4A5844', '#FFFFFF'], gelap: ['#4A5844', '#F0F4EB', '#FFFFFF', '#EFE0BF', P + '.1)', 'rgba(235,240,225,.42)', '#F3F6EE', '#3A4735'], aksen: ['#5F6F56', '#FFFFFF', '#FFFFFF', '#FBF0D6', P + '.13)', P + '.45)', '#FFFFFF', '#45533D'], cerah: ['#DCE2D3', '#3D4538', '#36432F', '#48593C', P + '.7)', '#B2BDA4', '#4A5844', '#FFFFFF'] }
      ],
      latar: { sampul: 'terang', pembuka: 'foto', ayat: 'cerah', mempelai: 'terang', mundur: 'gelap', acara: 'cerah', galeri: 'terang', cerita: 'aksen', video: 'terang', siaran: 'cerah', busana: 'terang', keluarga: 'gelap', suara: 'cerah', amplop: 'terang', rsvp: 'aksen', penutup: 'terang', bebas: 'terang' },
      tata: { sampul: 'bingkai', pembuka: 'penuh', mempelai: 'kartu', acara: 'samping', galeri: 'kisi', cerita: 'selang', video: 'bingkai', penutup: 'foto' },
      bentuk: { sampul: 'oval', pembuka: 'oval', mempelai: 'kotak', acara: 'kotak', cerita: 'kotak', suara: 'oval', keluarga: 'kotak', bebas: 'oval', penutup: 'oval' },
      hias: { tirai: 's-kain', bawah: 's-pampas', batas: 's-batas' }, pada: { sampul: 'tirai bawah', ayat: 'bawah>', mempelai: 'bawah', amplop: 'bawah>', mundur: 'tirai', penutup: 'tirai bawah', busana: 'bawah', bebas: 'bawah' }, foto: { danau: 'studio', sawah: 'jendela', pria: 'pria2', wanita: 'wanita2' }, fotoLatar: { pembuka: 'c:jendela' }
    }
  };
  G.HURUF = ['Italianno', 'Great Vibes', 'Parisienne', 'Imperial Script', 'Dancing Script', 'Italiana', 'Marcellus', 'Cinzel', 'Playfair Display', 'Forum', 'Bodoni Moda', 'Gilda Display', 'Shrikhand', 'Josefin Sans', 'Alegreya Sans', 'Figtree', 'Outfit', 'Jost', 'Barlow', 'Hanken Grotesk', 'Nunito'];
  /** Nada warna foto. Tiap tema punya bawaan, dan tiap foto bisa diubah sendiri. */
  G.NADA = { asli: 'Asli', bw: 'Hitam putih', pudar: 'Pudar', sepia: 'Sepia' };
  G.BENTUK = { kotak: 'Kotak', potret: 'Tegak', bulat: 'Bulat', oval: 'Oval', lengkung: 'Lengkung', miring: 'Miring', polaroid: 'Polaroid', kembang: 'Kembang', karangan: 'Karangan' };
  G.HIASAN = ['p-atas', 'p-bawah', 'p-batas', 'p-karangan', 'm-tirai', 'm-sudut', 'm-batas', 'k-atas', 'k-bawah', 'k-umbul', 'k-batas', 's-kain', 's-pampas', 's-batas', 'l-tirai', 'l-batas'];
  G.FOTO = { danau: 'Danau', sawah: 'Sawah', kebun: 'Kebun bunga', senja: 'Senja', lampion: 'Lampion', cincin: 'Cincin', rumah: 'Keluarga', pria: 'Potret pria', wanita: 'Potret wanita', studio: 'Studio', jalan: 'Malam hujan', jendela: 'Jendela', pria2: 'Studio pria', wanita2: 'Studio wanita' };
  // ---------- warna ----------
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (h) => { const v = rgb(h).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  G.kontras = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  /** Warna pilihan sendiri: teks dan tombol menyesuaikan supaya tetap terbaca. */
  G.dariWarna = (h) => (lum(h) > .36 ? [h, '#2B2320', '#2B2320', '#2B2320', P + '.5)', 'rgba(0,0,0,.25)', '#2B2320', '#FFFFFF'] : [h, '#FBF6EE', '#FFFFFF', '#FFFFFF', P + '.12)', P + '.4)', '#FFFFFF', '#2B2320']);
  G.warnaFoto = ['#1E1B18', '#FFFFFF', '#FFFFFF', '#FFFFFF', 'rgba(20,18,16,.45)', P + '.5)', '#FFFFFF', '#2B2320'];
})(window);
