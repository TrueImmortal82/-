"use strict";

const ARIS = {
  _ci: 0,

  hostAdvice(type, card, p) {
    return ARIS_API.hostAdvice(type, card, p || cur());
  },

  patternSummary(p) {
    const m = this.metrics(p);
    const opps = Math.max(1, m.opportunities);
    const lines = [];
    lines.push("Всего решений: " + m.n + ", суммарный денежный поток: " + (m.moneyDelta >= 0 ? "+" : "") + m.moneyDelta + ", суммарный риск: " + (m.riskDelta >= 0 ? "+" : "") + m.riskDelta + ".");
    if (m.opportunities) lines.push("Возможностей: " + m.opportunities + ", безопасных выборов: " + m.safe + ", рискованных: " + m.riskful + ".");
    if (m.invest || m.education) lines.push("Инвестиций в себя/образование: " + m.education + ", прочих инвестиций: " + m.invest + ".");
    if (m.spend || m.save || m.give) lines.push("Подарков судьбы: потратил сразу — " + m.spend + ", отложил — " + m.save + ", инвестировал — " + m.give + ".");
    lines.push("Неожиданных расходов: " + m.expenses + ".");
    if (m.beliefAnswers.length) lines.push("Ответы на убеждения: " + m.beliefAnswers.join(" | "));
    return lines.join("\n");
  },

  async coachComment(entry, p) {
    // Используем ARIS_API: по умолчанию — локальный движок, можно подключить внешний сервис
    return ARIS_API.coachComment(entry, p || cur());
  },

  async fullProfile(p) {
    const log = (p && p.log) ? p.log : (state && state.players ? state.players[state.current].log : []);
    const money = p ? p.money : (cur() ? cur().money : 0);
    const risk = p ? p.risk : (cur() ? cur().risk : 0);
    const turn = p ? p.turn : (cur() ? cur().turn : 0);
    const summary = log.slice(-60).map(function (e) {
      return { cell: e.cell, card: e.cardText, choice: e.choiceText, answer: e.answer, money: e.moneyDelta, risk: e.riskDelta };
    });
    return ARIS_API.fullProfile(p);
  },

  metrics(p) {
    const log = (p && p.log) ? p.log : (state ? state.log : []);
    const m = {
      n: log.length,
      riskDelta: 0,
      moneyDelta: 0,
      safe: 0,
      riskful: 0,
      spend: 0,
      save: 0,
      invest: 0,
      give: 0,
      education: 0,
      opportunities: 0,
      expenses: 0
    };
    log.forEach(function (e) {
      m.riskDelta += e.riskDelta || 0;
      m.moneyDelta += e.moneyDelta || 0;
      switch (e.cell) {
        case "opportunity":
          m.opportunities++;
          if ((e.riskDelta || 0) <= 0) m.safe++;
          if ((e.riskDelta || 0) >= 2) m.riskful++;
          break;
        case "investment":
          m.invest++;
          if (e.pattern === "education" || e.choiceId === "education") m.education++;
          if ((e.riskDelta || 0) >= 3) m.riskful++;
          break;
        case "gift":
          if (e.pattern === "spend") m.spend++;
          if (e.pattern === "save") m.save++;
          if (e.pattern === "invest") m.invest++;
          if (e.pattern === "give") m.give++;
          break;
        case "expense":
          m.expenses++;
          break;
      }
    });
    m.beliefAnswers = log.filter(function (e) { return e.cell === "belief"; }).map(function (e) { return e.answer || e.choiceText || ""; }).filter(Boolean);
    return m;
  },

  analyzeBeliefs(answers) {
    const t = answers.join(" ").toLowerCase();
    const hits = [];
    if (/(нечестн|обман|вор|украл|граб|отбира|за счёт)/.test(t))
      hits.push("В ответе есть идея, что богатство связано с нечестностью. Такое убеждение часто подсознательно тормозит рост дохода.");
    if (/(трудно|сложно|нельзя|невозмож|тяжело|недоступно)/.test(t))
      hits.push("Звучит мысль, что путь к деньгам труден или недоступен. Проверь: это факт или защита от разочарования?");
    if (/(страшн|боюсь|боязнь|опаса)/.test(t))
      hits.push("В формулировке есть тревога рядом с деньгами. Страх — хороший сторож, но плохой начальник.");
    if (/(свобод|время|развит|возможн|интерес|семь)/.test(t))
      hits.push("Деньги для тебя — про свободу и возможности. Это сильная, здоровая мотивация.");
    if (!hits.length)
      hits.push("Формулировка нейтральная. Проговори фразу вслух ещё раз и послушай свои ощущения.");
    return hits;
  },

  heuristicComment(entry, p) {
    const player = p || cur();
    const m = this.metrics(player);
    const ans = entry.answer ? "Ты: «" + cut(entry.answer, 120) + "». " : "";
    const pickV = (arr) => arr[this._ci++ % arr.length];

    // Сначала общий паттерн-совет
    const opps = Math.max(1, m.opportunities);
    if (m.safe / opps > 0.66 && m.opportunities >= 2) {
      return ans + pickV([
        "Ты часто выбираешь безопасный путь. Это защищает, но и тормозит рост. Какой риск ты готов взять уже на следующем ходу?",
        "Большинство твоих возможностей прошло мимо из-за осторожности. Что бы изменилось, если бы один раз ты рискнул?"
      ]);
    }
    if (m.riskful >= 3) {
      return ans + pickV([
        "Ты регулярно идёшь на высокий риск. Это энергично, но проверь: ты считаешь шансы или просто веришь в удачу?",
        "Твой стиль — крупные ставки. Хорошо бы иметь «стоп-лосс» — сумму, за пределами которой ты не рискуешь."
      ]);
    }
    if (m.save >= 2 && m.spend === 0) {
      return ans + pickV([
        "Ты умеешь откладывать — редкое качество. Следующий шаг: дать этим деньгам работать, а не просто лежать.",
        "Подушка растёт, но деньги не приносят доход. Какая малая инвестиция покажется тебе безопасной?"
      ]);
    }
    if (m.spend >= 2 && m.save === 0) {
      return ans + pickV([
        "Любые неожиданные деньги ты сразу тратишь. Попробуй правило: 24 часа перед крупной покупкой.",
        "Твой паттерн — «деньги пришли, деньги ушли». Что останется через месяц после такой удачи?"
      ]);
    }
    if (m.education >= 2) {
      return ans + pickV([
        "Ты инвестируешь в себя — это мощно. Теперь важно не только учиться, но и монетизировать навыки.",
        "Знания — твой приоритет. Какой конкретный навык принесёт тебе первые реальные деньги?"
      ]);
    }
    if (player.money < 0) {
      return ans + pickV([
        "Ты в минусе. Это не провал, а сигнал: финансовой подушки не хватает. С чего начнёшь восстановление?",
        "Минус означает, что любой следующий расход ударит сильнее. Какое одно решение остановит падение?"
      ]);
    }

    switch (entry.cellType) {
      case "belief":
        return this.analyzeBeliefs([entry.answer || entry.choiceText])[0];
      case "expense":
        return ans + pickV([
          "Ты прошёл трату. Насколько твоя подушка сейчас тебя защищает?",
          "Неожиданный расход — норма. Главный вопрос: готов ли ты к следующему?"
        ]);
      case "investment":
        if (entry.choiceId === "education" || entry.pattern === "education")
          return ans + pickV([
            "Вложение в себя окупается. Как применишь это на практике?",
            "Ты выбрал рост. Какой шаг сделаешь уже завтра?"
          ]);
        return ans + pickV([
          "Каждая инвестиция — это голосование за будущее. За какое будущее проголосовал сейчас?",
          "Проверь: это расчёт или надежда? Обе мотивации важны, но лучше знать свою."
        ]);
      case "gift":
        if (entry.pattern === "spend")
          return ans + pickV([
            "Внезапные деньги утекают быстро. Какое правило поможет удержать хотя бы часть?",
            "Лёгкие деньги тратятся легче заработанных. Почему?"
          ]);
        if (entry.pattern === "save")
          return ans + pickV([
            "Ты откладываешь — сильная привычка. А есть ли цель, ради которой копишь?",
            "Подушка важна, но деньги любят конкретику. К чему готовишься?"
          ]);
        if (entry.pattern === "invest")
          return ans + pickV([
            "Ты вкладываешь, а не тратишь. Это сознательный паттерн или импульс?",
            "Инвестиция подарка — хороший ход. Какую доходность считаешь приемлемой?"
          ]);
        if (entry.pattern === "give")
          return ans + pickV([
            "Щедрость — твоя ценность. Как не перейти грань, где помощь другим вредит тебе?",
            "Ты делишься. Это из избытка или из чувства долга?"
          ]);
        return ans + "Интересный выбор. Что ты чувствовал, когда его делал?";
      case "opportunity":
        if ((entry.riskDelta || 0) <= 0)
          return ans + "Ты выбрал безопасный путь. Что мешает тебе рискнуть один раз?";
        if ((entry.riskDelta || 0) >= 2)
          return ans + "Ты готов рисковать ради роста. Худший сценарий просчитан или это ставка на удачу?";
        return ans + pickV([
          "Взвешенный подход. В жизни он тебе тоже помогает?",
          "Ты ищешь баланс между ростом и безопасностью. Что легче принять: меньше денег или больше тревоги?"
        ]);
    }
    return "Расскажи подробнее — что стояло за этим выбором?";
  },

  heuristicProfile(p) {
    const m = this.metrics(p);
    const money = p ? p.money : (cur() ? cur().money : 0);
    const risk = p ? p.risk : (cur() ? cur().risk : 0);
    const dreams = (p && p.dreams) ? p.dreams : [];
    const parts = [];

    const fin = money >= 100 ? "Тебе удалось нарастить капитал" : money < 0 ? "Ты закончил игру с долгом" : "Ты держишься в плюсе, но запас невелик";
    parts.push('<div class="profile-section"><h4>1. Общая картина</h4><p>' + fin + ": " + money + " монет, уровень риска " + risk + ". За " + m.n + " решений суммарный поток денег составил " + (m.moneyDelta >= 0 ? "+" : "") + m.moneyDelta + " монет.");
    if (dreams.length) {
      parts.push(" Куплено мечт: " + dreams.length + " на сумму " + dreams.reduce(function (s, d) { return s + d.price; }, 0) + " монет.");
    }
    parts.push("</p></div>");

    const patterns = [];
    const opps = Math.max(1, m.opportunities);
    if (m.safe / opps > 0.6 && m.opportunities >= 2) patterns.push("Ты явно избегаешь риска — даже там, где он оправдан. Возможно, страх потери мешает тебе расти.");
    if (m.riskful >= 3) patterns.push("Ты регулярно берёшь высокий риск. Убедись, что это стратегия, а не азарт.");
    if (m.save >= 2 && m.spend === 0) patterns.push("Ты умеешь откладывать — подушка безопасности у тебя формируется.");
    if (m.spend >= 2 && m.save === 0) patterns.push("Внезапные деньги ты часто тратишь сразу. Проследи: уходит ли так и обычный доход?");
    if (m.education >= 1) patterns.push("Ты вкладываешься в себя — это самая выгодная инвестиция.");
    else if (m.invest === 0 && m.education === 0) patterns.push("Пока ты не инвестируешь в себя. А ведь навыки — главный актив.");
    if (m.give >= 2) patterns.push("Щедрость — твоя ценность. Важно, чтобы она не разрушала твою устойчивость.");
    if (money < 0) patterns.push("Финансовая подушка отсутствует: даже малый удар ставит тебя в минус.");
    if (m.expenses >= 3) patterns.push("Неожиданные расходы случались часто — без буфера игра превращается в выживание.");
    if (dreams.length >= 2) patterns.push("Ты активно инвестируешь в мечты — это говорит о ясных желаниях.");
    else if (dreams.length === 0) patterns.push("Мечты пока не куплены — возможно, ты боишься крупных целей или предпочитаешь ликвидность.");
    parts.push('<div class="profile-section"><h4>2. Повторяющиеся стратегии</h4><ul>' +
      (patterns.length ? patterns.map(function (p) { return "<li>" + p + "</li>"; }).join("") : "<li>Заметных повторов пока мало — сыграй ещё партию, чтобы Ведущий увидел паттерны.</li>") +
      "</ul></div>");

    const beliefs = this.analyzeBeliefs(m.beliefAnswers);
    parts.push('<div class="profile-section"><h4>3. Возможные ограничивающие убеждения</h4><ul>' + beliefs.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul></div>");

    const strengths = [];
    if (m.save >= 1) strengths.push("Умеешь откладывать и сопротивляться импульсам.");
    if (m.education >= 1) strengths.push("Вкладываешься в рост — это редкое и ценное качество.");
    if (m.give >= 1) strengths.push("Щедрость делает тебя богаче не только в деньгах.");
    if (m.safe / opps >= 0.5 && m.opportunities >= 2) strengths.push("Осторожность помогает избегать катастроф.");
    if (m.riskful >= 2) strengths.push("Готов действовать ради роста, не боишься решений.");
    if (dreams.length) strengths.push("Умеешь формулировать и покупать свои мечты.");
    if (!strengths.length) strengths.push("Ты играешь и рефлексируешь — уже это шаг к осознанности.");
    parts.push('<div class="profile-section"><h4>4. Сильные стороны</h4><ul>' + strengths.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul></div>");

    const advice = [];
    if (m.safe / opps > 0.6 && m.opportunities >= 2) advice.push("Поставь себе правило: на каждые два безопасных выбора делай один расчётный риск.");
    if (m.riskful >= 3) advice.push("Прежде чем рисковать, проговори вслух: «Что я потеряю в худшем случае?» — и только потом решай.");
    if (m.spend >= 2 && m.save === 0) advice.push("Введи правило 24 часов: любая незапланированная покупка откладывается на сутки.");
    if (m.save >= 2 && m.invest === 0 && m.education === 0) advice.push("Подушка готова — пора направить часть накоплений в навык или актив, который приносит доход.");
    if (money < 0) advice.push("Сначала закрой минимум: найди один источник дохода или сократи одну регулярную трату.");
    if (m.expenses >= 3 && money < 30) advice.push("Создай аварийный резерв хотя бы на 3–5 неожиданных расхода — это изменит всю игру.");
    if (dreams.length === 0) advice.push("Запиши три свои мечты и цены на них — так появится первая финансовая цель.");
    if (p && p.bankrupt) advice.push("Банкротство — не конец, а сигнал. В следующей партии попробуй сохранять запас в 30+ монет перед крупными покупками.");
    if (!advice.length) advice.push("Продолжай играть и отмечать, какие решения даются легко, а какие — через сопротивление.");
    parts.push('<div class="profile-section"><h4>5. Советы Ведущего</h4><ul>' + advice.map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul></div>");

    if (dreams.length) {
      const dreamList = dreams.map(function (d) { return d.art + " " + d.title + " (" + d.price + " монет)"; }).join("</li><li>");
      parts.push('<div class="profile-section"><h4>6. Мечты, которые ты купил</h4><ul><li>' + dreamList + "</li></ul></div>");
    }

    return parts.join("");
  }
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cut(s, n) {
  s = String(s);
  return s.length > n ? s.slice(0, n) + "…" : s;
}
