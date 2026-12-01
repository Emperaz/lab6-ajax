$(document).ready(function() {
    let currentPage = 1;
    let searchQuery = '';

    function loadNews(page = 1) {
        currentPage = page;

        // POST запрос с ключом type=news
        $.ajax({
            url: 'ajax.php',
            method: 'POST',
            dataType: 'json',
            data: {
                type: 'news',
                page: currentPage,
                query: searchQuery
            },
            success: function(res) {
                if (res.status === 'success') {
                    renderNewsList(res.data);
                    renderPagination(res.current_page, res.total_pages);
                }
            },
            error: function(xhr) {
                $('#news-list').html('<p style="color:red; text-align:center;">Ошибка загрузки новостей</p>');
            }
        });
    }

    // Отрисовка карточек строго по Изображению №2
    function renderNewsList(articles) {
        const container = $('#news-list');
        container.empty();

        if (articles.length === 0) {
            container.html('<p style="text-align:center; color:#666;">Новости не найдены</p>');
            return;
        }

        articles.forEach(function(item) {
            const card = `
                <article class="news-card">
                    <div class="news-header-tab">${item.title}</div>
                    <div class="news-body-content">
                        <p class="news-snippet-text">${item.snippet}</p>
                        <a href="javascript:void(0)" class="news-more-link" data-id="${item.id}">More info</a>
                    </div>
                </article>
            `;
            container.append(card);
        });
    }

    // Пагинация: Prev 1 2 3 ... Next
    function renderPagination(current, total) {
        const bar = $('#pagination-controls');
        bar.empty();

        if (total <= 1) return;

        // Кнопка Prev
        const prevBtn = $('<button class="page-btn">Prev</button>');
        if (current === 1) prevBtn.prop('disabled', true).css('opacity', '0.5');
        prevBtn.on('click', () => loadNews(current - 1));
        bar.append(prevBtn);

        // Нумерованные страницы
        for (let i = 1; i <= total; i++) {
            const numBtn = $(`<button class="page-btn ${i === current ? 'active' : ''}">${i}</button>`);
            numBtn.on('click', () => loadNews(i));
            bar.append(numBtn);
        }

        // Кнопка Next
        const nextBtn = $('<button class="page-btn">Next</button>');
        if (current === total) nextBtn.prop('disabled', true).css('opacity', '0.5');
        nextBtn.on('click', () => loadNews(current + 1));
        bar.append(nextBtn);
    }

    // Первоначальная загрузка
    loadNews(1);

    // Поиск по тексту новостей
    let searchTimer;
    $('#news-search-input').on('input', function() {
        clearTimeout(searchTimer);
        searchQuery = $(this).val().trim();
        searchTimer = setTimeout(() => loadNews(1), 350);
    });

    // Открытие модального окна (Загрузка расширенной новости по id через AJAX)
    $(document).on('click', '.news-more-link', function() {
        const newsId = $(this).data('id');
        $('#modal-full-text').html('<em>Загрузка данных по AJAX...</em>');
        $('#news-modal').css('display', 'flex');

        $.ajax({
            url: 'ajax.php',
            method: 'POST',
            dataType: 'json',
            data: {
                type: 'news',
                id: newsId
            },
            success: function(resp) {
                if (resp.status === 'success') {
                    $('#modal-title').text(resp.news.title);
                    $('#modal-date').text('Опубликовано: ' + resp.news.date);
                    $('#modal-full-text').text(resp.news.text);
                }
            }
        });
    });

    // Закрытие модального окна
    $('#modal-close-x, #news-modal').on('click', function(e) {
        if (e.target === this) {
            $('#news-modal').hide();
        }
    });
});