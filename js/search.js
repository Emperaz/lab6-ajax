$(document).ready(function() {
    let currentOffset = 0;
    const limit = 10;
    let currentQuery = '';
    let currentSort = 'none';

    // Вспомогательные функции для Cookies (Дополнительное задание)
    function setCookie(name, value, days) {
        const d = new Date();
        d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = name + "=" + encodeURIComponent(value) + ";path=/;expires=" + d.toUTCString();
    }

    function getCookie(name) {
        const matches = document.cookie.match(new RegExp(
            "(?:^|; )" + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + "=([^;]*)"
        ));
        return matches ? decodeURIComponent(matches[1]) : null;
    }

    // Проверяем сохраненный поиск в cookies
    const savedQuery = getCookie('last_search_query');
    if (savedQuery) {
        $('#ajax-search-input').val(savedQuery);
        currentQuery = savedQuery;
    }

    function loadNicknames(append = false, isFromCookie = false) {
        if (!append) {
            currentOffset = 0;
            if (!isFromCookie) $('#results-list').empty();
        }

        // Выполняем POST-запрос с ключом type=nickname
        $.ajax({
            url: 'ajax.php',
            method: 'POST',
            dataType: 'json',
            data: {
                type: 'nickname',
                query: currentQuery,
                offset: currentOffset,
                limit: limit,
                sort: currentSort
            },
            success: function(response) {
                if (response.status === 'success') {
                    if (!append && response.data.length === 0) {
                        $('#results-list').html('<li style="color:#555;">Ничего не найдено</li>');
                        $('#load-more-btn').hide();
                        return;
                    }

                    response.data.forEach(function(item) {
                        const li = $('<li></li>').text(item);
                        // Если данные загружены из Cookies — подсвечиваем желтым
                        if (isFromCookie) {
                            li.addClass('from-cookie').attr('title', 'Загружено из Cookies прошлого сеанса');
                        }
                        $('#results-list').append(li);
                    });

                    currentOffset += response.data.length;

                    // Если данных больше 10 — показываем кнопку дозагрузки
                    if (response.has_more) {
                        $('#load-more-btn').show();
                    } else {
                        $('#load-more-btn').hide();
                    }
                }
            },
            error: function(err) {
                console.error('Ошибка AJAX:', err);
                $('#results-list').html('<li style="color:red;">Ошибка соединения с сервером</li>');
            }
        });
    }

    // Начальная загрузка (если было в cookies — загрузит и выделит)
    loadNicknames(false, savedQuery !== null);

    // Обработчик кнопки поиска и ввода Enter
    function performSearch() {
        currentQuery = $('#ajax-search-input').val().trim();
        setCookie('last_search_query', currentQuery, 7); // Сохраняем в cookies
        loadNicknames(false, false);
    }

    $('#ajax-search-btn').on('click', performSearch);

    // «Живой» поиск при вводе
    let debounceTimer;
    $('#ajax-search-input').on('input', function() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(performSearch, 400);
    });

    // Дозагрузка оставшихся данных (Ленивая загрузка)
    $('#load-more-btn').on('click', function() {
        loadNicknames(true, false);
    });

    // Смена сортировки
    $('#sort-select').on('change', function() {
        currentSort = $(this).val();
        loadNicknames(false, false);
    });
});