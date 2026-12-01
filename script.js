var weightEl = document.getElementById('weight');
var heightEl = document.getElementById('height');
var riwayat = [];
var toastTimer = null;

var COLORS = { 'Kurus': '#2196f3', 'Normal': '#4caf50', 'Gemuk': '#ff9800', 'Obesitas': '#f44336' };
function categoryColor(cat) { return COLORS[cat] || '#4b4b4b'; }


var SARAN = {
  'Kurus': {
    aktivitas: [
      'Latihan beban ringan 2-3 kali seminggu untuk membangun otot.',
      'Jalan santai atau yoga, jangan berlebihan supaya energi tidak terbuang banyak.',
      'Cukup tidur, karena otot tumbuh saat istirahat.'
    ],
    makan: [
      'Makan teratur 3 kali sehari, ditambah camilan bergizi seperti kacang, pisang, atau yogurt.',
      'Cukupi protein dari telur, ikan, tempe, tahu, atau ayam.',
      'Tambahkan lemak sehat seperti alpukat dan kacang-kacangan.'
    ],
    ekstra: 'Kalau berat badan sulit naik meski sudah makan cukup, sebaiknya periksa ke dokter.'
  },
  'Normal': {
    aktivitas: [
      'Pertahankan aktivitas fisik sedang sekitar 150 menit per minggu, misalnya jalan cepat atau bersepeda.',
      'Selingi dengan latihan kekuatan 2 kali seminggu.',
      'Kurangi duduk terlalu lama, berdiri dan bergerak tiap satu jam.'
    ],
    makan: [
      'Pertahankan pola makan seimbang: karbohidrat, protein, sayur, dan buah.',
      'Perbanyak sayur dan buah, kurangi minuman manis.',
      'Minum air putih yang cukup sepanjang hari.'
    ],
    ekstra: 'Berat badanmu sudah di rentang yang sehat, tinggal dijaga kebiasaannya.'
  },
  'Gemuk': {
    aktivitas: [
      'Mulai dari jalan kaki 30 menit hampir setiap hari, lalu naikkan pelan-pelan.',
      'Coba renang atau bersepeda yang lebih ringan untuk sendi.',
      'Tambahkan latihan kekuatan 2 kali seminggu supaya otot terjaga.'
    ],
    makan: [
      'Kurangi minuman manis, gorengan, dan camilan olahan.',
      'Isi separuh piring dengan sayur, sisanya protein dan karbohidrat.',
      'Makan pelan-pelan dan perhatikan porsi, tanpa melewatkan waktu makan.'
    ],
    ekstra: 'Turunkan berat badan secara bertahap, tidak perlu terburu-buru.'
  },
  'Obesitas': {
    aktivitas: [
      'Mulai dari aktivitas ringan seperti jalan kaki 10-15 menit, lalu tambah durasinya sedikit demi sedikit.',
      'Pilih olahraga yang ramah sendi, seperti berenang atau bersepeda santai.',
      'Hindari memaksakan diri di awal, konsistensi lebih penting daripada intensitas.'
    ],
    makan: [
      'Kurangi minuman manis, makanan cepat saji, dan gorengan.',
      'Perbanyak sayur, buah, dan sumber protein tanpa banyak minyak.',
      'Atur porsi dan jadwal makan yang teratur.'
    ],
    ekstra: 'Sebaiknya konsultasi ke dokter atau ahli gizi untuk rencana yang aman dan sesuai kondisimu.'
  }
};

var SARAN_GENDER = {
  'Cowok': 'Tips: jangan lupa cukupi asupan protein dan serat, dan jaga kebiasaan olahraga secara rutin.',
  'Cewek': 'Tips: perhatikan asupan zat besi dan kalsium dari sayur hijau, ikan, tempe, dan susu atau produk olahannya.'
};

function renderList(id, items) {
  var ul = document.getElementById(id);
  ul.innerHTML = '';
  items.forEach(function (t) {
    var li = document.createElement('li');
    li.textContent = t;
    ul.appendChild(li);
  });
}

function showSaran(cat, gender) {
  var s = SARAN[cat];
  renderList('saran-aktivitas', s.aktivitas);
  renderList('saran-makan', s.makan);
  document.getElementById('saran-gender').textContent = s.ekstra + ' ' + SARAN_GENDER[gender];
}

weightEl.addEventListener('input', function () {
  var cleaned = weightEl.value.replace(/[^0-9.,]/g, '');
  var m = cleaned.match(/^\d+[.,]?\d{0,2}/);
  weightEl.value = m ? m[0] : '';
});

heightEl.addEventListener('input', function () {
  heightEl.value = heightEl.value.replace(/\D/g, '');
});

function getGender() {
  var el = document.querySelector('input[name="gender"]:checked');
  return el ? el.value : null;
}

function setError(key, msg) {
  var p = document.getElementById('err-' + key);
  p.textContent = msg || '';
  document.getElementById('box-' + key).classList.toggle('invalid', !!msg);
}

function validate() {
  var ok = true;

  if (!getGender()) { setError('gender', 'Pilih jenis kelamin'); ok = false; }
  else setError('gender', '');

  var w = weightEl.value.trim();
  if (w === '') { setError('weight', 'Masukkan berat badan'); ok = false; }
  else {
    var wn = parseFloat(w.replace(',', '.'));
    if (isNaN(wn) || wn <= 0) { setError('weight', 'Berat tidak valid'); ok = false; }
    else setError('weight', '');
  }

  var h = heightEl.value.trim();
  if (h === '') { setError('height', 'Masukkan tinggi badan'); ok = false; }
  else {
    var hn = parseFloat(h);
    if (isNaN(hn) || hn <= 0) { setError('height', 'Tinggi tidak valid'); ok = false; }
    else if (hn < 50 || hn > 300) { setError('height', 'Masukkan tinggi antara 50 dan 300 cm'); ok = false; }
    else setError('height', '');
  }

  return ok;
}

function showToast(text) {
  var t = document.getElementById('toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2000);
}

function renderHistory() {
  var list = document.getElementById('history');
  list.innerHTML = '';
  document.getElementById('hist-wrap').hidden = riwayat.length === 0;
  riwayat.forEach(function (item, i) {
    var li = document.createElement('li');
    var span = document.createElement('span');
    span.textContent = item;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Hapus';
    btn.addEventListener('click', function () {
      riwayat.splice(i, 1);
      renderHistory();
    });
    li.appendChild(span);
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function calculate() {
  if (!validate()) return;

  var gender = getGender();
  var weight = parseFloat(weightEl.value.replace(',', '.'));
  var heightCm = parseFloat(heightEl.value.replace(',', '.'));
  var heightM = heightCm / 100;
  var result = weight / (heightM * heightM);

  var cat;
  if (result < 18.5) cat = 'Kurus';
  else if (result < 25) cat = 'Normal';
  else if (result < 30) cat = 'Gemuk';
  else cat = 'Obesitas';

  document.getElementById('bmi-num').textContent = result.toFixed(2);
  var catEl = document.getElementById('bmi-cat');
  catEl.textContent = cat;
  catEl.style.color = categoryColor(cat);
  document.getElementById('bmi-gender').textContent = gender;
  showSaran(cat, gender);
  document.getElementById('result').hidden = false;

  var pct = Math.max(0, Math.min(1, (result - 10) / 30)) * 100;
  document.getElementById('marker').style.left = pct + '%';

  riwayat.unshift(result.toFixed(2) + ' — ' + cat + ' (' + gender + ')');
  if (riwayat.length > 5) riwayat.pop();
  renderHistory();

  showToast('BMI dihitung: ' + result.toFixed(2) + ' (' + cat + ')');
}

function clearAll() {
  weightEl.value = '';
  heightEl.value = '';
  var g = document.querySelector('input[name="gender"]:checked');
  if (g) g.checked = false;
  setError('gender', ''); setError('weight', ''); setError('height', '');
  document.getElementById('result').hidden = true;
  riwayat = [];
  renderHistory();
  if (document.activeElement) document.activeElement.blur();
}

document.getElementById('form').addEventListener('submit', function (e) {
  e.preventDefault();
  calculate();
});
document.getElementById('btn-reset').addEventListener('click', clearAll);

document.getElementById('btn-close').addEventListener('click', function () {
  document.getElementById('result').hidden = true;
});