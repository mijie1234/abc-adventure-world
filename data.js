export const WORDS={A:['Apple','Epal'],B:['Ball','Bola'],C:['Cat','Kucing'],D:['Duck','Itik'],E:['Elephant','Gajah'],F:['Fish','Ikan'],G:['Grapes','Anggur'],H:['Hat','Topi'],I:['Island','Pulau'],J:['Jellyfish','Obor-obor'],K:['Key','Kunci'],L:['Lobster','Udang karang'],M:['Mountain','Gunung'],N:['Nest','Sarang'],O:['Owl','Burung hantu'],P:['Palm','Palma'],Q:['Queen','Ratu'],R:['Rainbow','Pelangi'],S:['Star','Bintang'],T:['Toffee','Gula-gula'],U:['Umbrella','Payung'],V:['Violin','Biola'],W:['Whale','Paus'],X:['Xylophone','Xilofon'],Y:['Yo-yo','Yoyo'],Z:['Zebra','Kuda belang']};
// kunci: [English, Bahasa Melayu] ; dipakai untuk teks dan suara
export const LINES={
intro:['The magic letters are lost! Let us find A, B, C and D.','Huruf ajaib telah hilang! Jom cari huruf A, B, C dan D.'],
tap:['Tap the ground to walk.','Sentuh tanah untuk berjalan.'],
brief_A:['Find the magic apple in the Apple Garden.','Cari epal ajaib di Kebun Epal.'],
brief_B:['Find the magic ball in the playground.','Cari bola ajaib di taman permainan.'],
brief_C:['A cat is hiding behind the Cat House. Find it.','Ada kucing bersembunyi di belakang Rumah Kucing. Cari kucing itu.'],
brief_D:['Find the duck beside the Duck Pond.','Cari itik di tepi Kolam Itik.'],
great:['Great! You found a letter!','Hebat! Kamu jumpa satu huruf!'],
bridge:['The Magic Bridge is ready. Walk across the rainbow bridge!','Jambatan Ajaib sudah siap. Seberangi jambatan pelangi!'],
world:['Well done! Sunny Village is bright again.','Tahniah! Sunny Village sudah ceria semula.'],
match:['Match the letter with the picture.','Padankan huruf dengan gambar.'],
trace:['Trace the letter with your finger.','Surih huruf ini dengan jari kamu.'],
chest:['Wow, a treasure chest! Five stars!','Wah, peti harta karun! Lima bintang!'],
again:['Try again.','Cuba lagi.'],
hello:['Hello! Find a letter first, then we can trace it together.','Helo! Cari satu huruf dahulu, kemudian kita surih bersama-sama.']};
export const UI={play:['Play','Main'],explorer:['Explorer','Watak'],letters:['My letters','Huruf saya'],rewards:['Rewards','Ganjaran'],settings:['Settings','Tetapan'],parents:['Parents','Ibu bapa'],choose:['Choose','Pilih'],map:['World map','Peta dunia'],start:['Start','Mula'],collect:['Collect','Ambil'],next:['Next','Seterusnya'],keep:['Keep exploring','Terus meneroka'],listen:['Listen','Dengar'],touch:['Look','Lihat'],open:['Open','Buka'],talk:['Talk','Cakap'],soon:['Coming later','Akan datang'],stars:['stars','bintang'],language:['Language','Bahasa'],music:['Music','Muzik'],sfx:['Sounds','Kesan bunyi'],voice:['Voice','Suara'],reset:['Reset progress','Padam kemajuan'],gate:['For grown-ups: what is','Untuk ibu bapa: berapakah'],found:['Letters found','Huruf dijumpai'],missions:['Missions done','Misi selesai'],time:['Play time (minutes)','Masa bermain (minit)'],badge:['Sunny Village badge','Lencana Sunny Village'],worn:['None','Tiada'],cap:['Cap','Topi'],crown:['Crown','Mahkota'],need:['Collect more stars','Kumpul lagi bintang'],mission:['Mission','Misi'],quality:['Graphics','Grafik'],sure:['Erase all progress?','Padam semua kemajuan?'],yes:['Erase','Padam'],no:['Cancel','Batal']};
export const WORLDS=[['Sunny Village','A–D','#7ac943'],['Magic Forest','E–H','#2a9d74'],['Ocean World','I–L','#2a8fe0'],['Dinosaur Valley','M–P','#c98532'],['Candy Mountain','Q–T','#f0709f'],['Rainbow Castle','U–Z','#8a5cd0']];
const arc=(cx,cy,rx,ry,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[+(cx+Math.cos(t)*rx).toFixed(3),+(cy+Math.sin(t)*ry).toFixed(3)]});
export const STROKES={A:[[[.5,.12],[.18,.88]],[[.5,.12],[.82,.88]],[[.3,.6],[.7,.6]]],B:[[[.27,.12],[.27,.88]],[[.27,.12],...arc(.5,.31,.2,.19,-90,90),[.27,.5]],[[.27,.5],...arc(.52,.69,.24,.19,-90,90),[.27,.88]]],C:[arc(.54,.5,.34,.38,-42,-318,24)],D:[[[.27,.12],[.27,.88]],[[.27,.12],...arc(.42,.5,.36,.38,-90,90,20),[.27,.88]]]};
const S=w=>`fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`,s=S(5);
export const ICONS={
play:'<path fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round" d="M17 12v24l20-12z"/>',
home:`<path ${s} d="M8 24 24 10l16 14M13 22v16h22V22"/>`,back:`<path ${s} d="M28 10 14 24l14 14"/>`,close:`<path ${s} d="m13 13 22 22M35 13 13 35"/>`,
map:`<path ${s} d="m8 13 10-4 12 4 10-4v26l-10 4-12-4-10 4zM18 9v26M30 13v26"/>`,pause:`<path ${S(7)} d="M17 13v22M31 13v22"/>`,
sound:`<path fill="#fff" d="M8 18h8l11-9v30l-11-9H8z"/><path ${S(4)} d="M33 17q5 7 0 14M38 12q9 12 0 24"/>`,
hand:`<path fill="#fff" d="M19 8a3 3 0 0 1 6 0v13l10 3q5 1.500 4 6l-2 8q-1.500 5-6 5h-7q-3 0-5-3l-8-10q-2-3 1-5 2-1 4 1l3 3z"/>`,
bag:`<path fill="#fff" d="M9 18h30l-2 20q0 3-4 3H15q-4 0-4-3z"/><path ${S(4)} d="M17 18q0-10 7-10t7 10"/>`,
star:'<path fill="#ffc531" stroke="#d98200" stroke-width="2.500" stroke-linejoin="round" d="m24 5 5.900 12.200 13.400 1.800-9.800 9.300 2.400 13.300L24 35.200l-11.900 6.400 2.400-13.300L4.700 19l13.400-1.800z"/>',
gear:`<circle cx="24" cy="24" r="8" ${s}/><path ${s} d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l3.500 3.500M32.500 32.500 36 36M36 12l-3.500 3.500M15.500 32.500 12 36"/>`,
parent:`<circle cx="17" cy="14" r="6" fill="#fff"/><circle cx="34" cy="20" r="4.500" fill="#fff"/><path fill="#fff" d="M6 40q0-17 11-17t11 17zM29 40q0-13 6-13t7 13z"/>`,
gift:`<path ${S(4)} d="M9 20h30v20H9zM24 20v20M24 20q-12 0-9-7t9 7q0-14 7-10t-7 10"/>`,
face:'<circle cx="24" cy="24" r="16" fill="#fff"/><circle cx="18" cy="21" r="3" fill="#1b4b72"/><circle cx="30" cy="21" r="3" fill="#1b4b72"/><path d="M17 29q7 7 14 0" fill="none" stroke="#1b4b72" stroke-width="3" stroke-linecap="round"/>',
lock:`<path fill="#fff" d="M11 21h26v19H11z"/><path ${S(4)} d="M16 21q0-13 8-13t8 13"/>`,
check:`<path ${S(7)} d="m11 25 9 9 17-20"/>`};
