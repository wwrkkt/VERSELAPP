// =============================================
// НАСТРОЙКИ TELEGRAM
// Замените значения ниже на свои:
// 1. BOT_TOKEN — токен вашего Telegram-бота (получить у @BotFather)
// 2. CHAT_ID — ID чата/группы, куда бот будет отправлять сообщения
// =============================================
const TELEGRAM_BOT_TOKEN = 'YOUR_BOT_TOKEN_HERE';
const TELEGRAM_CHAT_ID = 'YOUR_CHAT_ID_HERE';

const TELEGRAM_API = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('feedbackForm');
  const statusEl = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Сброс статуса
    statusEl.className = 'form-status';
    statusEl.style.display = 'none';
    statusEl.textContent = '';

    // Сбор данных формы
    const name = form.querySelector('#name').value.trim();
    const email = form.querySelector('#email').value.trim();
    const phone = form.querySelector('#phone').value.trim();
    const subject = form.querySelector('#subject').value;
    const message = form.querySelector('#message').value.trim();

    // Валидация
    if (!name || !email || !message) {
      showStatus('error', 'Пожалуйста, заполните все обязательные поля.');
      return;
    }

    if (!isValidEmail(email)) {
      showStatus('error', 'Пожалуйста, введите корректный email-адрес.');
      return;
    }

    // Формируем текст сообщения для Telegram
    const subjectLabels = {
      general: 'Общий вопрос',
      order: 'Вопрос о заказе',
      quality: 'Качество продукции',
      cooperation: 'Сотрудничество',
      other: 'Другое',
    };

    const text =
      `📩 *Новое сообщение с сайта*\n\n` +
      `👤 *Имя:* ${escapeMarkdown(name)}\n` +
      `📧 *Email:* ${escapeMarkdown(email)}\n` +
      (phone ? `📱 *Телефон:* ${escapeMarkdown(phone)}\n` : '') +
      `📋 *Тема:* ${subjectLabels[subject] || subject}\n\n` +
      `💬 *Сообщение:*\n${escapeMarkdown(message)}`;

    // Блокируем кнопку
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
      // Отправка через GET
      const getUrl = new URL(TELEGRAM_API);
      getUrl.searchParams.append('chat_id', TELEGRAM_CHAT_ID);
      getUrl.searchParams.append('text', text);
      getUrl.searchParams.append('parse_mode', 'Markdown');

      let response = await fetch(getUrl.toString());
      let result = await response.json();

      // Если GET не сработал — пробуем POST
      if (!result.ok) {
        response = await fetch(TELEGRAM_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: text,
            parse_mode: 'Markdown',
          }),
        });
        result = await response.json();
      }

      if (result.ok) {
        showStatus('success', 'Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.');
        form.reset();
      } else {
        throw new Error(result.description || 'Ошибка отправки');
      }
    } catch (error) {
      showStatus(
        'error',
        'Не удалось отправить сообщение. Пожалуйста, попробуйте позже или свяжитесь с нами другим способом.'
      );
      console.error('Telegram API error:', error);
    } finally {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }
  });

  function showStatus(type, message) {
    statusEl.className = `form-status ${type}`;
    statusEl.style.display = 'block';
    statusEl.textContent = message;
    statusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function escapeMarkdown(text) {
    return text.replace(/([_*\[\]()~`>#+\-=|{}.!])/g, '\\$1');
  }
});
