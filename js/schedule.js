$(document).ready(function() {
    let weekSchedule = [];
    let bellsSchedule = {};

    // -------------------------------------------------------------
    // 1. Cookies Helper
    // -------------------------------------------------------------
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

    // -------------------------------------------------------------
    // 2. Определение текущей даты, дня недели и номера недели
    // -------------------------------------------------------------
    const now = new Date();
    const dayNames = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    const currentDayName = dayNames[now.getDay()];

    // Форматирование даты DD.MM.YYYY
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    const formattedDate = `${d}.${m}.${y}`;
    $('#current-date-tab').text(formattedDate);

    // Расчет порядкового номера недели с начала года
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const pastDaysOfYear = (now - startOfYear) / 86400000;
    const weekNumber = Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);

    // Определение четности (верхняя / нижняя)
    const isEven = (weekNumber % 2 === 0);
    const weekParityText = isEven ? "Нижняя неделя" : "Верхняя неделя";
    $('#current-week-tab').text(weekParityText);
    $('#current-week-tab').attr('title', `Порядковый номер недели: ${weekNumber}`);

    // -------------------------------------------------------------
    // 3. Восстановление фильтров из Cookies (Пункт 4)
    // -------------------------------------------------------------
    let savedSubject = getCookie('sched_subject');
    let savedCourse = getCookie('sched_course');
    let savedGroup = getCookie('sched_group');
    let savedDay = getCookie('sched_day');

    if (savedSubject) {
        $('#subject-search-input').val(savedSubject).addClass('cookie-restored');
    }
    if (savedCourse) {
        $('#course-select').val(savedCourse).addClass('cookie-restored');
    }
    if (savedGroup) {
        $('#group-select').val(savedGroup).addClass('cookie-restored');
    }
    if (savedDay) {
        $('#day-select').val(savedDay).addClass('cookie-restored');
    } else {
        // Пункт 1: Автоопределение текущего дня при первом входе
        if (now.getDay() >= 1 && now.getDay() <= 5) {
            $('#day-select').val(currentDayName);
        } else {
            $('#day-select').val('Понедельник'); // Если выходной
        }
    }

    // -------------------------------------------------------------
    // 4. Загрузка JSON-файлов расписания через AJAX
    // -------------------------------------------------------------
    $.when(
        $.getJSON('schedule_bells.json'),
        $.getJSON('schedule_week.json')
    ).done(function(bellsData, weekData) {
        // Создаем карту звонков для быстрого доступа
        bellsData[0].forEach(b => {
            bellsSchedule[b.pair] = b.time;
        });

        weekSchedule = weekData[0];
        renderSchedule();
    }).fail(function() {
        $('#schedule-container').html('<p style="color:red; text-align:center;">Ошибка загрузки расписания из JSON</p>');
    });

    // -------------------------------------------------------------
    // 5. Фильтрация и рендеринг карточек расписания
    // -------------------------------------------------------------
    function renderSchedule() {
        const subQuery = $('#subject-search-input').val().trim().toLowerCase();
        const courseVal = parseInt($('#course-select').val());
        const groupVal = $('#group-select').val();
        const dayVal = $('#day-select').val();

        // Сохраняем актуальный набор фильтров в Cookies
        setCookie('sched_subject', subQuery, 7);
        setCookie('sched_course', courseVal, 7);
        setCookie('sched_group', groupVal, 7);
        setCookie('sched_day', dayVal, 7);

        const currentParity = isEven ? 'нижняя' : 'верхняя';

        const filtered = weekSchedule.filter(item => {
            // Фильтр по неделе: подходит если 'all' или совпадает с текущей
            if (item.week_type !== 'all' && item.week_type !== currentParity) return false;
            if (item.course !== courseVal) return false;
            if (item.group !== groupVal) return false;
            if (dayVal !== 'all' && item.day !== dayVal) return false;
            if (subQuery !== '' && !item.subject.toLowerCase().includes(subQuery)) return false;
            return true;
        });

        const container = $('#schedule-container');
        container.empty();

        if (filtered.length === 0) {
            container.html('<p style="text-align:center; padding: 25px; color:#666;">Занятий по выбранным критериям не найдено.</p>');
            return;
        }

        filtered.forEach(item => {
            const time = bellsSchedule[item.pair] || '';
            const card = `
                <div class="schedule-block-wrapper">
                    <div class="schedule-card-item" data-id="${item.id}">
                        <div class="col-date">
                            <strong>${item.day}</strong>
                            <span>${formattedDate}</span>
                        </div>
                        <div class="col-pair">
                            <span>${item.pair} пара</span>
                            <span>(${time})</span>
                        </div>
                        <div class="col-subject">
                            <span class="sub-name">${item.subject}</span>
                            <span class="sub-prof">${item.teacher}</span>
                        </div>
                        <div class="col-auditory">${item.room}</div>
                    </div>
                    <!-- Блок аккордеона со скрытой информацией (Пункт 5) -->
                    <div class="schedule-accordion-content" id="acc-${item.id}">
                        <p><strong>Тип занятия:</strong> ${item.type}</p>
                        <p><strong>Учебная неделя:</strong> ${item.week_type === 'all' ? 'Каждая неделя' : item.week_type + ' неделя'}</p>
                        <p style="margin-top:5px;"><strong>Описание темы:</strong> ${item.desc}</p>
                    </div>
                </div>
            `;
            container.append(card);
        });
    }

    // Слушатели фильтров
    $('#subject-search-btn').on('click', renderSchedule);
    $('#subject-search-input').on('keyup', function(e) {
        if (e.key === 'Enter') renderSchedule();
    });
    $('#course-select, #group-select, #day-select').on('change', renderSchedule);

    // Аккордеон (Пункт 5): по клику плавно открываем/закрываем блок
    $(document).on('click', '.schedule-card-item', function() {
        const id = $(this).data('id');
        const targetAccordion = $(`#acc-${id}`);
        $('.schedule-accordion-content').not(targetAccordion).slideUp(250);
        targetAccordion.slideToggle(250);
    });
});