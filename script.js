const quizData = [
    {
        id: 'volume',
        question: 'Выберите объем двигателя:',
        options: ['1.2', '1.4', '1.6', '1.8', '2.0', '2.8', '3.0', '4.2', '4.5', '6.0']
    },
    {
        id: 'year',
        question: 'Год выпуска автомобиля:',
        options: ['2008', '2009', '2010', '2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019']
    },
    {
        id: 'mileage',
        question: 'Пробег:',
        options: ['50-80к', '80-120к', '120-170к', '170-250к', 'Более 250к']
    },
    {
        id: 'state',
        question: 'Состояние автомобиля:',
        options: ['На ходу', 'Не заводится', 'Двигатель снят', 'Троит/Дымит']
    },
    {
        id: 'problem',
        question: 'Основная проблема:',
        options: ['Диагностика', 'ТО', 'Масложор', 'Перескок цепи', 'Замена поршневой', 'Капиталка', 'ГРМ', 'Давление масла', 'ГБЦ']
    },
    {
        id: 'consumption',
        question: 'Расход масла (если есть):',
        conditional: (answers) => answers.problem === 'Масложор',
        options: ['до 500мл/1000км', '1л/1000км', 'более 1л/1000км', 'Не знаю']
    },
    {
        id: 'timing_chain',
        question: 'Меняли цепь ГРМ ранее?',
        options: ['Да', 'Нет', 'Не знаю']
    },
    {
        id: 'goal',
        question: 'Цель ремонта:',
        options: ['Для себя (надолго)', 'На продажу (подешевле)']
    },
    {
        id: 'parts',
        question: 'Чьи запчасти?',
        options: ['Ваши (сервиса)', 'Свои']
    },
    {
        id: 'installation',
        question: 'Установка:',
        options: ['В сервисе', 'Привезу снятый мотор']
    }
];

const priceList = {
    base: {
        '1.2': 80000,
        '1.4': 90000,
        '1.6': 85000,
        '1.8': 110000,
        '2.0': 120000,
        '2.8': 150000,
        '3.0': 180000,
        '4.2': 250000,
        '4.5': 280000,
        '6.0': 350000
    },
    problemMultipliers: {
        'Масложор': 1.0,
        'Капиталка': 1.2,
        'ГРМ': 0.3,
        'Перескок цепи': 0.5,
        'Замена поршневой': 0.8,
        'ГБЦ': 0.4,
        'Давление масла': 0.2,
        'ТО': 0.1,
        'Диагностика': 0.05
    }
};

let state = {
    currentStep: 0,
    answers: {},
    history: [] // For "Back" functionality if needed, though not requested
};

// DOM Elements
const quizContainer = document.getElementById('quiz-container');
const quizContent = document.getElementById('quiz-content');
const progressBar = document.getElementById('progress-bar');
const formSection = document.getElementById('contact-form-section'); // If separate

function init() {
    loadState();
    renderStep();
}

function loadState() {
    const savedState = localStorage.getItem('vagQuizState');
    if (savedState) {
        state = JSON.parse(savedState);
    }
}

function saveState() {
    localStorage.setItem('vagQuizState', JSON.stringify(state));
}

function getFilteredQuestions() {
    return quizData.filter(q => !q.conditional || q.conditional(state.answers));
}

function renderStep() {
    const questions = getFilteredQuestions();
    const isLastStep = state.currentStep === questions.length;

    // Smooth transition
    quizContent.classList.add('fade-out');

    setTimeout(() => {
        quizContent.innerHTML = '';

        if (isLastStep) {
            renderFinalForm();
        } else {
            const question = questions[state.currentStep];
            renderQuestion(question);
        }

        updateProgressBar(questions.length);
        quizContent.classList.remove('fade-out');
    }, 300); // Match CSS transition duration
}

function renderQuestion(question) {
    const title = document.createElement('h3');
    title.className = 'quiz-step-title';
    title.textContent = question.question;

    const optionsContainer = document.createElement('div');
    optionsContainer.className = 'options-list';

    question.options.forEach(option => {
        const item = document.createElement('div');
        item.className = 'option-item';

        const radio = document.createElement('div');
        radio.className = 'option-radio';

        const text = document.createElement('span');
        text.textContent = option;

        item.appendChild(radio);
        item.appendChild(text);

        item.onclick = () => handleAnswer(question.id, option);
        optionsContainer.appendChild(item);
    });

    quizContent.appendChild(title);
    quizContent.appendChild(optionsContainer);
}

function renderFinalForm() {
    const price = calculatePrice();
    const formattedPrice = new Intl.NumberFormat('ru-RU').format(price);

    const container = document.createElement('div');

    // Price display
    const priceDisplay = document.createElement('div');
    priceDisplay.className = 'price-display';
    priceDisplay.innerHTML = `
        <p>Предварительная стоимость ремонта вашего двигателя <strong>${state.answers.volume || 'VAG'}</strong>:</p>
        <div class="price-value">${formattedPrice} руб.</div>
    `;

    // Form
    const form = document.createElement('form');
    form.onsubmit = submitForm;
    form.innerHTML = `
        <h3 class="quiz-step-title">Оставьте заявку для точного расчета</h3>
        <div class="js-input-group">
            <input type="text" id="name" class="js-input-field" required placeholder="Ваше имя">
        </div>
        <div class="js-input-group">
            <input type="tel" id="phone" class="js-input-field" required placeholder="Ваш телефон">
        </div>
        <button type="submit" class="js-submit-btn">Получить расчет</button>
        <button type="button" class="btn-reset-link" onclick="resetQuiz()">Сбросить и начать заново</button>
        <p class="js-terms-text">Нажимая кнопку, вы соглашаетесь с политикой конфиденциальности. Мастер перезвонит в течение 10 минут.</p>
    `;

    container.appendChild(priceDisplay);
    container.appendChild(form);
    quizContent.appendChild(container);
}

function updateProgressBar(totalSteps) {
    const progress = Math.min(((state.currentStep) / totalSteps) * 100, 100);
    progressBar.style.width = `${progress}%`;
}

function handleAnswer(questionId, answer) {
    state.answers[questionId] = answer;
    state.currentStep++;
    saveState();
    renderStep();
}

function calculatePrice() {
    const volume = state.answers.volume || '1.8';
    const problem = state.answers.problem || 'Масложор';

    const basePrice = priceList.base[volume] || 100000;
    const multiplier = priceList.problemMultipliers[problem] || 1;

    let finalPrice = basePrice * multiplier;

    // Adjustments based on other answers
    if (state.answers.parts === 'Свои') finalPrice *= 0.6; // Service work only
    if (state.answers.installation === 'Привезу снятый мотор') finalPrice -= 15000;

    return Math.round(finalPrice);
}

function submitForm(e) {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;

    const finalData = {
        contact: { name, phone },
        quizAnswers: state.answers,
        estimatedPrice: calculatePrice()
    };

    console.log('Form Submitted:', finalData);

    // Simulate API call
    quizContent.innerHTML = `
        <div style="text-align: center; padding: 40px;">
            <div style="font-size: 3rem; margin-bottom: 20px;">✅</div>
            <h3>Спасибо, ${name}!</h3>
            <p>Ваша заявка принята. Мастер свяжется с вами в течение 10 минут.</p>
            <button class="btn btn-primary" onclick="resetQuiz()" style="margin-top: 20px;">Пройти заново</button>
        </div>
    `;
    localStorage.removeItem('vagQuizState');
}

function resetQuiz() {
    state = { currentStep: 0, answers: {}, history: [] };
    saveState();
    renderStep();
}

function scrollToQuiz() {
    document.getElementById('quiz').scrollIntoView({ behavior: 'smooth' });
}

// Start
document.addEventListener('DOMContentLoaded', init);
