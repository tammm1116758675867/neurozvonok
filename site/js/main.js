/**
 * ================================================
 * НейроЗвонок — Главная страница
 * JavaScript
 * ================================================
 *
 * ОГЛАВЛЕНИЕ:
 *
 *  01. Хедер (scroll-эффект)
 *  02. Анимация при скролле (IntersectionObserver)
 *  03. Квиз-калькулятор
 *  04. Аудио-плееры
 *  05. Маска телефона
 *  06. Формы (валидация + honeypot + отправка)
 *  07. Модальное окно (политика)
 *  08. Плавный скролл (якори)
 *
 * ================================================
 */

'use strict';

// ================================================
// 01. ХЕДЕР (scroll-эффект)
// ================================================
// Header scroll
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
});

// ================================================
// 02. АНИМАЦИЯ ПРИ СКРОЛЛЕ
// ================================================
// Animate on scroll
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1, rootMargin: '-50px' });

document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

// ================================================
// 03. КВИЗ-КАЛЬКУЛЯТОР
// ================================================
// Quiz
const quizAnswers = {};
let currentStep = 1;

document.querySelectorAll('.quiz-option').forEach(option => {
    option.addEventListener('click', function() {
        const step = this.closest('.quiz-step');
        const stepNum = parseInt(step.dataset.step);
        
        step.querySelectorAll('.quiz-option').forEach(opt => opt.classList.remove('selected'));
        this.classList.add('selected');
        quizAnswers[`step${stepNum}`] = this.dataset.value;
        
        setTimeout(() => {
            if (stepNum < 5) {
                step.classList.remove('active');
                document.querySelector(`.quiz-step[data-step="${stepNum + 1}"]`).classList.add('active');
                currentStep = stepNum + 1;
                
                const progress = (currentStep / 5) * 100;
                document.getElementById('quizProgressFill').style.width = `${progress}%`;
                document.getElementById('quizStepText').textContent = currentStep === 5 ? 'Готово!' : `Шаг ${currentStep} из 4`;
                document.getElementById('quizPercent').textContent = `${Math.round(progress)}%`;
            }
        }, 400);
    });
});

// ================================================
// 04. АУДИО-ПЛЕЕРЫ
// ================================================
// Audio players - New design
let currentAudio = null;
let currentButton = null;
let currentPlayer = null;

document.querySelectorAll('.play-btn-new').forEach(btn => {
    btn.addEventListener('click', function() {
        const audioId = this.dataset.audio;
        const audio = document.getElementById(audioId);
        const player = this.closest('.case-player-new');
        
        if (currentAudio && currentAudio !== audio) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
            currentButton.classList.remove('playing');
            currentButton.querySelector('.play-icon-new').textContent = '▶';
            currentPlayer.classList.remove('playing');
        }
        
        if (audio.paused) {
            audio.play();
            this.classList.add('playing');
            this.querySelector('.play-icon-new').textContent = '⏸';
            player.classList.add('playing');
            currentAudio = audio;
            currentButton = this;
            currentPlayer = player;
        } else {
            audio.pause();
            this.classList.remove('playing');
            this.querySelector('.play-icon-new').textContent = '▶';
            player.classList.remove('playing');
        }
        
        audio.onended = () => {
            this.classList.remove('playing');
            this.querySelector('.play-icon-new').textContent = '▶';
            player.classList.remove('playing');
        };
    });
});

// ================================================
// 05. МАСКА ТЕЛЕФОНА
// ================================================
// Phone mask
function formatPhone(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 0) {
        if (value[0] === '8') value = '7' + value.slice(1);
        if (value[0] !== '7') value = '7' + value;
    }
    
    let formatted = '+7';
    if (value.length > 1) formatted += ' (' + value.slice(1, 4);
    if (value.length > 4) formatted += ') ' + value.slice(4, 7);
    if (value.length > 7) formatted += '-' + value.slice(7, 9);
    if (value.length > 9) formatted += '-' + value.slice(9, 11);
    
    input.value = formatted;
}

document.querySelectorAll('input[type="tel"]').forEach(input => {
    input.addEventListener('input', () => formatPhone(input));
    input.addEventListener('focus', function() { if (!this.value) this.value = '+7'; });
});

// ================================================
// 06. ФОРМЫ (валидация + honeypot + отправка)
// ================================================
function validatePhone(input) {
    const digits = input.value.replace(/\D/g, '');
    return digits.length === 11 && digits.startsWith('7');
}

function handleFormSubmit(form, phoneId, successId, errorId) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Honeypot check — если скрытое поле заполнено, это бот
        const honeypot = form.querySelector('.hp-field input');
        if (honeypot && honeypot.value) {
            // Тихо "принимаем" чтобы бот думал что прошло
            form.reset();
            return;
        }

        const phoneInput = document.getElementById(phoneId);
        const successEl = successId ? document.getElementById(successId) : null;
        const errorEl = errorId ? document.getElementById(errorId) : null;

        // Скрываем предыдущие сообщения
        if (successEl) successEl.classList.remove('visible');
        if (errorEl) errorEl.classList.remove('visible');

        // Валидация телефона
        if (!validatePhone(phoneInput)) {
            phoneInput.style.borderColor = '#EF4444';
            phoneInput.style.boxShadow = '0 0 0 4px rgba(239, 68, 68, 0.15)';
            if (errorEl) errorEl.classList.add('visible');
            setTimeout(() => {
                phoneInput.style.borderColor = '';
                phoneInput.style.boxShadow = '';
                if (errorEl) errorEl.classList.remove('visible');
            }, 3000);
            return;
        }

        // Блокируем кнопку от повторной отправки
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Отправляем...';
        btn.style.opacity = '0.7';

        // TODO: Здесь подключить реальный backend
        // fetch('/api/lead', { method: 'POST', body: JSON.stringify({...}) })
        
        setTimeout(() => {
            if (successEl) successEl.classList.add('visible');
            form.reset();
            
            // Возвращаем кнопку через 5 секунд
            setTimeout(() => {
                btn.disabled = false;
                btn.textContent = originalText;
                btn.style.opacity = '';
                if (successEl) successEl.classList.remove('visible');
            }, 5000);
        }, 600);
    });
}

// Инициализация всех форм
const heroForm = document.getElementById('heroForm');
if (heroForm) handleFormSubmit(heroForm, 'heroPhone', 'heroSuccess', 'heroError');

const quizForm = document.getElementById('quizForm');
if (quizForm) handleFormSubmit(quizForm, 'quizPhone', 'quizSuccess', null);

const ctaForm = document.getElementById('ctaForm');
if (ctaForm) handleFormSubmit(ctaForm, 'ctaPhone', 'ctaSuccess', null);

// ================================================
// 07. МОДАЛЬНОЕ ОКНО (политика)
// ================================================
// Modal
const modal = document.getElementById('privacyModal');
document.querySelectorAll('a[href="#privacy"]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        modal.classList.add('active');
    });
});
document.getElementById('modalClose').addEventListener('click', () => modal.classList.remove('active'));
modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });

// ================================================
// 08. ПЛАВНЫЙ СКРОЛЛ (якори)
// ================================================
// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href !== '#privacy') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

