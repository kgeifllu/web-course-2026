// Сколько цифр в загаданном числе (от 1 до 10).
const DIGITS_COUNT = 4;

// Состояние игры
let secretNumber = '';
let history = []; // { guess: '1234', bulls: 1, cows: 2 }
let attempts = 0;
let gameOver = false;

// Ссылки на DOM-элементы
const input = document.getElementById('guess-input');
const checkBtn = document.getElementById('check-btn');
const newGameBtn = document.getElementById('new-game-btn');
const errorMsg = document.getElementById('error-msg');
const winMsg = document.getElementById('win-msg');
const attemptsCount = document.getElementById('attempts-count');
const historyList = document.getElementById('history-list');
const rules = document.querySelector('.rules');

// Генерирует случайное число из DIGITS_COUNT неповторяющихся цифр (в виде строки)
function generateSecretNumber() {
  const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

  // Перемешиваем массив цифр (алгоритм Фишера-Йейтса)
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }

  // Первая цифра не должна быть 0
  if (digits[0] === '0') {
    [digits[0], digits[1]] = [digits[1], digits[0]];
  }

  return digits.slice(0, DIGITS_COUNT).join('');
}

// Проверяет корректность ввода игрока. Возвращает строку с ошибкой или null, если всё в порядке
function validateGuess(guess) {
  if (!/^\d+$/.test(guess) || guess.length !== DIGITS_COUNT) {
    return `Нужно ввести только цифры, их количество: ${DIGITS_COUNT}.`;
  }

  const uniqueDigits = new Set(guess.split(''));
  if (uniqueDigits.size !== DIGITS_COUNT) {
    return 'Все цифры должны быть разными.';
  }

  return null;
}

// Считает быков (совпадение цифры и позиции) и коров (цифра есть, но не на своём месте)
function countBullsAndCows(secret, guess) {
  let bulls = 0;
  let cows = 0;

  for (let i = 0; i < secret.length; i++) {
    if (guess[i] === secret[i]) {
      bulls++;
    } else if (secret.includes(guess[i])) {
      cows++;
    }
  }

  return { bulls, cows };
}

// Отрисовка истории попыток на основе массива history
function render() {
  historyList.innerHTML = '';

  history.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'history-item';

    const guessSpan = document.createElement('span');
    guessSpan.className = 'guess';
    guessSpan.textContent = entry.guess;

    const resultSpan = document.createElement('span');
    resultSpan.textContent = `${entry.bulls} ${declineBulls(entry.bulls)}, ${entry.cows} ${declineCows(entry.cows)}`;

    li.appendChild(guessSpan);
    li.appendChild(resultSpan);
    historyList.appendChild(li);
  });

  attemptsCount.textContent = attempts;
}

// Склонение слова "бык" под число
function declineBulls(n) {
  if (n === 1) return 'бык';
  if (n >= 2 && n <= 4) return 'быка';
  return 'быков';
}

// Склонение слова "корова" под число
function declineCows(n) {
  if (n === 1) return 'корова';
  if (n >= 2 && n <= 4) return 'коровы';
  return 'коров';
}

// Обработка одной попытки
function handleGuess() {
  if (gameOver) return;

  const guess = input.value.trim();
  const error = validateGuess(guess);

  if (error) {
    errorMsg.textContent = error;
    errorMsg.classList.remove('hidden');
    return;
  }

  errorMsg.classList.add('hidden');

  const { bulls, cows } = countBullsAndCows(secretNumber, guess);
  attempts++;
  history.push({ guess, bulls, cows });

  if (bulls === DIGITS_COUNT) {
    gameOver = true;
    winMsg.textContent = `Победа! Угадано за ${attempts} ${declineAttempts(attempts)}.`;
    winMsg.classList.remove('hidden');
    input.disabled = true;
    checkBtn.disabled = true;
  }

  input.value = '';
  render();
}

// Склонение слова "попытка" под число
function declineAttempts(n) {
  const lastDigit = n % 10;
  const lastTwo = n % 100;

  if (lastTwo >= 11 && lastTwo <= 14) return 'попыток';
  if (lastDigit === 1) return 'попытку';
  if (lastDigit >= 2 && lastDigit <= 4) return 'попытки';
  return 'попыток';
}

// Сброс игры
function startNewGame() {
  secretNumber = generateSecretNumber();
  history = [];
  attempts = 0;
  gameOver = false;

  // Подстраиваем страницу под количество цифр
  input.maxLength = DIGITS_COUNT;
  input.placeholder = 'Например: ' + '1234567890'.slice(0, DIGITS_COUNT);
  rules.textContent = `Загадано число из ${DIGITS_COUNT} неповторяющихся цифр. Угадай его за минимум попыток.`;

  input.value = '';
  input.disabled = false;
  checkBtn.disabled = false;
  errorMsg.classList.add('hidden');
  winMsg.classList.add('hidden');

  render();
}

// Обработчики событий
checkBtn.addEventListener('click', handleGuess);

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    handleGuess();
  }
});

newGameBtn.addEventListener('click', startNewGame);

// Запуск игры при загрузке страницы
startNewGame();
