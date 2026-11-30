var weightEl = document.getElementById('weight');
var heightEl = document.getElementById('height');
var riwayat = [];
var toastTimer = null;

var COLORS = { 'Kurus': '#2196f3', 'Normal': '#4caf50', 'Gemuk': '#ff9800', 'Obesitas': '#f44336' };
function categoryColor(cat) { return COLORS[cat] || '#7b1fa2'; }

// Input berat: angka, koma/titik, maksimal 2 desimal
weightEl.addEventListener('input', function () {
  var cleaned = weightEl.value.replace(/[^0-9.,]/g, '');
  var m = cleaned.match(/^\d+[.,]?\d{0,2}/);
  weightEl.value = m ? m[0] : '';
});

// Input tinggi: hanya angka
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
