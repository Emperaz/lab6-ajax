<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');

// Принимаем данные как из стандартного POST, так и из JSON payload / query string
$type = $_POST['type'] ?? $_GET['type'] ?? null;

if (!$type) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'Ошибка: параметр type обязателен (ожидается type=nickname или type=news)'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// -------------------------------------------------------------
// 1. НАБОР ДАННЫХ: NICKNAME (Для задания 1 — Поиск)
// -------------------------------------------------------------
if ($type === 'nickname') {
    $nicknames = [
        "Alex_Master", "Donbass_Warrior", "Cyber_Ghost", "Shadow_Hunter", "Steel_Miner",
        "Iron_Smith", "Quantum_Coder", "Night_Crawler", "Silver_Fox", "Alpha_Wolf",
        "Pixel_Artist", "Code_Ninja", "Turbo_Racer", "Nova_Star", "Dragon_Slayer",
        "Frost_Bite", "Thunder_Storm", "Neo_Matrix", "Lucky_Strike", "Viper_Bite",
        "Echo_Pulse", "Dark_Knight", "Falcon_Eye", "Titan_Power", "Omega_Zero",
        "Rust_Hammer", "Blaze_Fire", "Aero_Flyer", "Zenith_Peak", "Ghost_Rider"
    ];

    $query = trim($_POST['query'] ?? '');
    $offset = intval($_POST['offset'] ?? 0);
    $limit = intval($_POST['limit'] ?? 10);
    $sort = $_POST['sort'] ?? 'none'; // 'asc', 'desc', 'none'

    // Фильтрация (поддержка мультипоиска по нескольким словам из доп. задания)
    $filtered = $nicknames;
    if ($query !== '') {
        $words = array_filter(explode(' ', mb_strtolower($query)));
        $filtered = array_values(array_filter($nicknames, function($nick) use ($words) {
            $nickLower = mb_strtolower($nick);
            foreach ($words as $w) {
                if (mb_strpos($nickLower, $w) === false) {
                    return false; // Должны совпадать все введенные слова
                }
            }
            return true;
        }));
    }

    // Сортировка (Дополнительное задание)
    if ($sort === 'asc') {
        natcasesort($filtered);
        $filtered = array_values($filtered);
    } elseif ($sort === 'desc') {
        natcasesort($filtered);
        $filtered = array_reverse(array_values($filtered));
    }

    $total = count($filtered);
    $slice = array_slice($filtered, $offset, $limit);

    echo json_encode([
        'status' => 'success',
        'type' => 'nickname',
        'total' => $total,
        'offset' => $offset,
        'limit' => $limit,
        'has_more' => ($offset + $limit) < $total,
        'data' => $slice
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// -------------------------------------------------------------
// 2. НАБОР ДАННЫХ: NEWS (Для задания 2 — Новости)
// -------------------------------------------------------------
if ($type === 'news') {
    // Если передан id — отдаем детальную новость для модального окна
    $newsId = $_POST['id'] ?? null;

    $articles = [
        1 => [
            'id' => 1,
            'title' => 'Открытие новой лаборатории ИИ',
            'snippet' => 'На кафедре компьютерных технологий открылась современная лаборатория машинного обучения и нейросетей.',
            'text' => 'Торжественное открытие состоялось при поддержке ведущих IT-компаний региона. Студенты получат доступ к высокопроизводительным серверам на базе графических ускорителей для разработки систем компьютерного зрения, больших языковых моделей и робототехнических комплексов.',
            'date' => '02.03.2026'
        ],
        2 => [
            'id' => 2,
            'title' => 'Победа в чемпионате по программированию',
            'snippet' => 'Команда студентов заняла первое место в республиканском хакатоне по веб-разработке.',
            'text' => 'В течение 48 часов непрерывного коддинга наши программисты создали отказоустойчивую платформу распределенного мониторинга شهریской инфраструктуры. Жюри единогласно присудило первое место за чистоту архитектуры и оптимизацию баз данных.',
            'date' => '01.03.2026'
        ],
        3 => [
            'id' => 3,
            'title' => 'Новые стандарты веб-технологий 2026',
            'snippet' => 'Консорциум W3C опубликовал обновленные спецификации современных возможностей JavaScript и CSS.',
            'text' => 'Ключевые изменения коснулись нативных контейнерных запросов (Container Queries), усовершенствованной модели асинхронных потоков Streams API и встроенных методов оптимизации загрузки модулей без сторонних сборщиков.',
            'date' => '28.02.2026'
        ],
        4 => [
            'id' => 4,
            'title' => 'Лекция от ведущего архитектора баз данных',
            'snippet' => 'В эту пятницу состоится открытый мастер-класс по проектированию шардированных хранилищ.',
            'text' => 'Приглашенный спикер разберет реальные кейсы масштабирования реляционных СУБД до миллионов транзакций в секунду, практические тонкости репликации и предотвращение взаимных блокировок в высоконагруженных системах.',
            'date' => '27.02.2026'
        ],
        5 => [
            'id' => 5,
            'title' => 'Запуск студенческого акселератора стартапов',
            'snippet' => 'Открыт прием заявок на участие в весенней акселерационной программе для IT-проектов.',
            'text' => 'Авторы лучших прототипов получат экспертное менторство, доступ к облачной инфраструктуре и грантовое софинансирование для вывода цифрового продукта на открытый коммерческий рынок.',
            'date' => '25.02.2026'
        ],
        6 => [
            'id' => 6,
            'title' => 'Обновление учебного расписания на весенний семестр',
            'snippet' => 'Опубликован актуальный график занятий с учетом разделения на верхнюю и нижнюю недели.',
            'text' => 'Студентам рекомендуется сверить списки спецкурсов по выбору в личном кабинете. Расписание лабораторных практикумов синхронизировано с доступностью серверных мощностей вычислительного центра.',
            'date' => '24.02.2026'
        ],
        7 => [
            'id' => 7,
            'title' => 'Кибербезопасность веб-приложений',
            'snippet' => 'Опубликован подробный разбор уязвимостей типа XSS, CSRF и SQL-инъекций.',
            'text' => 'В практическом руководстве рассмотрены механизмы защиты: Content Security Policy (CSP), токены SameSite в cookies, санитизация входящих параметров и использование подготовленных выражений в PDO.',
            'date' => '22.02.2026'
        ],
        8 => [
            'id' => 8,
            'title' => 'Практика использования AJAX и Fetch API',
            'snippet' => 'Сравнение классического объекта XMLHttpRequest с современным синтаксисом async/await.',
            'text' => 'Рассмотрены преимущества и нюансы обработки ошибок сети, перехват прерывания запросов через AbortController и передача бинарных потоков данных без блокировки интерфейса пользователя.',
            'date' => '20.02.2026'
        ],
        9 => [
            'id' => 9,
            'title' => 'День открытых дверей факультета математики и IT',
            'snippet' => 'Будущие абитуриенты познакомились с кафедрами и проектами студентов.',
            'text' => 'Гости посетили выставку студенческих разработок, интерактивные демо-стенды виртуальной реальности и поучаствовали в экспресс-олимпиаде по логике и алгоритмическому мышлению.',
            'date' => '18.02.2026'
        ],
        10 => [
            'id' => 10,
            'title' => 'Семинар по разработке кроссплатформенных систем',
            'snippet' => 'Создание быстрых десктопных и мобильных клиентов на единой кодовой базе.',
            'text' => 'Участники семинара разобрали связку веб-технологий и нативных API операционных систем, паттерны изоляции бизнес-логики и сборку облегченных дистрибутивов.',
            'date' => '15.02.2026'
        ],
        11 => [
            'id' => 11,
            'title' => 'Эволюция архитектуры RESTful API',
            'snippet' => 'Лучшие практики версионирования, пагинации и структурирования ответов.',
            'text' => 'В докладе детально проанализированы спецификации JSON:API, принципы идемпотентности методов и построение надежной документации на базе OpenAPI и Swagger.',
            'date' => '12.02.2026'
        ],
        12 => [
            'id' => 12,
            'title' => 'Турнир по спортивному программированию',
            'snippet' => 'Подведены итоги внутривузовского этапа международных соревнований.',
            'text' => 'Более ста участников решали сложные алгоритмические задачи на графы, динамическое программирование и вычислительную геометрию в жестких временных лимитах.',
            'date' => '10.02.2026'
        ]
    ];

    // Если запрошена конкретная новость для модального окна
    if ($newsId !== null) {
        $id = intval($newsId);
        if (isset($articles[$id])) {
            echo json_encode([
                'status' => 'success',
                'news' => $articles[$id]
            ], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Новость не найдена'], JSON_UNESCAPED_UNICODE);
        }
        exit;
    }

    $query = trim($_POST['query'] ?? '');
    $page = max(1, intval($_POST['page'] ?? 1));
    $perPage = 5; // Строго 5 новостей на страницу по заданию

    $filtered = $articles;
    if ($query !== '') {
        $words = array_filter(explode(' ', mb_strtolower($query)));
        $filtered = array_filter($articles, function($item) use ($words) {
            $content = mb_strtolower($item['title'] . ' ' . $item['snippet'] . ' ' . $item['text']);
            foreach ($words as $w) {
                if (mb_strpos($content, $w) === false) {
                    return false;
                }
            }
            return true;
        });
    }

    $totalItems = count($filtered);
    $totalPages = max(1, ceil($totalItems / $perPage));
    $page = min($page, $totalPages);
    $offset = ($page - 1) * $perPage;

    $slice = array_slice(array_values($filtered), $offset, $perPage);

    echo json_encode([
        'status' => 'success',
        'type' => 'news',
        'current_page' => $page,
        'total_pages' => $totalPages,
        'total_items' => $totalItems,
        'per_page' => $perPage,
        'data' => $slice
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(400);
echo json_encode([
    'status' => 'error',
    'message' => 'Неверный ключ type. Разрешены только nickname и news.'
], JSON_UNESCAPED_UNICODE);