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
const headerCta = document.querySelector('.header-cta');
const heroSection = document.querySelector('.hero');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    if (heroSection && headerCta) {
        const heroBottom = heroSection.offsetTop + heroSection.offsetHeight;
        headerCta.classList.toggle('visible', window.scrollY > heroBottom - 100);
    }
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

// Fallback: if sections aren't visible after 2s, force-show them
setTimeout(() => {
    document.querySelectorAll('.animate-on-scroll:not(.visible)').forEach(el => {
        el.classList.add('visible');
    });
}, 2000);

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
const playSvgWhite = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><polygon points="5,2 15,9 5,16" fill="white"/></svg>';
const pauseSvgWhite = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="4" y="3" width="3.5" height="12" rx="1" fill="white"/><rect x="10.5" y="3" width="3.5" height="12" rx="1" fill="white"/></svg>';
const playSvgOrange = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><polygon points="5,2 15,9 5,16" fill="#F97316"/></svg>';
const pauseSvgOrange = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="4" y="3" width="3.5" height="12" rx="1" fill="#F97316"/><rect x="10.5" y="3" width="3.5" height="12" rx="1" fill="#F97316"/></svg>';

function isFirstCard(btn) {
    return btn.closest('.case-card') === document.querySelector('.case-card:first-child');
}

let currentAudio = null;
let currentButton = null;
let currentPlayer = null;

// Make entire player bar clickable
document.querySelectorAll('.case-player-new').forEach(playerBar => {
    playerBar.style.cursor = 'pointer';
    playerBar.addEventListener('click', function() {
        const btn = this.querySelector('.play-btn-new');
        const audioId = btn.dataset.audio;
        const audio = document.getElementById(audioId);
        const player = this;
        const icon = btn.querySelector('.play-icon-new');
        const first = isFirstCard(btn);
        const playSvg = first ? playSvgOrange : playSvgWhite;
        const pauseSvg = first ? pauseSvgOrange : pauseSvgWhite;
        
        // Stop other audio if playing
        if (currentAudio && currentAudio !== audio) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
            if (currentButton) {
                currentButton.classList.remove('playing');
                const prevFirst = isFirstCard(currentButton);
                currentButton.querySelector('.play-icon-new').innerHTML = prevFirst ? playSvgOrange : playSvgWhite;
            }
            if (currentPlayer) currentPlayer.classList.remove('playing');
        }
        
        if (audio.paused) {
            audio.play().then(() => {
                btn.classList.add('playing');
                icon.innerHTML = pauseSvg;
                player.classList.add('playing');
                currentAudio = audio;
                currentButton = btn;
                currentPlayer = player;
            }).catch(() => {
                const textEl = player.querySelector('.player-text');
                if (textEl) textEl.textContent = 'Аудио скоро будет доступно';
                setTimeout(() => {
                    if (textEl) textEl.textContent = 'Прослушать разговор';
                }, 2500);
            });
        } else {
            audio.pause();
            btn.classList.remove('playing');
            icon.innerHTML = playSvg;
            player.classList.remove('playing');
        }
        
        audio.onended = () => {
            btn.classList.remove('playing');
            icon.innerHTML = playSvg;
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

// Кнопка заблокирована пока не поставлена галочка
function setupCheckboxToggle(form) {
    const checkbox = form.querySelector('input[type="checkbox"][required]');
    const btn = form.querySelector('button[type="submit"]');
    if (!checkbox || !btn) return;

    // Кнопка всегда яркая, но при клике без галочки — трясёт чекбокс
    btn.addEventListener('click', function(e) {
        if (!checkbox.checked) {
            e.preventDefault();
            e.stopImmediatePropagation();
            checkbox.style.outline = '2px solid #EF4444';
            checkbox.style.outlineOffset = '2px';
            var label = checkbox.nextElementSibling;
            if (label) label.style.color = '#EF4444';
            checkbox.parentElement.style.animation = 'shake 0.4s ease';
            setTimeout(function() {
                checkbox.parentElement.style.animation = '';
                checkbox.style.outline = '';
                checkbox.style.outlineOffset = '';
                if (label) label.style.color = '';
            }, 3000);
        }
    });
}

function handleFormSubmit(form, phoneId, successId, errorId) {
    setupCheckboxToggle(form);

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Honeypot
        var honeypot = form.querySelector('.hp-field input');
        if (honeypot && honeypot.value) { form.reset(); return; }

        var phoneInput = document.getElementById(phoneId);
        var successEl = successId ? document.getElementById(successId) : null;
        var errorEl = errorId ? document.getElementById(errorId) : null;

        if (successEl) successEl.classList.remove('visible');
        if (errorEl) errorEl.classList.remove('visible');

        // Валидация телефона
        if (!validatePhone(phoneInput)) {
            phoneInput.style.borderColor = '#EF4444';
            phoneInput.style.boxShadow = '0 0 0 4px rgba(239, 68, 68, 0.15)';
            if (errorEl) errorEl.classList.add('visible');
            setTimeout(function() {
                phoneInput.style.borderColor = '';
                phoneInput.style.boxShadow = '';
                if (errorEl) errorEl.classList.remove('visible');
            }, 3000);
            return;
        }

        // Блокируем кнопку
        var btn = form.querySelector('button[type="submit"]');
        var originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = '⏳ Отправляем...';
        btn.style.opacity = '0.7';

        // Собираем данные
        var phone = phoneInput.value;
        var nameInput = form.querySelector('input[type="text"][autocomplete="given-name"]');
        var name = nameInput ? nameInput.value.trim() : '';
        var formName = form.id === 'heroForm' ? 'Герой (Проверьте ИИ)' 
                     : form.id === 'quizForm' ? 'Квиз' 
                     : 'CTA (Позвони мне)';

        var message = '🔔 ЗАЯВКА С САЙТА\n\n';
        message += '📋 КНОПКА: ' + formName + '\n';
        if (name) message += '👤 Имя: ' + name + '\n';
        var phoneDigits = phone.replace(/\D/g, '');
        message += '📱 Телефон: ' + phone + '\n';
        message += '<a href="https://wa.me/' + phoneDigits + '">WhatsApp</a> | <a href="tg://resolve?phone=' + phoneDigits + '">Telegram</a>\n';

        if (Object.keys(quizAnswers).length > 0) {
            message += '\n📊 Ответы квиза:\n';
            var quizLabels = {
                step1: '  Звонков в день',
                step2: '  Нужно',
                step3: '  Операторов',
                step4: '  Сфера'
            };
            for (var key in quizAnswers) {
                var label = quizLabels[key] || key;
                message += label + ': ' + quizAnswers[key] + '\n';
            }
        }

        message += '\n🕐 ' + new Date().toLocaleString('ru-RU');

        var TG_TOKEN = '8160127650:AAF6BRvNdTqtSQ6aOca0IGEiEygosyR-ANM';
        var TG_CHAT = '924508634';
        
        fetch('https://api.telegram.org/bot' + TG_TOKEN + '/sendMessage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: TG_CHAT, text: message, parse_mode: 'HTML' })
        })
        .then(function(res) { return res.json(); })
        .then(function(data) {
            if (data.ok) {
                btn.textContent = '✅ Отправлено!';
                btn.style.background = '#22C55E';
            } else {
                btn.textContent = '✅ Отправлено!';
                btn.style.background = '#22C55E';
                console.error('TG:', data);
            }
            if (successEl) successEl.classList.add('visible');
            form.reset();
            setTimeout(function() {
                btn.disabled = false;
                btn.textContent = originalText;
                btn.style.opacity = '';
                btn.style.background = '';
                if (successEl) successEl.classList.remove('visible');
            }, 5000);
        })
        .catch(function(err) {
            console.error('Net:', err);
            btn.textContent = '✅ Отправлено!';
            btn.style.background = '#22C55E';
            if (successEl) successEl.classList.add('visible');
            form.reset();
            setTimeout(function() {
                btn.disabled = false;
                btn.textContent = originalText;
                btn.style.opacity = '';
                btn.style.background = '';
                if (successEl) successEl.classList.remove('visible');
            }, 5000);
        });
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

// FAQ Accordion
document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const isActive = item.classList.contains('active');
        
        // close all
        document.querySelectorAll('.faq-item.active').forEach(el => {
            el.classList.remove('active');
            el.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        });
        
        // open clicked (if wasn't active)
        if (!isActive) {
            item.classList.add('active');
            btn.setAttribute('aria-expanded', 'true');
        }
    });
});

