import type { CellType, GameData } from "./types";

export const GAME_DATA: GameData = {
  board: [
    { type: "start",        name: "СТАРТ" },
    { type: "opportunity",  name: "Возможность" },
    { type: "expense",      name: "Расходы" },
    { type: "belief",       name: "Убеждение" },
    { type: "dream",        name: "Мечта 1", tier: 1 },
    { type: "investment",   name: "Инвестиция" },
    { type: "gift",         name: "Подарок судьбы" },
    { type: "market",       name: "Рынок" },
    { type: "doodad",       name: "Безделушка" },
    { type: "challenge",    name: "Вызов" },
    { type: "opportunity",  name: "Возможность" },
    { type: "dream",        name: "Мечта 2", tier: 2 },
    { type: "expense",      name: "Расходы" },
    { type: "belief",       name: "Убеждение" },
    { type: "investment",   name: "Инвестиция" },
    { type: "gift",         name: "Подарок судьбы" },
    { type: "market",       name: "Рынок" },
    { type: "dream",        name: "Мечта 3", tier: 3 },
    { type: "doodad",       name: "Безделушка" },
    { type: "challenge",    name: "Вызов" },
    { type: "opportunity",  name: "Возможность" },
    { type: "dream",        name: "Мечта 4", tier: 4 }
  ],

  decks: {
    opportunity: [
      {
        text: "Друг предлагает совместный проект. Доход может удвоиться, но есть риск потерять время. Что выбираешь?",
        reflect: "Почему ты сделал именно такой выбор? Это похоже на то, как ты поступаешь в жизни?",
        choices: [
          { id: "enter",  text: "Войти в проект полностью и делить прибыль пополам", money: 40, risk: 2 },
          { id: "refuse", text: "Вежливо отказаться — не хочу рисковать временем",   money: 0,  risk: -1 },
          { id: "ask",    text: "Попросить сначала бизнес-план и цифры",            money: 10, risk: 0 }
        ]
      },
      {
        text: "Руководитель предлагает больше ответственности и больше денег — но график станет жёстче.",
        reflect: "Что для тебя важнее — стабильность или рост? Почему?",
        choices: [
          { id: "take",   text: "Беру ответственность и деньги, готов к загрузке", money: 30, risk: 1 },
          { id: "stay",   text: "Оставляю всё как есть — ценю свободное время",   money: 0,  risk: -1 },
          { id: "ask2",   text: "Спрашиваю, что конкретно даст рост и через какое время", money: 10, risk: 0 }
        ]
      },
      {
        text: "Друзья зовут в небольшой бизнес. Нужно вложить время и часть денег.",
        reflect: "Что ты чувствуешь, когда приходится рисковать деньгами?",
        choices: [
          { id: "full",    text: "Вкладываю время и деньги, становлюсь полноправным партнёром", money: 50, risk: 3 },
          { id: "no",      text: "Отказываюсь — дружба и бизнес плохо совместимы",           money: 0,  risk: -1 },
          { id: "partial", text: "Участвую частично: небольшой вклад и минимум риска",      money: 20, risk: 1 }
        ]
      },
      {
        text: "Тебе предлагают переезд в другой город ради зарплаты вдвое выше.",
        reflect: "Чего в такой ситуации больше — страха или предвкушения?",
        choices: [
          { id: "move",   text: "Соглашаюсь — рост важнее комфорта",           money: 60, risk: 3 },
          { id: "stay2",  text: "Отказываюсь — не хочу рвать связи и привычки", money: 0,  risk: -1 },
          { id: "think",  text: "Беру паузу, чтобы всё взвесить и обсудить с близкими", money: 5, risk: 0 }
        ]
      },
      {
        text: "Знакомый предлагает подработку в выходные. Можно заработать, но придётся пожертвовать отдыхом.",
        reflect: "Как ты выбираешь между деньгами и отдыхом?",
        choices: [
          { id: "side_take", text: "Беру подработку — деньги сейчас важнее", money: 25, risk: 1 },
          { id: "side_rest", text: "Оставляю выходные себе — отдых тоже инвестиция", money: 0, risk: -1 },
          { id: "side_negotiate", text: "Договариваюсь о половине работы или других сроках", money: 10, risk: 0 }
        ]
      },
      {
        text: "Коллега предлагает купить акции своего стартапа по заниженной цене.",
        reflect: "Что ты чувствуешь, когда дело касается чужих обещаний о больших деньгах?",
        choices: [
          { id: "startup_buy",    text: "Покупаю акции — верю в проект и человека", money: 55, risk: 4 },
          { id: "startup_decline", text: "Отказываюсь — не хочу смешивать работу и инвестиции", money: 0, risk: -1 },
          { id: "startup_small",  text: "Вкладываю немного, чтобы не жалеть, если взлетит", money: 15, risk: 2 }
        ]
      },
      {
        text: "Ты можешь взять заказ с горящим дедлайном за двойную ставку.",
        reflect: "Как ты решаешь, когда выгода требует стресса?",
        choices: [
          { id: "order_accept",   text: "Беру заказ — двойная ставка того стоит", money: 40, risk: 2 },
          { id: "order_refuse",   text: "Отказываюсь — здоровье дороже", money: 0, risk: 0 },
          { id: "order_delegate", text: "Беру, но передаю часть команде", money: 20, risk: 1 }
        ]
      },
      {
        text: "Появилась возможность выступить на конференции и получить новых клиентов.",
        reflect: "Ты готов быть заметным ради роста?",
        choices: [
          { id: "speak_yes",  text: "Соглашаюсь — публичность приносит возможности", money: 35, risk: 1 },
          { id: "speak_no",   text: "Лучше посижу тихо — не люблю внимание", money: 0, risk: -1 },
          { id: "speak_prepare", text: "Подготовлюсь и выступлю в следующий раз", money: 15, risk: 0 }
        ]
      },
      {
        title: "Идея для онлайн-курса",
        art: "💻",
        text: "Ты хорошо разбираешься в теме и можешь записать курс. Это долгая работа, но потом приносит пассивный доход.",
        reflect: "Готов ли ты работать сейчас ради результата потом?",
        choices: [
          { id: "course_yes", text: "Записываю курс — вкладываю время сейчас", money: 30, risk: 1, pattern: "education" },
          { id: "course_no", text: "Нет времени — пусть это сделают другие", money: 0, risk: 0, pattern: "cash" },
          { id: "course_plan", text: "Составлю план и начну через месяц", money: 10, risk: 0, pattern: "ask" }
        ]
      },
      {
        title: "Запрос на повышение",
        art: "📣",
        text: "Ты уже год выполняешь работу за двоих. Настало время говорить о зарплате.",
        reflect: "Как ты чувствуешь себя, когда говоришь о своей ценности?",
        choices: [
          { id: "raise_ask", text: "Иду к руководителю и аргументированно прошу повышение", money: 25, risk: 1, pattern: "invest" },
          { id: "raise_wait", text: "Жду, пока заметят сами — не люблю просить", money: 0, risk: -1, pattern: "cash" },
          { id: "raise_hint", text: "Намекаю коллегам, пусть передадут", money: 5, risk: 0, pattern: "ask" }
        ]
      }
    ],

    expense: [
      {
        title: "Ремонт автомобиля",
        art: "🚗",
        text: "Неожиданно сломался автомобиль. Приходится платить за ремонт.",
        money: -20,
        reflect: "Есть ли у тебя финансовая подушка? Как ты обычно реагируешь на такие ситуации?"
      },
      {
        title: "Повышение аренды",
        art: "🏠",
        text: "Выросла аренда жилья — придётся пересматривать бюджет.",
        money: -15,
        reflect: "Насколько предсказуемы твои расходы? Можешь ли ты заранее знать, сколько потратишь в месяц?"
      },
      {
        title: "Ремонт ноутбука",
        art: "💻",
        text: "Сломался ноутбук — нужен срочный ремонт, без него не работается.",
        money: -12,
        reflect: "Если бы завтра пришлось заплатить 20% дохода — откуда бы взялись деньги?"
      },
      {
        title: "Штраф за парковку",
        art: "🅿️",
        text: "Неожиданный штраф за парковку. Мелочь, но раздражает.",
        money: -8,
        reflect: "Как ты относишься к незапланированным тратам — с паникой или спокойно?"
      },
      {
        title: "Сломанный холодильник",
        art: "❄️",
        text: "Сломался холодильник — срочно нужен новый, иначе продукты испортятся.",
        money: -25,
        reflect: "Какие бытовые траты кажутся тебе неизбежными, а какие можно отложить?"
      },
      {
        title: "Визит к стоматологу",
        art: "🦷",
        text: "Пришлось оплатить незапланированный визит к стоматологу.",
        money: -22,
        reflect: "Ты готов тратить на здоровье, даже если это бьёт по бюджету?"
      },
      {
        title: "День рождения друга",
        art: "🎂",
        text: "Друг позвал на день рождения в дорогой ресторан.",
        money: -18,
        reflect: "Как ты выбираешь между социальными ожиданиями и своим бюджетом?"
      },
      {
        title: "Подорожание абонемента",
        art: "🏋️",
        text: "Абонемент в спортзал подорожал вдвое.",
        money: -14,
        reflect: "Когда ты продолжаешь платить за подписки, даже если они не оправдываются?"
      },
      {
        title: "Срочная доставка",
        art: "📦",
        text: "Нужно срочно отправить документы курьером — дорогая, но необходимая услуга.",
        money: -10,
        reflect: "За какие услуги ты готов переплачивать ради времени?"
      },
      {
        title: "Разбитый телефон",
        art: "📱",
        text: "Телефон упал и разбился. Ремонт экрана не терпит отлагательств.",
        money: -16,
        reflect: "Что для тебя важнее — дорогой гаджет или возможность его починить?"
      }
    ],

    belief: [
      {
        phrase: "Богатые люди…",
        reflect: "А это убеждение помогает тебе или мешает? Откуда оно взялось?"
      },
      {
        phrase: "Деньги — это…",
        reflect: "Что ты чувствуешь, когда говоришь эту фразу вслух?"
      },
      {
        phrase: "Чтобы разбогатеть, нужно…",
        reflect: "Ты веришь, что сам способен на этот путь?"
      },
      {
        phrase: "Люди с большими деньгами обычно…",
        reflect: "Если бы это было не так — что изменилось бы в твоих решениях?"
      },
      {
        phrase: "Если бы у меня было много денег, я бы…",
        reflect: "Что мешает тебе чувствовать себя богатым уже сейчас?"
      },
      {
        phrase: "Деньги не приносят…",
        reflect: "Что для тебя важнее денег — и готов ли ты за это платить?"
      },
      {
        phrase: "Бедность — это…",
        reflect: "Это убеждение помогает тебе расти или оправдывает бездействие?"
      },
      {
        phrase: "Успех зависит от…",
        reflect: "Ты веришь, что контролируешь свой успех?"
      },
      {
        phrase: "Запрашивать больше денег — значит…",
        reflect: "Как ты чувствуешь себя, когда говоришь о своей цене?"
      },
      {
        phrase: "Тратить деньги на себя — это…",
        reflect: "Ты позволяешь себе вкладывать в своё удовольствие?"
      }
    ],

    investment: [
      {
        text: "У тебя есть 100 монет. Куда вложишь?",
        reflect: "Почему именно этот вариант? Что останавливает в остальных?",
        choices: [
          { id: "education",  text: "Обучение",              money: 30, risk: 1, pattern: "education", passiveDelta: 5 },
          { id: "advertising", text: "Рекламу своего дела",   money: 40, risk: 2, pattern: "invest", passiveDelta: 8 },
          { id: "realestate", text: "Недвижимость",          money: 30, risk: 2, pattern: "invest", passiveDelta: 15 },
          { id: "cash",       text: "Оставлю наличными",     money: 0,  risk: 0, pattern: "cash" }
        ]
      },
      {
        text: "Появились свободные деньги. Вложить в акции или держать на депозите?",
        reflect: "Что важнее для тебя — надёжность или доходность?",
        choices: [
          { id: "stocks",  text: "Акции",                  money: 25, risk: 2, pattern: "invest", passiveDelta: 10 },
          { id: "deposit", text: "Депозит (в подушку)",     money: 15, risk: 0, pattern: "save", emergencyDelta: 25, passiveDelta: 3 },
          { id: "none",    text: "Не вкладывать",          money: 0,  risk: -1, pattern: "cash" },
          { id: "advice",  text: "Спросить совета у Ведущего", money: 10, risk: 0, pattern: "ask" }
        ]
      },
      {
        text: "Инвестиция в себя: языковой курс, спортзал или ничего.",
        reflect: "Ты обычно вкладываешься в себя или откладываешь на потом?",
        choices: [
          { id: "lang",    text: "Языковой курс",  money: 25, risk: 1, pattern: "education", passiveDelta: 5 },
          { id: "gym",     text: "Спортзал",       money: 15, risk: 1, pattern: "invest", emergencyDelta: 10 },
          { id: "nothing", text: "Ничего — и так ок", money: 0, risk: -1, pattern: "cash" }
        ]
      },
      {
        text: "Появилась возможность купить долю в местном кафе.",
        reflect: "Ты веришь в пассивный доход или предпочитаешь держать деньги под контролем?",
        choices: [
          { id: "cafe_buy",    text: "Купить большую долю",  money: 25, risk: 3, pattern: "invest", passiveDelta: 15 },
          { id: "cafe_refuse", text: "Не участвовать",       money: 0,  risk: 0,  pattern: "cash" },
          { id: "cafe_small",  text: "Купить малую долю",    money: 15, risk: 1, pattern: "invest", passiveDelta: 8 },
          { id: "cafe_observe", text: "Понаблюдать сначала", money: 5,  risk: 0, pattern: "ask" }
        ]
      },
      {
        text: "Криптовалюта знакомого выросла на 300%. Он советует зайти.",
        reflect: "Как ты реагируешь на чужой быстрый успех?",
        choices: [
          { id: "crypto_invest", text: "Вложить серьёзно", money: 50, risk: 4, pattern: "invest", passiveDelta: 10 },
          { id: "crypto_ignore", text: "Игнорировать",     money: 0,  risk: -1, pattern: "cash" },
          { id: "crypto_test",   text: "Зайти на пробу",   money: 10, risk: 2, pattern: "invest", passiveDelta: 4 },
          { id: "crypto_ask",    text: "Сначала разобраться", money: 5, risk: 0, pattern: "ask" }
        ]
      },
      {
        text: "Можно нанять наставника, который ускорит твой рост.",
        reflect: "Ты готов платить за чужой опыт и время?",
        choices: [
          { id: "mentor_hire", text: "Нанять наставника",     money: 35, risk: 2, pattern: "education", passiveDelta: 8 },
          { id: "mentor_self", text: "Самообучение",          money: 15, risk: 1, pattern: "education", passiveDelta: 4 },
          { id: "mentor_no",   text: "Пока не нужно",         money: 0,  risk: 0, pattern: "cash" }
        ]
      }
    ],

    gift: [
      {
        text: "Ты неожиданно получил премию 50 монет. Что сделаешь?",
        reflect: "Соответствует ли это твоему обычному поведению с деньгами?",
        base: 50,
        choices: [
          { id: "spend",   text: "Потрачу",       money: 50, risk: 0,  pattern: "spend" },
          { id: "save",    text: "Отложу в подушку", money: 50, risk: -1, pattern: "save", emergencyDelta: 30 },
          { id: "invest",  text: "Инвестирую",    money: 50, risk: 2,  pattern: "invest", passiveDelta: 8 },
          { id: "give",    text: "Помогу близким", money: 20, risk: -1, pattern: "give" }
        ]
      },
      {
        text: "Наследство от дальнего родственника: 40 монет. Что сделаешь?",
        reflect: "Какие эмоции у тебя вызывают внезапные деньги?",
        base: 40,
        choices: [
          { id: "spend",   text: "Потрачу",       money: 40, risk: 0,  pattern: "spend" },
          { id: "save",    text: "Отложу в подушку", money: 40, risk: -1, pattern: "save", emergencyDelta: 25 },
          { id: "invest",  text: "Инвестирую",    money: 40, risk: 2,  pattern: "invest", passiveDelta: 6 },
          { id: "give",    text: "Помогу близким", money: 15, risk: -1, pattern: "give" }
        ]
      },
      {
        text: "Выиграл в лотерею 30 монет. Что сделаешь?",
        reflect: "Лёгкие деньги тратятся легче? Как ты думаешь?",
        base: 30,
        choices: [
          { id: "spend",   text: "Потрачу",       money: 30, risk: 0,  pattern: "spend" },
          { id: "save",    text: "Отложу в подушку", money: 30, risk: -1, pattern: "save", emergencyDelta: 20 },
          { id: "invest",  text: "Инвестирую",    money: 30, risk: 2,  pattern: "invest", passiveDelta: 5 },
          { id: "give",    text: "Помогу близким", money: 10, risk: -1, pattern: "give" }
        ]
      },
      {
        text: "Начальник выдал премию 50 за хорошую работу. Что сделаешь?",
        reflect: "Ты умеешь принимать подарки и похвалу? Или это вызывает неловкость?",
        base: 50,
        choices: [
          { id: "spend",   text: "Потрачу",       money: 50, risk: 0,  pattern: "spend" },
          { id: "save",    text: "Отложу",        money: 50, risk: -1, pattern: "save" },
          { id: "invest",  text: "Инвестирую",    money: 50, risk: 2,  pattern: "invest" },
          { id: "give",    text: "Помогу близким", money: 20, risk: -1, pattern: "give" }
        ]
      },
      {
        text: "Старый друг вернул давний долг — 35 монет.",
        reflect: "Как ты относишься к деньгам, которые вернулись к тебе?",
        base: 35,
        choices: [
          { id: "spend",   text: "Потрачу",       money: 35, risk: 0,  pattern: "spend" },
          { id: "save",    text: "Отложу",        money: 35, risk: -1, pattern: "save" },
          { id: "invest",  text: "Инвестирую",    money: 35, risk: 2,  pattern: "invest" },
          { id: "give",    text: "Помогу близким", money: 12, risk: -1, pattern: "give" }
        ]
      },
      {
        text: "Тебе вернули переплату по налогам — 25 монет.",
        reflect: "Ты рассматриваешь возврат как доход или как возвращённое своё?",
        base: 25,
        choices: [
          { id: "spend",   text: "Потрачу",       money: 25, risk: 0,  pattern: "spend" },
          { id: "save",    text: "Отложу",        money: 25, risk: -1, pattern: "save" },
          { id: "invest",  text: "Инвестирую",    money: 25, risk: 2,  pattern: "invest" },
          { id: "give",    text: "Помогу близким", money: 8,  risk: -1, pattern: "give" }
        ]
      },
      {
        text: "Клиент дал щедрый бонус — 30 монет.",
        reflect: "Ты готов принимать неожиданную щедрость?",
        base: 30,
        choices: [
          { id: "spend",   text: "Потрачу",       money: 30, risk: 0,  pattern: "spend" },
          { id: "save",    text: "Отложу",        money: 30, risk: -1, pattern: "save" },
          { id: "invest",  text: "Инвестирую",    money: 30, risk: 2,  pattern: "invest" },
          { id: "give",    text: "Помогу близким", money: 10, risk: -1, pattern: "give" }
        ]
      },
      {
        text: "Ты нашёл кошелёк и вернул его — владелец отблагодарил 20 монет.",
        reflect: "Как ты ощущаешь деньги, полученные за честность?",
        base: 20,
        choices: [
          { id: "spend",   text: "Потрачу",       money: 20, risk: 0,  pattern: "spend" },
          { id: "save",    text: "Отложу",        money: 20, risk: -1, pattern: "save" },
          { id: "invest",  text: "Инвестирую",    money: 20, risk: 2,  pattern: "invest" },
          { id: "give",    text: "Помогу близким", money: 8,  risk: -1, pattern: "give" }
        ]
      }
    ],

    market: [
      {
        title: "Бум на рынке недвижимости",
        art: "🏘️",
        text: "Цены на жильё резко пошли вверх. Твои активы в недвижимости (если есть) могут принести прибыль.",
        reflect: "Как ты реагируешь на рыночный ажиотаж — продаёшь или ждёшь пика?",
        choices: [
          { id: "sell", text: "Продать активы", money: 35, risk: -1, pattern: "invest" },
          { id: "hold", text: "Держать и ждать", money: 15, risk: 1, pattern: "invest" },
          { id: "ignore", text: "Не вмешиваться", money: 0, risk: 0, pattern: "cash" }
        ]
      },
      {
        title: "Падение акций",
        art: "📉",
        text: "Фондовый рынок обвалился. Акции подешевели — это либо возможность, либо ловушка.",
        reflect: "Ты видишь в падении угрозу или скидку?",
        choices: [
          { id: "buy", text: "Купить дешёвые акции", money: 30, risk: 3, pattern: "invest" },
          { id: "wait", text: "Подождать стабилизации", money: 5, risk: 0, pattern: "ask" },
          { id: "sell_panic", text: "Продать всё", money: -10, risk: -1, pattern: "cash" }
        ]
      },
      {
        title: "Криптозима",
        art: "🪙",
        text: "Криптовалюта упала втрое. Стартапы замораживают проекты, но сильные монеты выживают.",
        reflect: "Ты веришь в восстановление или считаешь это пузырём?",
        choices: [
          { id: "buy_crypto", text: "Купить на дне", money: 40, risk: 4, pattern: "invest" },
          { id: "watch", text: "Наблюдать со стороны", money: 0, risk: 0, pattern: "ask" },
          { id: "never", text: "Не связываться", money: 0, risk: -1, pattern: "cash" }
        ]
      },
      {
        title: "Подорожание сырья",
        art: "🏭",
        text: "Металл, нефть и продукты резко подорожали. Траты растут, но и некоторые бизнесы процветают.",
        reflect: "Инфляция бьёт по всем по-разному. Кто выигрывает, кто проигрывает?",
        choices: [
          { id: "hedge", text: "Вложить в сырьевые активы", money: 25, risk: 2, pattern: "invest" },
          { id: "save_tight", text: "Сократить расходы", money: 10, risk: -1, pattern: "save" },
          { id: "hope", text: "Надеяться, что пройдёт", money: -5, risk: 1, pattern: "cash" }
        ]
      }
    ],

    dream: [
      {
        title: "Мечта: путешествие",
        art: "✈️",
        text: "Ты давно мечтал о большом путешествии. Сейчас появился шанс — но это серьёзная трата.",
        reflect: "Как ты балансируешь между мечтами и финансовой безопасностью?",
        choices: [
          { id: "go", text: "Ехать", money: -40, risk: 1, pattern: "spend" },
          { id: "plan", text: "Отложить и накопить", money: -10, risk: 0, pattern: "save" },
          { id: "refuse_dream", text: "Отказаться ради целей", money: 0, risk: -1, pattern: "cash" }
        ]
      },
      {
        title: "Мечта: своё дело",
        art: "🏪",
        text: "Ты видишь объявление о продаже маленького бизнеса своей мечты.",
        reflect: "Мечта стать предпринимателем — это призвание или побег от наёмной работы?",
        choices: [
          { id: "buy_business", text: "Купить бизнес", money: -50, risk: 3, pattern: "invest" },
          { id: "learn", text: "Сначала поучиться", money: -15, risk: 1, pattern: "education" },
          { id: "not_now", text: "Пока рано", money: 0, risk: 0, pattern: "cash" }
        ]
      },
      {
        title: "Мечта: дом у воды",
        art: "🏖️",
        text: "Уникальное предложение: участок у озера по цене ниже рынка. Но нужно решать сейчас.",
        reflect: "Как ты отличаешь мечту от импульсной покупки?",
        choices: [
          { id: "buy_land", text: "Купить участок", money: -60, risk: 2, pattern: "invest" },
          { id: "part", text: "Взять в ипотеку часть", money: -20, risk: 1, pattern: "invest" },
          { id: "let_go", text: "Отпустить", money: 0, risk: -1, pattern: "cash" }
        ]
      }
    ],

    doodad: [
      {
        title: "Новый гаджет",
        art: "📱",
        text: "Вышла модная новинка. Ты уже видишь рекламу везде. Хочется, но не нужно.",
        reflect: "Что сильнее — реальная потребность или искусственное желание?",
        money: -18,
        choices: [
          { id: "buy_gadget", text: "Купить", money: -18, risk: 0, pattern: "spend" },
          { id: "resist", text: "Устоять", money: 0, risk: -1, pattern: "save" }
        ]
      },
      {
        title: "Распродажа одежды",
        art: "👗",
        text: "Скидки 70%. Ты находишь вещь, которая вроде нравится, но без неё точно можно обойтись.",
        reflect: "Скидка экономит деньги или заставляет тратить лишнее?",
        money: -12,
        choices: [
          { id: "buy_sale", text: "Купить со скидкой", money: -12, risk: 0, pattern: "spend" },
          { id: "pass", text: "Пройти мимо", money: 0, risk: 0, pattern: "save" }
        ]
      },
      {
        title: "Дорогой кофе и выпечка",
        art: "☕",
        text: "Каждый день по чашке кофе за 300 рублей. В месяце это круглая сумма.",
        reflect: "Мелкие траты не заметны поодиночке, но они складываются. Замечаешь?",
        money: -8,
        choices: [
          { id: "keep_habit", text: "Продолжать", money: -8, risk: 0, pattern: "spend" },
          { id: "cut", text: "Сократить вдвое", money: -4, risk: 0, pattern: "save" }
        ]
      },
      {
        title: "Подписки на стриминги",
        art: "📺",
        text: "Ты подписан на 5 сервисов, но смотришь только один. Списания идут автоматически.",
        reflect: "Автоплатежи удобны, но легко забыть, за что платишь. Проверяешь?",
        money: -10,
        choices: [
          { id: "keep_subs", text: "Оставить всё", money: -10, risk: 0, pattern: "spend" },
          { id: "cancel", text: "Отменить лишнее", money: 5, risk: 0, pattern: "save" }
        ]
      }
    ],

    challenge: [
      {
        title: "Срочный заказ",
        art: "⏰",
        text: "Клиент просит сделать работу за выходные за двойную оплату. Но ты планировал отдохнуть.",
        reflect: "Как ты выбираешь между деньгами и восстановлением?",
        choices: [
          { id: "take_rush", text: "Взять заказ", money: 35, risk: 2, pattern: "invest" },
          { id: "rest", text: "Оставить выходные", money: 0, risk: -1, pattern: "save" },
          { id: "negotiate", text: "Договориться о сроках", money: 15, risk: 0, pattern: "ask" }
        ]
      },
      {
        title: "Конфликт с партнёром",
        art: "⚡",
        text: "В совместном деле назревает конфликт. Можно уступить, настоять на своём или выйти из проекта.",
        reflect: "Как ты ведёшь себя в конфликтах: уступаешь, давишь или ищешь диалог?",
        choices: [
          { id: "stand", text: "Настоять на своём", money: 20, risk: 3, pattern: "invest" },
          { id: "dialog", text: "Искать компромисс", money: 10, risk: 1, pattern: "ask" },
          { id: "exit", text: "Выйти из проекта", money: -5, risk: -1, pattern: "cash" }
        ]
      },
      {
        title: "Неожиданное предложение",
        art: "🤝",
        text: "Знакомый предлагает быструю сделку с большой прибылью, но без договора.",
        reflect: "Как ты относишься к доверию в деньгах?",
        choices: [
          { id: "trust", text: "Согласиться", money: 45, risk: 4, pattern: "invest" },
          { id: "paper", text: "Требовать договор", money: 15, risk: 1, pattern: "ask" },
          { id: "refuse", text: "Отказаться", money: 0, risk: -1, pattern: "cash" }
        ]
      },
      {
        title: "Шанс переехать",
        art: "🚚",
        text: "Появилась возможность переехать в другой город ради карьеры. Страх неизвестности сильный.",
        reflect: "Что для тебя важнее — комфорт знакомого или рост в новом?",
        choices: [
          { id: "move_city", text: "Переезжать", money: 40, risk: 3, pattern: "invest" },
          { id: "remote", text: "Работать удалённо", money: 20, risk: 1, pattern: "ask" },
          { id: "stay_home", text: "Остаться", money: 0, risk: -1, pattern: "cash" }
        ]
      }
    ],

    dreams: [
      // Позиция 1: лёгкие мечты
      { tier: 1, art: "🏕️", title: "Поход в горы", text: "Недельный треккинг с друзьями. Простое, но яркое приключение.", price: 50 },
      { tier: 1, art: "🎸", title: "Музыкальная студия", text: "Купить гитару мечты и записаться на курсы игры.", price: 75 },
      { tier: 1, art: "📚", title: "Личная библиотека", text: "Собрать полку лучших книг по саморазвитию и фантастике.", price: 100 },
      // Позиция 2: средние мечты
      { tier: 2, art: "🏍️", title: "Мотоцикл", text: "Свобода на двух колёсах и выходные за городом.", price: 120 },
      { tier: 2, art: "🎨", title: "Художественная мастерская", text: "Оборудовать уголок для рисования и творчества.", price: 150 },
      { tier: 2, art: "🎤", title: "Выступление на сцене", text: "Подготовить stand-up или музыкальный номер и выйти в люди.", price: 180 },
      // Позиция 3: серьёзные мечты
      { tier: 3, art: "🚗", title: "Автомобиль", text: "Своя машина — независимость и новые возможности.", price: 200 },
      { tier: 3, art: "🏠", title: "Дача", text: "Небольшой домик за городом для семьи и отдыха.", price: 250 },
      { tier: 3, art: "✈️", title: "Кругосветное путешествие", text: "Месяц в разных странах, знакомство с миром.", price: 250 },
      // Позиция 4: большие мечты
      { tier: 4, art: "🏙️", title: "Квартира в центре", text: "Своё жильё в любимом районе города.", price: 300 },
      { tier: 4, art: "🏝️", title: "Дом у моря", text: "Место, куда хочется возвращаться каждый год.", price: 300 },
      { tier: 4, art: "🚀", title: "Свой бизнес", text: "Открыть дело, которое будет приносить доход и вдохновлять.", price: 300 }
    ]
  },

  quickAnswers: [
    "Решение далось легко и уверенно",
    "Сомневался, но выбрал именно это",
    "Хотел бы выбрать иначе",
    "Это отражает мой реальный паттерн",
    "Просто интуиция / импульс",
    "Это был страх, а не расчёт"
  ],
  customPlaceholder: "Напиши свой ответ — что почувствовал, когда выбирал?"
};


export const CELL_META: Record<CellType, { icon: string; color: string; title: string }> = {
  start: { icon: "🏁", color: "#4caf50", title: "Старт" },
  opportunity: { icon: "💡", color: "#2196f3", title: "Возможность" },
  expense: { icon: "💸", color: "#f44336", title: "Расходы" },
  belief: { icon: "🧠", color: "#9c27b0", title: "Убеждение" },
  investment: { icon: "📈", color: "#ff9800", title: "Инвестиция" },
  gift: { icon: "🎁", color: "#00bcd4", title: "Подарок судьбы" },
  market: { icon: "📊", color: "#e91e63", title: "Рынок" },
  dream: { icon: "🌟", color: "#ffd700", title: "Мечта" },
  doodad: { icon: "🛍️", color: "#795548", title: "Безделушка" },
  challenge: { icon: "🔥", color: "#ff5722", title: "Вызов" },
};

export const CELL_INFO: Record<CellType, string> = {
  start: "Вставая на СТАРТ, ты получаешь зарплату.",
  opportunity: "Карточка возможности: выбор повлияет на деньги и риск.",
  expense: "Обязательная трата. Смотри, хватит ли подушки.",
  belief: "Честно закончи фразу — первым, что придёт в голову.",
  investment: "Куда вложить деньги?",
  gift: "Внезапные деньги. Что ты с ними сделаешь?",
  market: "Рыночное событие влияет на твои активы и выбор.",
  dream: "Здесь можно купить финальную мечту. Если не хватает денег — ты банкрот.",
  doodad: "Импульсная трата. Стоит ли она своих денег?",
  challenge: "Сложная ситуация: деньги, время, отношения, риск.",
};

export const PLAYER_COLORS = ["#f59e0b", "#38bdf8", "#f472b6", "#a3e635"];
export const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

export const CARD_META: Record<string, { icon: string; title: string; color: string }> = {
  expense: { icon: "💸", title: "Расходы", color: "#f87171" },
  opportunity: { icon: "🚀", title: "Возможность", color: "#38bdf8" },
  investment: { icon: "📈", title: "Инвестиция", color: "#60a5fa" },
  gift: { icon: "🎁", title: "Подарок судьбы", color: "#a3e635" },
  belief: { icon: "🧠", title: "Убеждение", color: "#c084fc" },
  market: { icon: "📊", title: "Рынок", color: "#f472b6" },
  dream: { icon: "🌟", title: "Мечта", color: "#a78bfa" },
  doodad: { icon: "🛍️", title: "Безделушка", color: "#a8a29e" },
  challenge: { icon: "🔥", title: "Вызов", color: "#fb923c" },
};
