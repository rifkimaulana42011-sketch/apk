
// =====================================
// ANIMAL REPRODUCTION QUEST - GAME ENGINE
// =====================================
const $ = id => document.getElementById(id);
const SAVE_KEY = 'animalQuestSave';

let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
} catch {
  saved = {};
}

let coins = Number(saved.coins ?? 0);
let owned = Array.isArray(saved.owned) ? saved.owned : ['fox'];
if (!owned.includes('fox')) owned.push('fox');

let completed = Array.isArray(saved.completed) ? saved.completed : [];
let questionHistory = saved.questionHistory && typeof saved.questionHistory === 'object'
  ? saved.questionHistory : {};

let currentPet = saved.currentPet ?? '🦊';
let currentBackground = saved.currentBackground ?? 'jungle';
let playerName = saved.playerName ?? '';

let currentLevel = 0;
let currentQuestion = 0;
let currentScore = 0;
let questions = [];
let answered = false;
let usedHint = false;

let dragItems = [];
let dragIndex = 0;
let dragPoints = 0;
let selectedAnimal = false;
let dragAnswered = false;
let activeCategory = 'all';

// =====================================
// SISTEM PENYIMPANAN
// =====================================
function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify({
    coins,
    owned,
    completed,
    questionHistory,
    currentPet,
    currentBackground,
    playerName
  }));
}

function updateCoins() {
  $('coinCount').textContent = coins;
  if ($('shopCoins')) $('shopCoins').textContent = coins;
  if ($('quizCoins')) $('quizCoins').textContent = coins;
}

function addCoins(amount, reason = '') {
  coins += amount;
  saveGame();
  updateCoins();

  if (reason) console.info(`+${amount} koin: ${reason}`);
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });

  $(id).classList.add('active');
  saveGame();
}

function applyBackground() {
  document.body.classList.remove(
    'bg-beach',
    'bg-savanna',
    'bg-arctic'
  );

  if (currentBackground !== 'jungle') {
    document.body.classList.add('bg-' + currentBackground);
  }

  $('homePet').textContent = currentPet;
}

// =====================================
// SISTEM SUARA
// =====================================
function playAnimalSound(soundKey) {
  const audio = new Audio(`sounds/${soundKey}.mp3`);
  audio.volume = 0.8;

  audio.play().catch(() => {
    console.warn(`File suara belum tersedia: sounds/${soundKey}.mp3`);
  });
}

function playWrongAnswerSound() {
  const audio = new Audio('sounds/jawaban-salah.mp3');
  audio.volume = 0.75;

  audio.play().catch(() => {
    console.warn('sounds/jawaban-salah.mp3 gagal diputar');
  });
}

function addSoundButton(animalElement, soundKey, label = '🔊 Dengarkan suara') {
  let button = animalElement.nextElementSibling;

  if (!button || !button.classList.contains('animal-sound-button')) {
    button = document.createElement('button');
    button.className = 'animal-sound-button';
    animalElement.insertAdjacentElement('afterend', button);
  }

  button.textContent = label;
  button.onclick = () => playAnimalSound(soundKey);
}

updateCoins();
applyBackground();
$('nickname').value = playerName;

// =====================================
// BANK SOAL BERAGAM
// =====================================
const questionBank = [
  [
    {q:'Apa yang dimaksud dengan ovipar?',a:['Melahirkan','Bertelur','Membelah diri','Bertunas'],correct:1,animal:'🐔',sound:'ayam',hint:'Hewan ini mengeluarkan telur.'},
    {q:'Hewan yang berkembang biak dengan melahirkan adalah ...',a:['Ayam','Bebek','Kucing','Ikan mas'],correct:2,animal:'🐱',sound:'kucing',hint:'Hewan ini termasuk mamalia.'},
    {q:'Ayam berkembang biak dengan cara ...',a:['Vivipar','Ovipar','Ovovivipar','Fragmentasi'],correct:1,animal:'🐓',sound:'ayam',hint:'Ayam mengerami telur.'},
    {q:'Apa sebutan untuk hewan yang melahirkan?',a:['Ovipar','Vivipar','Ovovivipar','Herbivor'],correct:1,animal:'🐄',sound:'sapi',hint:'Contohnya sapi dan kucing.'},
    {q:'Manakah hewan yang termasuk ovipar?',a:['Sapi','Kambing','Bebek','Kucing'],correct:2,animal:'🦆',sound:'bebek',hint:'Hewan ini termasuk unggas.'},
    {q:'Telur ayam menetas menjadi ...',a:['Berudu','Anak ayam','Larva','Kecebong'],correct:1,animal:'🐣',sound:'ayam',hint:'Bentuk kecil dari ayam.'},
    {q:'Hewan vivipar umumnya menyusui anaknya karena termasuk ...',a:['Mamalia','Reptil','Ikan','Serangga'],correct:0,animal:'🐘',sound:'gajah',hint:'Kelompok ini memiliki kelenjar susu.'},
    {q:'Burung merpati berkembang biak dengan cara ...',a:['Vivipar','Ovipar','Ovovivipar','Membelah diri'],correct:1,animal:'🕊️',sound:'burung',hint:'Burung menghasilkan telur.'},
    {q:'Tempat embrio ayam berkembang adalah ...',a:['Rahim','Telur','Insang','Paru-paru'],correct:1,animal:'🥚',sound:'ayam',hint:'Embrio dilindungi cangkang.'},
    {q:'Hewan berikut yang termasuk mamalia adalah ...',a:['Ikan mas','Kupu-kupu','Kelinci','Katak'],correct:2,animal:'🐰',sound:'kelinci',hint:'Hewan ini menyusui anaknya.'},
    {q:'Bebek menghasilkan keturunan dengan cara ...',a:['Bertelur','Melahirkan','Tunas','Membelah diri'],correct:0,animal:'🦆',sound:'bebek',hint:'Bebek termasuk kelompok unggas.'},
    {q:'Keturunan hasil perkembangbiakan disebut ...',a:['Habitat','Anak','Ekosistem','Populasi'],correct:1,animal:'🐾',sound:'anjing',hint:'Istilah sederhana untuk generasi baru.'}
  ],
  [
    {q:'Apa yang dimaksud dengan ovovivipar?',a:['Telur menetas di luar tubuh','Melahirkan tanpa telur','Telur berkembang dan menetas di dalam tubuh induk','Berkembang biak dengan tunas'],correct:2,animal:'🐍',sound:'ular',hint:'Gabungan proses telur dan kelahiran.'},
    {q:'Contoh hewan yang dapat berkembang biak secara ovovivipar adalah ...',a:['Ayam','Ikan guppy','Sapi','Kelinci'],correct:1,animal:'🐠',sound:'ikan',hint:'Ikan kecil yang populer di akuarium.'},
    {q:'Manakah kelompok yang semuanya termasuk vivipar?',a:['Sapi, kucing, kambing','Ayam, bebek, burung','Ikan mas, katak, kura-kura','Ular, ayam, sapi'],correct:0,animal:'🐄',sound:'sapi',hint:'Semua hewan dalam kelompok ini mamalia.'},
    {q:'Tempat embrio berkembang pada mamalia umumnya adalah ...',a:['Cangkang telur','Rahim','Insang','Paruh'],correct:1,animal:'🐱',sound:'kucing',hint:'Organ ini berada di tubuh induk betina.'},
    {q:'Mengapa telur burung perlu dierami?',a:['Agar mendapat panas untuk perkembangan embrio','Agar berubah menjadi air','Agar cangkangnya menghilang','Agar induk tidak lapar'],correct:0,animal:'🐦',sound:'burung',hint:'Embrio membutuhkan suhu yang sesuai.'},
    {q:'Embrio hewan ovipar umumnya berkembang di ...',a:['Rahim','Dalam telur','Paru-paru','Kulit'],correct:1,animal:'🥚',sound:'ayam',hint:'Tempat ini memiliki cangkang atau selaput.'},
    {q:'Perbedaan utama ovipar dan vivipar terletak pada ...',a:['Warna tubuh','Tempat hidup','Cara keluarnya keturunan','Jenis makanan'],correct:2,animal:'🦆',sound:'bebek',hint:'Bandingkan telur dan proses kelahiran.'},
    {q:'Katak mengalami perubahan bentuk dari telur menjadi ...',a:['Anak ayam','Berudu','Larva kupu-kupu','Anak ikan'],correct:1,animal:'🐸',sound:'katak',hint:'Bentuk awal katak yang hidup di air.'},
    {q:'Pernyataan yang benar tentang vivipar adalah ...',a:['Embrio berkembang di tubuh induk','Semua hidup di air','Keturunan selalu keluar dari telur','Hanya terjadi pada unggas'],correct:0,animal:'🐐',sound:'kambing',hint:'Perhatikan tempat perkembangan embrio.'},
    {q:'Ikan guppy disebut ovovivipar dalam materi sekolah karena ...',a:['Telurnya ditanam di pasir','Telur menetas di dalam tubuh induk','Melahirkan dengan plasenta','Membelah diri'],correct:1,animal:'🐠',sound:'ikan',hint:'Anaknya keluar setelah berkembang dalam telur.'},
    {q:'Kura-kura umumnya berkembang biak dengan cara ...',a:['Ovipar','Vivipar','Tunas','Membelah diri'],correct:0,animal:'🐢',sound:'kura',hint:'Kura-kura betina meletakkan telur.'},
    {q:'Paus termasuk vivipar karena ...',a:['Bernapas dengan paru-paru','Melahirkan anak','Hidup di laut','Memiliki sirip'],correct:1,animal:'🐳',sound:'paus',hint:'Cara reproduksi tidak ditentukan tempat hidup.'},
    {q:'Salah satu ciri mamalia adalah ...',a:['Memiliki kelenjar susu','Selalu bertelur','Bernapas dengan insang','Tidak memiliki tulang'],correct:0,animal:'🦇',sound:'kelelawar',hint:'Induk menyusui anaknya.'},
    {q:'Hewan yang mengalami metamorfosis sempurna adalah ...',a:['Kucing','Kupu-kupu','Sapi','Kambing'],correct:1,animal:'🦋',sound:'serangga',hint:'Tahapnya telur, larva, pupa, dewasa.'},
    {q:'Telur ikan mas umumnya berkembang di ...',a:['Dalam rahim','Lingkungan air','Dalam paru-paru','Dalam sarang mamalia'],correct:1,animal:'🐟',sound:'ikan',hint:'Ikan mas melepaskan telur di air.'}
  ],
  [
    {q:'Telur berkembang dan menetas di dalam tubuh induk. Hewan tersebut termasuk ...',a:['Ovipar','Vivipar','Ovovivipar','Herbivor'],correct:2,animal:'🐍',sound:'ular',hint:'Telur tetap menjadi bagian proses reproduksinya.'},
    {q:'Apa fungsi utama kuning telur bagi embrio?',a:['Sumber cadangan makanan','Alat pernapasan','Alat gerak','Pelindung cangkang'],correct:0,animal:'🥚',sound:'ayam',hint:'Embrio membutuhkan energi dan nutrisi.'},
    {q:'Pernyataan yang tepat tentang ovovivipar adalah ...',a:['Embrio mendapat nutrisi utama dari kuning telur','Selalu mendapat makanan dari plasenta','Induk selalu mengerami telur di sarang','Anak berkembang melalui tunas'],correct:0,animal:'🐍',sound:'ular',hint:'Ingat sumber nutrisi embrio dalam telur.'},
    {q:'Mengapa paus termasuk vivipar?',a:['Bernapas dengan paru-paru','Melahirkan anak','Hidup di laut','Memiliki sirip'],correct:1,animal:'🐳',sound:'paus',hint:'Cara reproduksi tidak ditentukan habitat.'},
    {q:'Perbedaan nutrisi embrio vivipar dan ovovivipar secara umum adalah ...',a:['Vivipar dari induk, ovovivipar dari kuning telur','Keduanya dari cangkang','Ovovivipar selalu dari plasenta','Vivipar tidak butuh nutrisi'],correct:0,animal:'🐍',sound:'ular',hint:'Bandingkan peran plasenta dan kuning telur.'},
    {q:'Mengapa tidak semua jenis hiu disebut ovovivipar?',a:['Cara reproduksi hiu berbeda antarspesies','Semua hiu bertelur di darat','Hiu tidak menghasilkan keturunan','Semua hiu sama seperti mamalia'],correct:0,animal:'🦈',sound:'hiu',hint:'Satu kelompok hewan dapat memiliki variasi.'},
    {q:'Ular yang meletakkan telur dan menetas di luar tubuh induk termasuk ...',a:['Ovipar','Vivipar','Ovovivipar','Tunas'],correct:0,animal:'🐍',sound:'ular',hint:'Tidak semua ular memiliki cara reproduksi sama.'},
    {q:'Mengapa pengelompokan hewan berdasarkan reproduksi penting?',a:['Memahami proses reproduksi dan ciri hewan','Mengetahui warna favorit','Menentukan makanan manusia','Mengetahui kecepatan lari'],correct:0,animal:'📚',sound:'burung',hint:'Hubungkan pengelompokan dengan biologi.'},
    {q:'Pernyataan yang paling tepat adalah ...',a:['Semua hewan air ovipar','Semua reptil vivipar','Cara reproduksi dapat berbeda antarspesies','Semua mamalia bertelur'],correct:2,animal:'🌎',sound:'alam',hint:'Jangan menyamaratakan seluruh anggota kelompok.'},
    {q:'Tahapan metamorfosis kupu-kupu yang benar adalah ...',a:['Telur-larva-pupa-imago','Telur-pupa-berudu-dewasa','Larva-telur-imago-pupa','Telur-imago-larva-pupa'],correct:0,animal:'🦋',sound:'serangga',hint:'Pupa adalah tahap kepompong.'},
    {q:'Hewan yang berkembang biak dengan bertelur dan mengalami metamorfosis adalah ...',a:['Kupu-kupu','Sapi','Kucing','Paus'],correct:0,animal:'🦋',sound:'serangga',hint:'Hewan ini memiliki tahap ulat.'},
    {q:'Fertilisasi adalah proses ...',a:['Peleburan sel kelamin jantan dan betina','Perubahan warna tubuh','Pencarian makanan','Perpindahan habitat'],correct:0,animal:'🧬',sound:'alam',hint:'Proses ini mengawali pembentukan zigot.'},
    {q:'Zigot terbentuk setelah ...',a:['Pembuahan','Kelahiran','Metamorfosis','Pengeraman'],correct:0,animal:'🧫',sound:'alam',hint:'Sel sperma dan ovum melebur.'},
    {q:'Hewan ovipar melindungi embrionya dengan ...',a:['Telur','Sirip','Bulu induk saja','Insang'],correct:0,animal:'🥚',sound:'ayam',hint:'Struktur ini dapat bercangkang atau berselaput.'},
    {q:'Contoh hewan vivipar yang hidup di laut adalah ...',a:['Paus','Ikan mas','Gurita','Kuda laut'],correct:0,animal:'🐋',sound:'paus',hint:'Hewan ini mamalia laut.'},
    {q:'Kuda laut jantan memiliki peran khusus yaitu ...',a:['Mengerami telur dalam kantong pengeraman','Membuat cangkang','Menghasilkan susu','Bertelur di darat'],correct:0,animal:'🐴',sound:'laut',hint:'Telur berkembang di kantong pada tubuh jantan.'},
    {q:'Manakah contoh hewan yang bertelur di darat?',a:['Ayam','Paus','Sapi','Kucing'],correct:0,animal:'🐔',sound:'ayam',hint:'Unggas ini membuat sarang.'},
    {q:'Pada umumnya, embrio mamalia plasental memperoleh nutrisi melalui ...',a:['Plasenta','Cangkang telur','Insang','Sirip'],correct:0,animal:'🐘',sound:'gajah',hint:'Organ penghubung antara induk dan janin.'}
  ]
];

const levelCounts = [7, 10, 12];

function shuffle(list) {
  const result = [...list];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function getFreshQuestions(level) {
  const key = String(level);
  const bank = questionBank[level];

  let used = Array.isArray(questionHistory[key])
    ? questionHistory[key] : [];

  let available = bank.filter(item => !used.includes(item.q));

  if (available.length < levelCounts[level]) {
    used = [];
    available = [...bank];
  }

  const selected = shuffle(available).slice(0, levelCounts[level]);

  questionHistory[key] = [
    ...used,
    ...selected.map(item => item.q)
  ];

  saveGame();
  return selected;
}

// =====================================
// MENU DAN PILIH MODE
// =====================================
$('startButton').addEventListener('click', () => {
  const name = $('nickname').value.trim();

  if (!name) {
    alert('Masukkan nama kamu terlebih dahulu!');
    return;
  }

  playerName = name;
  saveGame();

  $('welcomeText').textContent = `Selamat datang, ${playerName}!`;
  showScreen('modeScreen');
});

$('modeBack').addEventListener('click', () => showScreen('homeScreen'));
$('levelBack').addEventListener('click', () => showScreen('modeScreen'));
$('quizMode').addEventListener('click', () => showScreen('levelScreen'));
$('dragMode').addEventListener('click', startDragMode);

document.querySelectorAll('.level-card').forEach(button => {
  button.addEventListener('click', () => {
    startLevel(Number(button.dataset.level));
  });
});

// =====================================
// QUIZ MODE
// =====================================
function startLevel(level) {
  currentLevel = level;
  currentQuestion = 0;
  currentScore = 0;

  questions = getFreshQuestions(level);

  showScreen('quizScreen');
  renderQuestion();
}

function renderQuestion() {
  answered = false;
  usedHint = false;

  const data = questions[currentQuestion];

  $('levelLabel').textContent = `LEVEL ${currentLevel + 1}`;
  $('questionCount').textContent = `Soal ${currentQuestion + 1}/${questions.length}`;
  $('score').textContent = currentScore;
  $('progressBar').style.width = `${(currentQuestion / questions.length) * 100}%`;

  $('quizAnimal').textContent = data.animal;
  $('questionText').textContent = data.q;
  $('feedback').textContent = '';
  $('hintText').textContent = '';
  $('hintText').classList.add('hidden');

  $('hintButton').disabled = false;
  $('nextButton').classList.add('hidden');
  $('answerOptions').innerHTML = '';

  addSoundButton($('quizAnimal'), data.sound);

  data.a.forEach((answer, index) => {
    const button = document.createElement('button');

    button.className = 'answer-option';
    button.textContent = answer;

    button.addEventListener('click', () => {
      checkAnswer(index, button);
    });

    $('answerOptions').appendChild(button);
  });

  updateCoins();
}

function checkAnswer(index, selectedButton) {
  if (answered) return;

  answered = true;

  const data = questions[currentQuestion];
  const options = document.querySelectorAll('.answer-option');

  options.forEach(button => button.disabled = true);

  if (index === data.correct) {
    currentScore += 10;

    addCoins(2, 'jawaban benar');

    selectedButton.classList.add('correct');

    $('feedback').textContent = 'Benar! +2 koin. Mantap!';
    $('feedback').style.color = '#348b43';

  } else {
    playWrongAnswerSound();

    selectedButton.classList.add('wrong');
    options[data.correct].classList.add('correct');

    $('feedback').textContent =
      `Belum tepat. Jawaban benar: ${data.a[data.correct]}`;

    $('feedback').style.color = '#c34b42';
  }

  $('score').textContent = currentScore;

  $('progressBar').style.width =
    `${((currentQuestion + 1) / questions.length) * 100}%`;

  $('nextButton').textContent =
    currentQuestion === questions.length - 1
      ? 'Lihat Hasil 🏆'
      : 'Soal Berikutnya →';

  $('nextButton').classList.remove('hidden');
}

$('hintButton').addEventListener('click', () => {
  if (answered || usedHint) return;

  if (coins < 5) {
    alert('Koin tidak cukup! Kamu membutuhkan 5 koin.');
    return;
  }

  coins -= 5;
  usedHint = true;

  $('hintText').textContent =
    '💡 Petunjuk: ' + questions[currentQuestion].hint;

  $('hintText').classList.remove('hidden');
  $('hintButton').disabled = true;

  saveGame();
  updateCoins();
});

$('nextButton').addEventListener('click', () => {
  currentQuestion++;

  if (currentQuestion < questions.length) {
    renderQuestion();
  } else {
    finishLevel();
  }
});

function finishLevel() {
  if (!completed.includes(currentLevel)) {
    completed.push(currentLevel);
  }

  addCoins(10, 'bonus menyelesaikan level');

  $('resultTitle').textContent = 'Quiz Selesai!';
  $('resultMessage').textContent =
    `Kerja bagus, ${playerName || 'Pemain'}!`;

  $('resultScore').textContent = currentScore;

  $('rewardMessage').textContent =
    '🎉 Bonus 10 koin berhasil didapatkan! Kamu juga mendapat 2 koin untuk setiap jawaban benar.';

  saveGame();
  updateCoins();
  showScreen('resultScreen');
}

// =====================================
// DRAG & DROP
// =====================================
const dragAnimals = [
  {name:'Ayam',emoji:'🐔',kind:'ovipar',sound:'ayam'},
  {name:'Bebek',emoji:'🦆',kind:'ovipar',sound:'bebek'},
  {name:'Kura-kura',emoji:'🐢',kind:'ovipar',sound:'kura'},
  {name:'Katak',emoji:'🐸',kind:'ovipar',sound:'katak'},
  {name:'Ikan mas',emoji:'🐟',kind:'ovipar',sound:'ikan'},
  {name:'Burung elang',emoji:'🦅',kind:'ovipar',sound:'burung'},
  {name:'Penguin',emoji:'🐧',kind:'ovipar',sound:'penguin'},
  {name:'Kupu-kupu',emoji:'🦋',kind:'ovipar',sound:'serangga'},
  {name:'Buaya',emoji:'🐊',kind:'ovipar',sound:'buaya'},
  {name:'Burung unta',emoji:'🪶',kind:'ovipar',sound:'burung'},

  {name:'Sapi',emoji:'🐄',kind:'vivipar',sound:'sapi'},
  {name:'Kucing',emoji:'🐈',kind:'vivipar',sound:'kucing'},
  {name:'Kambing',emoji:'🐐',kind:'vivipar',sound:'kambing'},
  {name:'Paus',emoji:'🐳',kind:'vivipar',sound:'paus'},
  {name:'Gajah',emoji:'🐘',kind:'vivipar',sound:'gajah'},
  {name:'Kelinci',emoji:'🐇',kind:'vivipar',sound:'kelinci'},
  {name:'Kuda',emoji:'🐎',kind:'vivipar',sound:'kuda'},
  {name:'Anjing',emoji:'🐕',kind:'vivipar',sound:'anjing'},

  {name:'Ikan guppy',emoji:'🐠',kind:'ovovivipar',sound:'ikan'},
  {name:'Ular boa',emoji:'🐍',kind:'ovovivipar',sound:'ular'},
  {name:'Hiu tertentu',emoji:'🦈',kind:'ovovivipar',sound:'hiu'},
  {name:'Ikan pari tertentu',emoji:'🐟',kind:'ovovivipar',sound:'ikan'}
];

function startDragMode() {
  dragItems = shuffle(dragAnimals).slice(0, 10);

  dragIndex = 0;
  dragPoints = 0;

  showScreen('dragScreen');
  renderDrag();
}

function renderDrag() {
  const animal = dragItems[dragIndex];

  selectedAnimal = false;
  dragAnswered = false;

  $('dragAnimal').textContent = animal.emoji;
  $('dragAnimalName').textContent = animal.name;
  $('dragCount').textContent = `Hewan ${dragIndex + 1}/10`;
  $('dragScore').textContent = dragPoints;

  $('dragProgress').style.width = `${(dragIndex / 10) * 100}%`;

  $('dragFeedback').textContent = '';
  $('dragNext').classList.add('hidden');

  $('dragAnimal').style.borderColor = '#d6b77b';

  addSoundButton($('dragAnimal'), animal.sound);

  document.querySelectorAll('.drop-zone').forEach(zone => {
    zone.classList.remove('correct', 'wrong');
  });
}

$('dragAnimal').addEventListener('click', () => {
  if (dragAnswered) return;

  selectedAnimal = true;
  $('dragAnimal').style.borderColor = '#e8a52e';
});

$('dragAnimal').addEventListener('dragstart', event => {
  if (dragAnswered) {
    event.preventDefault();
    return;
  }

  event.dataTransfer.setData('text/plain', 'animal');
});

document.querySelectorAll('.drop-zone').forEach(zone => {
  zone.addEventListener('dragover', event => {
    event.preventDefault();
  });

  zone.addEventListener('drop', event => {
    event.preventDefault();
    checkDragAnswer(zone);
  });

  zone.addEventListener('click', () => {
    if (selectedAnimal) checkDragAnswer(zone);
  });
});

function checkDragAnswer(zone) {
  if (dragAnswered) return;

  const animal = dragItems[dragIndex];

  if (zone.dataset.kind === animal.kind) {
    dragAnswered = true;
    dragPoints += 10;

    addCoins(2, 'klasifikasi hewan benar');

    zone.classList.add('correct');

    $('dragScore').textContent = dragPoints;

    $('dragFeedback').textContent =
      'Benar! +2 koin. Hewan berhasil dikelompokkan!';

    $('dragFeedback').style.color = '#348b43';

    $('dragProgress').style.width =
      `${((dragIndex + 1) / 10) * 100}%`;

    $('dragNext').textContent =
      dragIndex === 9
        ? 'Lihat Hasil 🏆'
        : 'Hewan Berikutnya →';

    $('dragNext').classList.remove('hidden');

  } else {
    zone.classList.add('wrong');

    $('dragFeedback').textContent =
      'Belum tepat! Coba kategori yang lain.';

    $('dragFeedback').style.color = '#c34b42';

    setTimeout(() => zone.classList.remove('wrong'), 600);
  }
}

$('dragNext').addEventListener('click', () => {
  dragIndex++;

  if (dragIndex < 10) {
    renderDrag();
  } else {
    finishDragMode();
  }
});

function finishDragMode() {
  addCoins(10, 'bonus menyelesaikan Drag & Drop');

  $('resultTitle').textContent = 'Drag & Drop Selesai!';

  $('resultMessage').textContent =
    `Hebat, ${playerName || 'Pemain'}! Kamu berhasil mengelompokkan 10 hewan.`;

  $('resultScore').textContent = dragPoints;

  $('rewardMessage').textContent =
    '🏆 Bonus 10 koin berhasil didapatkan, ditambah 2 koin untuk setiap jawaban benar.';

  showScreen('resultScreen');
}

// =====================================
// NAVIGASI HASIL DAN KELUAR
// =====================================
$('continueButton').addEventListener('click', () => {
  showScreen('levelScreen');
});

$('resultHome').addEventListener('click', () => {
  showScreen('homeScreen');
});

$('exitQuiz').addEventListener('click', () => {
  if (confirm('Keluar dari kuis? Progres level yang sedang dimainkan akan diulang jika masuk lagi. Koin yang sudah didapat tetap tersimpan.')) {
    showScreen('levelScreen');
  }
});

$('dragExit').addEventListener('click', () => {
  if (confirm('Keluar dari Drag & Drop? Permainan ini akan diulang jika masuk lagi. Koin yang sudah didapat tetap tersimpan.')) {
    showScreen('modeScreen');
  }
});

// =====================================
// JUNGLE SHOP
// =====================================
const shopItems = [
  {id:'panda',name:'Panda Lucu',icon:'🐼',category:'pet',price:40,description:'Teman lucu untuk menemanimu.'},
  {id:'lion',name:'Singa Raja',icon:'🦁',category:'pet',price:50,description:'Raja hutan siap menemanimu.'},
  {id:'elephant',name:'Gajah Kecil',icon:'🐘',category:'pet',price:60,description:'Teman besar yang ramah.'},
  {id:'beach',name:'Pantai Cerah',icon:'🏝️',category:'background',price:40,description:'Suasana pantai tropis.'},
  {id:'savanna',name:'Padang Savana',icon:'🌅',category:'background',price:40,description:'Jelajahi padang rumput luas.'},
  {id:'arctic',name:'Dunia Salju',icon:'❄️',category:'background',price:50,description:'Suasana dingin seperti kutub.'},
  {id:'encyclopedia',name:'Ensiklopedia Hewan',icon:'📖',category:'other',price:20,description:'Buka informasi lengkap tentang hewan.'}
];

$('openShop').addEventListener('click', () => {
  renderShop();
  showScreen('shopScreen');
});

$('shopBack').addEventListener('click', () => {
  showScreen('homeScreen');
});

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => {
      t.classList.remove('active');
    });

    tab.classList.add('active');
    activeCategory = tab.dataset.category;
    renderShop();
  });
});

function renderShop() {
  updateCoins();
  $('shopItems').innerHTML = '';

  shopItems
    .filter(item => activeCategory === 'all' || item.category === activeCategory)
    .forEach(item => {
      const isOwned = owned.includes(item.id);

      const card = document.createElement('div');
      card.className = 'shop-item';

      const icon = document.createElement('div');
      icon.className = 'item-icon';
      icon.textContent = item.icon;

      const title = document.createElement('h3');
      title.textContent = item.name;

      const description = document.createElement('p');
      description.textContent = item.description;

      const price = document.createElement('div');
      price.className = 'item-price';
      price.textContent = `🪙 ${item.price} Koin`;

      const button = document.createElement('button');
      button.className = 'buy-button';

      if (isOwned) {
        const equipped =
          (item.category === 'pet' && currentPet === item.icon) ||
          (item.category === 'background' && currentBackground === item.id) ||
          item.id === 'encyclopedia';

        button.textContent = equipped
          ? (item.id === 'encyclopedia' ? 'Sudah Dimiliki' : 'Sedang Digunakan')
          : 'Gunakan';

        button.classList.add('owned');
        button.disabled = equipped;

        button.addEventListener('click', () => useItem(item));

      } else {
        button.textContent = 'Beli Sekarang';
        button.addEventListener('click', () => buyItem(item));
      }

      card.append(icon, title, description, price, button);
      $('shopItems').appendChild(card);
    });
}

function buyItem(item) {
  if (owned.includes(item.id)) return;

  if (coins < item.price) {
    alert('Koin kamu belum cukup!');
    return;
  }

  if (!confirm(`Beli ${item.name} seharga ${item.price} koin?`)) return;

  coins -= item.price;
  owned.push(item.id);

  if (item.category === 'pet') currentPet = item.icon;
  if (item.category === 'background') currentBackground = item.id;

  applyBackground();
  saveGame();
  updateCoins();
  renderShop();
}

function useItem(item) {
  if (!owned.includes(item.id)) return;

  if (item.category === 'pet') currentPet = item.icon;
  if (item.category === 'background') currentBackground = item.id;

  applyBackground();
  saveGame();
  renderShop();
}

// =====================================
// ENSIKLOPEDIA - 15 INFORMASI
// =====================================
const encyclopedia = [
  {
    title:'🥚 1. Ovipar (Bertelur)',
    text:'Ovipar adalah cara berkembang biak dengan menghasilkan telur. Embrio berkembang di dalam telur dan memperoleh nutrisi dari kuning telur. Contohnya ayam, bebek, burung, kura-kura, katak, dan sebagian besar ikan.'
  },
  {
    title:'🐄 2. Vivipar (Melahirkan)',
    text:'Vivipar adalah cara berkembang biak dengan melahirkan anak. Pada mamalia, embrio umumnya berkembang di dalam rahim induk dan memperoleh nutrisi dari induknya. Contohnya sapi, kucing, kambing, kelinci, gajah, kuda, dan paus.'
  },
  {
    title:'🐍 3. Ovovivipar',
    text:'Ovovivipar adalah cara berkembang biak ketika telur berkembang di dalam tubuh induk dan menetas sebelum atau saat dikeluarkan. Embrio umumnya memperoleh nutrisi dari kuning telur. Contohnya ikan guppy dan beberapa jenis ular serta hiu.'
  },
  {
    title:'🧬 4. Pembuahan (Fertilisasi)',
    text:'Pembuahan adalah proses peleburan sel sperma dari jantan dengan sel telur atau ovum dari betina. Hasil pembuahan disebut zigot, yang kemudian dapat berkembang menjadi embrio.'
  },
  {
    title:'🔬 5. Zigot dan Embrio',
    text:'Zigot adalah sel pertama yang terbentuk setelah pembuahan. Zigot membelah berkali-kali dan berkembang menjadi embrio. Embrio kemudian tumbuh melalui tahapan perkembangan hingga menjadi individu baru.'
  },
  {
    title:'🥚 6. Bagian dan Fungsi Telur',
    text:'Telur hewan memiliki bagian pelindung dan sumber nutrisi. Pada telur ayam, cangkang membantu melindungi isi telur, putih telur memberi perlindungan tambahan, sedangkan kuning telur menjadi cadangan makanan bagi embrio.'
  },
  {
    title:'🐣 7. Pengeraman Telur',
    text:'Pada beberapa hewan, induk mengerami telur agar suhunya sesuai untuk perkembangan embrio. Ayam dan banyak jenis burung melakukan pengeraman. Tidak semua hewan ovipar mengerami telurnya.'
  },
  {
    title:'🐸 8. Metamorfosis',
    text:'Metamorfosis adalah perubahan bentuk tubuh selama pertumbuhan. Katak mengalami tahap telur, berudu, katak muda, lalu katak dewasa. Kupu-kupu mengalami tahap telur, larva atau ulat, pupa atau kepompong, kemudian imago.'
  },
  {
    title:'🦋 9. Metamorfosis Sempurna',
    text:'Metamorfosis sempurna memiliki empat tahap yang bentuknya berbeda, yaitu telur, larva, pupa, dan imago. Contohnya kupu-kupu, nyamuk, lalat, dan kumbang.'
  },
  {
    title:'🦗 10. Metamorfosis Tidak Sempurna',
    text:'Metamorfosis tidak sempurna tidak memiliki tahap pupa. Perkembangannya melalui telur, nimfa, lalu dewasa. Contohnya belalang, kecoa, dan capung.'
  },
  {
    title:'🐘 11. Ciri-Ciri Mamalia',
    text:'Mamalia merupakan kelompok hewan yang betinanya memiliki kelenjar susu untuk menyusui anak. Sebagian besar mamalia melahirkan, bernapas dengan paru-paru, dan memiliki rambut atau bulu pada tahap tertentu. Platipus dan ekidna merupakan pengecualian karena bertelur.'
  },
  {
    title:'🐟 12. Perkembangbiakan Ikan',
    text:'Banyak ikan berkembang biak dengan bertelur dan melakukan pembuahan di luar tubuh. Namun, cara reproduksi ikan beragam. Ikan guppy, misalnya, melahirkan anak setelah embrio berkembang di dalam telur dalam tubuh induknya.'
  },
  {
    title:'🦈 13. Cara Reproduksi Hiu',
    text:'Cara reproduksi hiu berbeda-beda menurut spesiesnya. Ada hiu yang bertelur, ada yang melahirkan setelah embrio berkembang dengan dukungan induk, dan ada yang embrionya memperoleh nutrisi terutama dari kuning telur. Jadi, tidak semua hiu ovovivipar.'
  },
  {
    title:'🐢 14. Perkembangbiakan Reptil',
    text:'Banyak reptil seperti kura-kura, buaya, dan beberapa jenis ular berkembang biak dengan bertelur. Namun, beberapa jenis ular dan kadal memiliki cara reproduksi berbeda. Cara berkembang biak perlu dilihat berdasarkan spesiesnya.'
  },
  {
    title:'🌱 15. Tujuan Hewan Berkembang Biak',
    text:'Perkembangbiakan memungkinkan hewan menghasilkan keturunan dan menjaga kelangsungan jenisnya. Setiap spesies memiliki strategi reproduksi yang sesuai dengan ciri tubuh dan lingkungannya.'
  }
];

$('openBook').addEventListener('click', openBook);

$('bookBack').addEventListener('click', () => {
  showScreen('homeScreen');
});

function openBook() {
  const unlocked = owned.includes('encyclopedia');

  $('bookStatus').textContent = unlocked
    ? `🔓 Ensiklopedia terbuka! Ada ${encyclopedia.length} materi untuk dipelajari.`
    : '🔒 Ensiklopedia terkunci. Beli seharga 20 koin.';

  $('encyclopediaContent').innerHTML = '';

  if (unlocked) {
    encyclopedia.forEach(entry => {
      const article = document.createElement('article');
      article.className = 'book-entry';

      const title = document.createElement('h3');
      title.textContent = entry.title;

      const paragraph = document.createElement('p');
      paragraph.textContent = entry.text;

      article.append(title, paragraph);
      $('encyclopediaContent').appendChild(article);
    });

  } else {
    const message = document.createElement('p');

    message.textContent =
      'Buka ensiklopedia untuk mempelajari informasi tambahan tentang hewan.';

    const button = document.createElement('button');
    button.className = 'primary';
    button.textContent = 'Beli Ensiklopedia (20 Koin)';

    button.addEventListener('click', () => {
      const item = shopItems.find(i => i.id === 'encyclopedia');

      buyItem(item);

      if (owned.includes('encyclopedia')) {
        openBook();
      }
    });

    $('encyclopediaContent').append(message, button);
  }

  showScreen('bookScreen');
}

// =====================================
// SAAT WEB DIBUKA ULANG, KEMBALI KE MENU
// =====================================
window.addEventListener('beforeunload', saveGame);

showScreen('homeScreen');
