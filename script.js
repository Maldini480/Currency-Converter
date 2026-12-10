const codes = ['USD','EUR','KGS','RUB','KZT','CNY','GBP','TRY'];
const $ = id => document.getElementById(id);
const countries = { USD:'us', EUR:'eu', KGS:'kg', RUB:'ru', KZT:'kz', CNY:'cn', GBP:'gb', TRY:'tr' };
const flag = code => `https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/${countries[code]}.svg`;
// запасные курсы к доллару на 9 декабря 2026, если интернет или API недоступны
let rates = { USD:1, EUR:0.920685, KGS:87.462493, RUB:83.544288, KZT:465.420867, CNY:6.684937, GBP:0.768903, TRY:51.078728 };

for (const code of codes) {
  $('from').add(new Option(code, code));
  $('to').add(new Option(code, code));
}
$('from').value = 'USD';
$('to').value = 'KGS';

const format = (n, digits) => n.toLocaleString('ru-RU', { maximumFractionDigits: digits });

function convert() {
  $('from-flag').src = flag($('from').value);
  $('to-flag').src = flag($('to').value);

  const rate = rates[$('to').value] / rates[$('from').value];
  const amount = Math.max(0, Number($('amount').value));
  $('result').value = format(amount * rate, 2);
  $('rate').textContent = `1 ${$('from').value} = ${format(rate, 4)} ${$('to').value}`;
  showAll(amount);
}

// сумма сразу в остальных валютах; нажатие на строку выбирает валюту
function showAll(amount) {
  $('all').innerHTML = '';
  for (const code of codes) {
    if (code === $('from').value) continue;
    const value = amount * rates[code] / rates[$('from').value];
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.innerHTML = `<img class="flag" src="${flag(code)}" alt=""> ${code} <span>${format(value, 2)}</span>`;
    button.addEventListener('click', () => { $('to').value = code; convert(); });
    item.append(button);
    $('all').append(item);
  }
}

async function loadRates() {
  convert(); // сразу показываем результат

  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await response.json();
    if (data.result !== 'success') throw new Error('API error');
    rates = data.rates;
    const date = new Date(data.time_last_update_unix * 1000);
    $('date').textContent = 'Курс на ' + date.toLocaleDateString('ru-RU');
    convert();
  } catch (error) {
    $('date').textContent = 'Сохранённый курс на 09.12.2026 (свежий не загрузился)';
  }
}

$('amount').addEventListener('input', convert);
$('from').addEventListener('change', convert);
$('to').addEventListener('change', convert);
$('swap').addEventListener('click', () => {
  [$('from').value, $('to').value] = [$('to').value, $('from').value];
  convert();
});
document.querySelectorAll('.chips button').forEach(button =>
  button.addEventListener('click', () => { $('amount').value = button.textContent; convert(); }));

loadRates();
