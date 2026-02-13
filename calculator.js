
const brands = [
    { id: 'audi', name: 'Audi', img: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/audi.svg' },
    { id: 'vw', name: 'Volkswagen', img: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/volkswagen.svg' },
    { id: 'skoda', name: 'Skoda', img: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/skoda.svg' },
    { id: 'seat', name: 'Seat', img: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/seat.svg' }
];

const models = {
    'audi': ['A3', 'A4', 'A5', 'A6', 'Q3', 'Q5', 'Q7'],
    'vw': ['Passat', 'Tiguan', 'Golf', 'Jetta', 'Touareg'],
    'skoda': ['Octavia', 'Superb', 'Yeti', 'Kodiaq'],
    'seat': ['Leon', 'Altea', 'Ibiza']
};

let currentStep = 0;
let answers = {};
let app;
let prevBtn;

// Price Logic
const prices = {
    '1.2 TSI': { 'Расход масла (Масложор)': '80 000 - 110 000 ₽', 'Проблемы с цепью ГРМ': '25 000 - 35 000 ₽' },
    '1.4 TSI': { 'Расход масла (Масложор)': '90 000 - 120 000 ₽', 'Проблемы с цепью ГРМ': '28 000 - 38 000 ₽' },
    '1.8 TSI': { 'Расход масла (Масложор)': '110 000 - 145 000 ₽', 'Проблемы с цепью ГРМ': '35 000 - 45 000 ₽' },
    '2.0 TSI': { 'Расход масла (Масложор)': '120 000 - 160 000 ₽', 'Проблемы с цепью ГРМ': '35 000 - 45 000 ₽' },
    '3.0 TFSI': { 'Расход масла (Масложор)': '250 000 - 350 000 ₽', 'Проблемы с цепью ГРМ': '80 000 - 120 000 ₽' },
    'default': { 'Расход масла (Масложор)': 'от 100 000 ₽', 'Проблемы с цепью ГРМ': 'от 30 000 ₽' }
};

function getPriceEstimate() {
    const engine = answers.engine || 'default';
    const problem = answers.problem || 'default';

    // Default fallback
    const enginePrices = prices[engine] || prices['default'];
    return enginePrices[problem] || 'от 15 000 ₽ (Точный расчет после диагностики)';
}

function updateProgressBar() {
    const totalSteps = 6; // 0 to 5
    const progress = ((currentStep + 1) / totalSteps) * 100;
    const bar = document.getElementById('progress-bar');
    if (bar) {
        bar.style.width = `${progress}%`;
    }
}

function renderStep() {
    app.innerHTML = '';
    updateProgressBar();

    // Create a wrapper for animation
    const stepWrapper = document.createElement('div');
    stepWrapper.className = 'fade-in-up';

    const prevBtn = document.getElementById('prev-btn');
    if (prevBtn) {
        prevBtn.style.visibility = currentStep > 0 ? 'visible' : 'hidden'; // Hide on first step
        if (currentStep === 5) prevBtn.style.visibility = 'hidden'; // Hide on contact step? Optional. Let's keep it hidden on final.
    }

    switch (currentStep) {
        case 0: renderBrandStep(stepWrapper); break;
        case 1: renderModelStep(stepWrapper); break;
        case 2: renderYearStep(stepWrapper); break;
        case 3: renderEngineStep(stepWrapper); break;
        case 4: renderProblemStep(stepWrapper); break;
        case 5: renderContactStep(stepWrapper); break;
        default: renderContactStep(stepWrapper);
    }

    app.appendChild(stepWrapper);
}

function renderBrandStep(container) {
    const title = document.createElement('h3');
    title.textContent = "Выберите марку автомобиля:";
    title.className = "quiz-step-title js-title";

    const grid = document.createElement('div');
    grid.className = 'brand-grid';

    brands.forEach(brand => {
        const card = document.createElement('div');
        card.className = `brand-card ${answers.brand === brand.name ? 'selected' : ''}`;
        card.onclick = () => {
            answers.brand = brand.name;
            nextStep();
        };

        card.innerHTML = `
            <img src="${brand.img}" alt="${brand.name}">
            <span>${brand.name}</span>
        `;
        grid.appendChild(card);
    });

    container.appendChild(title);
    container.appendChild(grid);
}

// Icon Mappings
const icons = {
    models: 'fa-car-side',
    years: 'fa-calendar-alt',
    engines: 'fa-tachometer-alt',
    problems: {
        'Расход масла (Масложор)': 'fa-oil-can',
        'Посторонние звуки / Стук': 'fa-stethoscope',
        'Проблемы с цепью ГРМ': 'fa-link',
        'Троит / Неровная работа': 'fa-engine-warning', /* using standard if available or generic */
        'Просто ТО / Диагностика': 'fa-clipboard-check'
    }
};

function renderModelStep(container) {
    const title = document.createElement('h3');
    title.textContent = `Выберите модель ${answers.brand}:`;
    title.className = "js-title";

    const list = document.createElement('div');
    list.className = 'options-list';

    const brandModels = models[brands.find(b => b.name === answers.brand).id] || [];

    brandModels.forEach(model => {
        const item = document.createElement('div');
        item.className = `option-item ${answers.model === model ? 'selected' : ''}`;
        item.onclick = () => {
            answers.model = model;
            document.querySelectorAll('.option-item').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
            setTimeout(nextStep, 300);
        };

        item.innerHTML = `
            <input type="radio" name="model" class="option-radio" ${answers.model === model ? 'checked' : ''}>
            <span>${model}</span>
        `;
        list.appendChild(item);
    });

    container.appendChild(title);
    container.appendChild(list);
}

function renderYearStep(container) {
    const title = document.createElement('h3');
    title.textContent = "Год выпуска:";
    title.className = "js-title";

    const years = ['2008-2011', '2012-2015', '2016-2020', '2021+'];
    const list = document.createElement('div');
    list.className = 'options-list';

    years.forEach(year => {
        const item = document.createElement('div');
        item.className = `option-item ${answers.year === year ? 'selected' : ''}`;
        item.onclick = () => {
            answers.year = year;
            document.querySelectorAll('.option-item').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
            setTimeout(nextStep, 300);
        };

        item.innerHTML = `
            <input type="radio" name="year" class="option-radio" ${answers.year === year ? 'checked' : ''}>
            <span>${year}</span>
        `;
        list.appendChild(item);
    });

    container.appendChild(title);
    container.appendChild(list);
}

function renderEngineStep(container) {
    const title = document.createElement('h3');
    title.textContent = "Объем двигателя:";
    title.className = "js-title";

    const engines = ['1.2 TSI', '1.4 TSI', '1.8 TSI', '2.0 TSI', '3.0 TFSI', 'Другой'];
    const list = document.createElement('div');
    list.className = 'options-list';

    engines.forEach(eng => {
        const item = document.createElement('div');
        item.className = `option-item ${answers.engine === eng ? 'selected' : ''}`;
        item.onclick = () => {
            answers.engine = eng;
            document.querySelectorAll('.option-item').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
            setTimeout(nextStep, 300);
        };

        item.innerHTML = `
            <input type="radio" name="engine" class="option-radio" ${answers.engine === eng ? 'checked' : ''}>
            <span>${eng}</span>
        `;
        list.appendChild(item);
    });

    container.appendChild(title);
    container.appendChild(list);
}

function renderProblemStep(container) {
    const title = document.createElement('h3');
    title.textContent = "Что беспокоит?";
    title.className = "js-title";

    const problems = ['Расход масла (Масложор)', 'Посторонние звуки / Стук', 'Проблемы с цепью ГРМ', 'Троит / Неровная работа', 'Просто ТО / Диагностика'];
    const list = document.createElement('div');
    list.className = 'options-list';

    problems.forEach(prob => {
        const item = document.createElement('div');
        item.className = `option-item ${answers.problem === prob ? 'selected' : ''}`;
        item.onclick = () => {
            answers.problem = prob;
            document.querySelectorAll('.option-item').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
            setTimeout(nextStep, 300);
        };

        item.innerHTML = `
            <input type="radio" name="problem" class="option-radio" ${answers.problem === prob ? 'checked' : ''}>
            <span>${prob}</span>
        `;
        list.appendChild(item);
    });

    container.appendChild(title);
    container.appendChild(list);
}

function nextStep() {
    currentStep++;
    renderStep();
}

function prevStep() {
    if (currentStep > 0) {
        currentStep--;
        renderStep();
    }
}


function renderContactStep(container) {
    const content = document.createElement('div');
    content.className = "js-container-center";

    const priceRange = getPriceEstimate();
    // Extract numbers for animation (simplified logic: just animate the first number found if possible, or simulate 0 to Final)
    // Actually, since it's a range string like '80 000 - 110 000 ₽', sophisticated parsing is needed. 
    // For visual effect, let's just fade nicely or animate the text itself.
    // BUT the prompt said "digits run up".

    content.innerHTML = `
        <div class="price-display">
            <div style="font-size: 0.9rem; color: #86868b; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 2px; font-weight: 600;">Предварительный расчет</div>
            <div class="price-value" id="price-value">0 ₽</div>
        </div>

        <h3 style="margin-bottom: 15px;">Оставьте заявку</h3>
        <p class="js-intro-text">Мастер перезвонит, уточнит детали и зафиксирует стоимость.</p>

        <form id="final-form" onsubmit="submitCalculator(event)" class="js-form-wrapper">
            <div class="js-input-group">
                <input type="text" id="calc-name" placeholder="Ваше имя" class="js-input-field">
            </div>
            <div class="js-input-group">
                <input type="tel" id="calc-phone" placeholder="Телефон *" required class="js-input-field">
            </div>

            <button type="submit" class="js-submit-btn">
                ПОЛУЧИТЬ РАСЧЕТ <i class="fas fa-arrow-right"></i>
            </button>
            <p class="js-terms-text">Нажимая кнопку, вы соглашаетесь с условиями обработки персональных данных</p>
        </form>
    `;

    container.appendChild(content);

    // Animation Logic
    const priceEl = content.querySelector('#price-value');

    // Parse the lowest price number from string for animation target (e.g., "80 000" from "80 000 - ...")
    // This removes non-digit chars to find the first distinct number
    const numbers = priceRange.match(/[\d\s]+/);
    const targetNumberStr = numbers ? numbers[0].replace(/\s/g, '') : '0';
    const targetNumber = parseInt(targetNumberStr, 10);

    // If we fail to parse, just show the string immediately
    if (isNaN(targetNumber) || targetNumber === 0) {
        priceEl.textContent = priceRange;
    } else {
        animateValue(priceEl, 0, targetNumber, 1500, priceRange); // 1.5s duration
    }
}

function animateValue(obj, start, end, duration, finalString) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);

        // Easing (easeOutExpo)
        const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

        const value = Math.floor(easeProgress * (end - start) + start);
        obj.textContent = value.toLocaleString('ru-RU') + ' ₽';

        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            // Restore full string (ranges etc) at the end
            obj.textContent = finalString;
        }
    };
    window.requestAnimationFrame(step);
}

function submitCalculator(e) {
    e.preventDefault();
    const name = document.getElementById('calc-name').value;
    const phone = document.getElementById('calc-phone').value;

    console.log('Calculator Lead:', { ...answers, name, phone });

    app.innerHTML = `
        <div class="js-success-container">
             <i class="fas fa-check-circle js-success-icon"></i>
             <h3>Спасибо!</h3>
             <p>Мы получили вашу заявку. Мастер-консультант уже делает расчет и свяжется с вами в ближайшее время (обычно в течение 10 минут).</p>
        </div>
    `;
    const prevBtn = document.getElementById('prev-btn');
    if (prevBtn) prevBtn.style.visibility = 'hidden';
}

function resetCalculator() {
    currentStep = 0;
    answers = {};
    const prevBtn = document.getElementById('prev-btn');
    if (prevBtn) {
        prevBtn.style.visibility = 'hidden';
    }
    renderStep();
}

function init() {
    app = document.getElementById('calculator-app');
    prevBtn = document.getElementById('prev-btn');

    if (!app) {
        console.error('Calculator app container not found!');
        return;
    }

    // Check if we need to set initial visibility for prevBtn
    if (prevBtn) {
        prevBtn.style.visibility = 'hidden';
        prevBtn.onclick = prevStep;
    }

    renderStep();
}

// Make functions global for inline onclick handlers if needed
window.submitCalculator = submitCalculator;
window.resetCalculator = resetCalculator;

// Init
document.addEventListener('DOMContentLoaded', init);
