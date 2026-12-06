
'use strict';

/* ============================================================
   1. MODEL — МОДЕЛЬ
   Хранит данные и отвечает за взаимодействие с API.
   ============================================================ */

class Model {
  constructor() {
    this.API_URL = 'https://jsonplaceholder.typicode.com/posts';
    this.LIMIT = 10;
    this.MAX_POSTS = 100;

    this.posts = [];
    this.isLoading = false;
    this.hasMore = true;
    this.requestedStarts = new Set();
    this.searchQuery = '';
  }

  // Можно ли сейчас загружать следующую порцию?
  canLoadMore() {
    return !this.isLoading && this.hasMore;
  }

  // Загрузка следующей порции постов
  async loadPosts() {
    if (!this.canLoadMore()) return;

    const start = this.posts.length;

    // Не допускаем повторного запроса одной и той же порции
    if (this.requestedStarts.has(start)) return;

    this.isLoading = true;
    this.requestedStarts.add(start);

    try {
      const url = `${this.API_URL}?_start=${start}&_limit=${this.LIMIT}`;

      const response = await fetch(url);

      if (!response.ok) {
        const httpError = new Error(`HTTP ${response.status}`);
        httpError.status = response.status;
        throw httpError;
      }

      const newPosts = await response.json();

      // Добавляем полученные посты в общий массив
      this.posts.push(...newPosts);

      // Проверяем, закончились ли посты
      if (
        newPosts.length < this.LIMIT ||
        this.posts.length >= this.MAX_POSTS
      ) {
        this.hasMore = false;
      }

      return newPosts;

    } catch (error) {
      // Разрешаем повторить неудачный запрос
      this.requestedStarts.delete(start);
      throw error;

    } finally {
      this.isLoading = false;
    }
  }

  // Изменение поискового запроса
  setSearchQuery(query) {
    this.searchQuery = query.trim().toLowerCase();
  }

  // Получение постов с учётом поиска
  getVisiblePosts() {
    return this.posts.filter((post) =>
      post.title.toLowerCase().includes(this.searchQuery)
    );
  }
}


/* ============================================================
   2. VIEW — ПРЕДСТАВЛЕНИЕ
   Отвечает за отображение данных на странице.
   ============================================================ */

class View {
  constructor() {
    // Получаем элементы HTML
    this.postsEl = document.getElementById('posts');
    this.counterEl = document.getElementById('counter');
    this.loaderEl = document.getElementById('loader');
    this.endEl = document.getElementById('end');
    this.emptyEl = document.getElementById('empty');

    this.errorEl = document.getElementById('error');
    this.errorTextEl = document.getElementById('error-text');

    this.searchInput = document.getElementById('search-input');
    this.retryBtn = document.getElementById('retry-btn');
    this.sentinelEl = document.getElementById('sentinel');
  }

  // Создание карточки одного поста
  createPostCard(post) {
    const card = document.createElement('article');
    card.className = 'post';

    const meta = document.createElement('p');
    meta.className = 'post__meta';

    const idEl = document.createElement('span');
    idEl.textContent = `Пост #${post.id}`;

    const userEl = document.createElement('span');
    userEl.textContent = `Автор: userId ${post.userId}`;

    meta.append(idEl, userEl);

    const title = document.createElement('h2');
    title.className = 'post__title';
    title.textContent = post.title;

    const body = document.createElement('p');
    body.className = 'post__body';
    body.textContent = post.body;

    card.append(meta, title, body);

    return card;
  }

  // Отрисовка списка постов
  renderPosts(posts, searchQuery, totalLoaded) {
    const fragment = document.createDocumentFragment();

    posts.forEach((post) => {
      fragment.append(this.createPostCard(post));
    });

    this.postsEl.replaceChildren(fragment);

    // Показываем сообщение, если ничего не найдено
    this.emptyEl.hidden = !(searchQuery && posts.length === 0);

    // Обновляем счётчик
    this.counterEl.textContent = searchQuery
      ? `Найдено: ${posts.length} из ${totalLoaded} загруженных`
      : `Загружено постов: ${totalLoaded}`;
  }

  // Показать индикатор загрузки
  showLoader() {
    this.loaderEl.hidden = false;
  }

  // Скрыть индикатор загрузки
  hideLoader() {
    this.loaderEl.hidden = true;
  }

  // Показать ошибку
  showError(message) {
    this.errorTextEl.textContent = message;
    this.errorEl.hidden = false;
  }

  // Скрыть ошибку
  hideError() {
    this.errorEl.hidden = true;
  }

  // Сообщение о том, что посты закончились
  showEnd() {
    this.endEl.hidden = false;
  }
}


/* ============================================================
   3. CONTROLLER — КОНТРОЛЛЕР
   Связывает Model и View, обрабатывает действия пользователя.
   ============================================================ */

class Controller {
  constructor(model, view) {
    this.model = model;
    this.view = view;

    this.SEARCH_DELAY = 300;
    this.searchTimer = null;

    // Создаём наблюдатель для бесконечной прокрутки
    this.observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        // Во время поиска новые посты не загружаем
        if (this.model.searchQuery) return;

        if (entry.isIntersecting) {
          this.loadPosts();
        }
      },
      {
        rootMargin: '0px 0px 200px 0px',
      }
    );

    this.init();
  }

  // Настройка обработчиков событий и запуск приложения
  init() {
    // Кнопка повторной загрузки
    this.view.retryBtn.addEventListener('click', () => {
      this.loadPosts();
    });

    // Поиск с дебаунсом
    this.view.searchInput.addEventListener('input', () => {
      this.handleSearch();
    });

    // Начинаем следить за элементом внизу страницы
    this.observer.observe(this.view.sentinelEl);
  }

  // Загрузка постов и обновление страницы
  async loadPosts() {
    if (!this.model.canLoadMore()) return;

    this.view.showLoader();
    this.view.hideError();

    try {
      await this.model.loadPosts();

      this.updateView();
      this.updateStatus();

    } catch (error) {
      console.error('Ошибка загрузки постов:', error);
      this.view.showError(this.getErrorMessage(error));

    } finally {
      this.view.hideLoader();
    }
  }

  // Обновление отображения на основе данных модели
  updateView() {
    const visiblePosts = this.model.getVisiblePosts();

    this.view.renderPosts(
      visiblePosts,
      this.model.searchQuery,
      this.model.posts.length
    );
  }

  // Обработка поискового запроса
  handleSearch() {
    clearTimeout(this.searchTimer);

    this.searchTimer = setTimeout(() => {
      const query = this.view.searchInput.value;

      this.model.setSearchQuery(query);

      this.updateView();

      // Если поиск очищен, снова проверяем возможность загрузки
      if (!this.model.searchQuery && this.model.hasMore) {
        this.updateStatus();
      }
    }, this.SEARCH_DELAY);
  }

  // Обновление состояния бесконечной прокрутки
  updateStatus() {
    if (!this.model.hasMore) {
      this.view.showEnd();
      this.observer.disconnect();
      return;
    }

    // Повторно проверяем видимость элемента-сторожа
    this.observer.unobserve(this.view.sentinelEl);
    this.observer.observe(this.view.sentinelEl);
  }

  // Преобразование технической ошибки в понятное сообщение
  getErrorMessage(error) {
    if (error.status) {
      return `Сервер вернул ошибку (код ${error.status}). Попробуйте ещё раз чуть позже.`;
    }

    return 'Не удалось загрузить посты. Проверьте подключение к интернету и нажмите «Повторить».';
  }
}


/* ============================================================
   4. ЗАПУСК ПРИЛОЖЕНИЯ
   Создаём объекты модели, представления и контроллера.
   ============================================================ */

const model = new Model();
const view = new View();
const controller = new Controller(model, view);
