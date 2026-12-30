(() => {
  const $ = id => document.getElementById(id);
  const { levels, palette } = CAMPAIGN;
  const { specs, group, preview } = DEMO;
  const aliases = { barriers: 'gates', block_pipe: 'dispensers', block_pipes: 'dispensers' };
  const features = level => level.features.map(key => aliases[key] || key);
  const levelLink = n => '<a href="levels.html#' + n + '">№' + n + '</a>';
  const linked = text => text.replace(/№(\d+)/g, (_, n) => levelLink(n));
  const normalize = value => value.trim().toLowerCase().replaceAll('ё', 'е');

  // Размер и границы боковых стен заданы у №120 в campaign/pack_0081.gd.
  const lesson = levels.find(level => level.n === 120);
  const { picture, size, cells } = lesson;
  const start = 4, end = 28;
  function showWalls(count) {
    const targets = new Set();
    function scan(x, y, dx, dy) {
      for (let step = 0; step < size; step++, x += dx, y += dy) {
        if (palette[picture[y][x]]) {
          targets.add(y * size + x);
          return;
        }
      }
    }
    for (let i = 0; i < size; i++) {
      scan(i, 0, 0, 1);
      scan(i, size - 1, 0, -1);
      const gap = i < start || i >= end;
      if (gap || count < 1) scan(0, i, 1, 0);
      if (gap || count < 2) scan(size - 1, i, -1, 0);
    }
    let purple = 0;
    const blocks = [];
    picture.forEach((row, y) => [...row].forEach((key, x) => {
      if (!palette[key]) return;
      const visible = targets.has(y * size + x);
      if (key === 'P' && visible) purple++;
      blocks.push(`<rect class="${visible ? 'lit' : 'shade'}" fill="${palette[key]}" x="${x}" y="${y}" width=".95" height=".95" rx=".13"/>`);
    }));
    for (const x of [-2.7, size + .7].slice(0, count)) {
      for (let y = start; y < end; y += 2) {
        blocks.push(`<g class="timber" transform="translate(${x} ${y})"><rect rx=".28" width="2" height="1.93" fill="#b86633"/><rect rx=".28" width="2" height="1.56" fill="#f3b568"/><path d="M.23 .35H1.7M.44 1.05h1" fill="none" stroke="#ffe0a2" stroke-width=".15"/></g>`);
      }
    }
    const label = [
      'Без стен доступны обе башни',
      'Закрыт боковой подход к левой башне',
      'Закрыты боковые подходы к башням'
    ][count];
    $('castle').innerHTML = `<title id="drawing-title">${label}. На старте доступны ${targets.size} из ${cells} блоков.</title>` + blocks.join('');
    $('contact-count').textContent = 'Доступно ' + targets.size + ' из ' + cells + ' блоков';
    $('contact-note').textContent = [
      'Проба без стен. С боков видны фиолетовые блоки обеих башен. Всего их ' + purple + '.',
      'Проба с левой стеной. Справа пока видны фиолетовые блоки. Их осталось ' + purple + '.',
      'Так в игре. Фиолетовые блоки пока закрыты. В первом ряду всех четырёх вариантов стоят красные и бирюзовые панды. У обеих есть цели.'
    ][count];
    document.querySelectorAll('[data-walls]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.walls) === count));
  }
  document.querySelector('.switch').addEventListener('click', event => {
    const button = event.target.closest('[data-walls]');
    if (button) showWalls(Number(button.dataset.walls));
  });
  showWalls(2);

  const rules = {
    hidden: {
      brief: 'Спрятать цвет и заряд одиночной панды за первым рядом.',
      place: 'Выбрать панду вне связки и бамбуковой рощи. Пока она стоит в глубине, виден вопросительный знак. Когда выйдет вперёд, игрок узнает цвет и заряд.',
      now: 'На №8 в каждом варианте спрятана одна панда во втором ряду. На уроке длинной очереди №65 первые два ряда открыты, а в выделенной колонке их цвета различаются.',
      vary: 'Чередовать глубину и число скрытых мест. Оставлять достаточно видимых панд, чтобы игрок мог заранее выбрать, какой цвет сохранить в запасе.',
      check: 'Пройти очередь с закрытыми подсказками. Убедиться, что есть полезный запуск до раскрытия и следующий ход после него.'
    },
    2: {
      alias: 'Пара двойка',
      brief: 'Связать двух соседей по решению в соседних колонках.',
      place: 'Оставить обеих панд видимыми. Для запуска вся пара должна быть доступна и на ленте нужно два места. Связь сохраняется в запасе. Опустевшая панда ждёт, пока у второй закончатся заряды.',
      now: 'На №14 пара сразу впереди. На №24 в каждой из четырёх очередей по четыре пары.',
      vary: 'Поставить одну панду глубже другой. Дать игроку полезный способ освободить её колонку, пока напарница ждёт.',
      check: 'Убедиться, что пару можно собрать, выпустить и при необходимости снова запустить из запаса. Проверить место для обоих возвращений.'
    },
    plates: {
      brief: 'Объединить прямоугольник одного цвета в плитку с общим счётчиком.',
      place: 'Нужны минимум две соседние клетки и хотя бы одно дополнительное попадание. Площадь плюс защита дают не более 20 ударов. Выстрел по любой части уменьшает одно число. До нуля вся плитка закрывает свои линии.',
      now: 'На №30 пять плиток размером 3×3. Каждая требует 9 + 1 = 10 попаданий. Для мозаики из 756 клеток во всех вариантах предусмотрен 761 заряд.',
      vary: 'Чередовать маленькие и крупные плитки, разносить группы. Дугу, круг или контур предмета собрать из отдельных прямоугольников, у каждого свой счётчик.',
      check: 'Проверить читаемость соседних чисел на телефоне. Найти доступную грань каждой плитки и убедиться, что её цвет получит достаточно зарядов.'
    },
    vaults: {
      brief: 'Оставить под ключ окно 2×2 внутри рисунка и запереть нужную панду.',
      place: 'Выбрать сплошной участок 4×4 из свободных блоков. Вырезать центральные 2×2 под ключ. Привязать к нему замок по цвету. Для открытия достаточно расчистить одну прямую линию от любого края к окну.',
      now: 'На №40 один жёлтый ключ и замок у первой панды левой колонки. Связок на уроке нет.',
      vary: 'Выбрать востребованный цвет, у которого мало замен. Сдвигать окно глубже в рисунок, сохраняя достижимый проход к нему.',
      check: 'Путь к ключу должен открываться без запертой панды. Сравнить игру с блокировкой и без неё на той же мозаике, чтобы увидеть, меняет ли замок решение.'
    },
    timer: {
      alias: 'Таймер отсчёт',
      brief: 'Подбирать время по прохождению всех очередей и проверять как сложную карту.',
      place: 'Для второй сотни измеряют все четыре очереди на ×1. Самое долгое успешное прохождение делят на долю времени без запаса и округляют вверх до ближайших пяти секунд. Например, при 20% запаса из 93 секунд получится 93 ÷ 0,8 = 116,25 секунды. На таймер ставят 120 секунд.',
      now: 'На №41 даётся 150 секунд, все панды видимы и одиночны. На №61 даётся 115 секунд, связок нет, скрыты от одной до трёх панд.',
      vary: 'Сложность регулируют очередью и запасом времени. Даже при метке «Средний» обязательна защита от игры без планирования.',
      check: 'Старт на ×1. Ручное ×2 недоступно. Когда остаётся не больше пяти панд во всей партии, лента ускоряется автоматически, отсчёт идёт как обычно. Проверить остаток времени, паузы на уроке и возврат прежней скорости после выхода.'
    },
    3: {
      alias: 'Тройка',
      brief: 'Отвести три соседние колонки и три свободных места на ленте.',
      place: 'Взять три последовательные панды из решения. Поставить по одной в соседние колонки, оставить их цвета открытыми. Запуск всей группы возможен, когда все три доступны.',
      now: 'На №50 первая тройка стоит впереди в каждом варианте. На №58 рядом с задачей на ворота есть тройка и отдельная пара.',
      vary: 'Менять глубину участников. В трёх колонках связка занимает весь передний ряд. В четырёх можно оставить свободную колонку для другого хода.',
      check: 'Проверить, можно ли вывести третью панду вперёд без двух ожидающих и вернуть всю группу при остатке зарядов.'
    },
    gates: {
      alias: 'Шлагбаум планка',
      brief: 'Закрыть планкой путь к нужному цвету. Попадания цвета планки укорачивают её.',
      place: 'Поставить от одной до четырёх планок, максимум одну на сторону. Сторону оставить свободной от стены. Длина от трёх клеток до длины стороны. Смещение и длина вместе должны уместиться на краю.',
      now: 'На №55 снизу закрыто пять линий. На №75 у планок длины 10 и 24 клетки, на №92 — 18 и 7.',
      vary: 'Менять край, длину, смещение и конец крепления. Свободный конец движется к приводу. Каждый удар открывает следующую линию сразу. В заряды цвета включить полную длину всех его планок.',
      check: 'Сравнить первый ход с планкой и без неё. Проверить, какие цели открываются у свободного конца и меняется ли выбор следующей панды. На уроке в каждой из четырёх очередей у подсказанной панды должно хватить зарядов на открытие.'
    },
    dispensers: {
      alias: 'Труба восстановления',
      brief: 'Выделить корпусу собственные клетки и оставить снаружи цели его цвета.',
      place: 'Вырезать участок 4×4 или 6×6 под каждый корпус. Оставить путь от края. Когда генератор открыт, он возвращает блоки своего цвета на освободившиеся места. У каждого собственный запас из восьми блоков.',
      now: 'На №70 один маленький корпус. На №77 соседствуют 6×6 и 4×4. Запас двух генераторов добавляет 16 попаданий к 1037 блокам. На №79 оба корпуса одного цвета.',
      vary: 'Сочетать несколько размеров и цветов, менять положение. Сложить запасы по цветам. Для двух одинаковых генераторов нужно исключить одновременную отправку на одну клетку.',
      check: 'Проследить за общими целями. При отправке последнего блока корпус исчезает, а блок должен долететь. Убедиться, что до него можно добраться.'
    },
    hidden_blocks: {
      alias: 'Скрытые блоки контур',
      brief: 'Скрыть цвет клетки, до которой в начале нет прямого выстрела.',
      place: 'Выбрать уже существующий блок за видимыми клетками. Пока он закрыт со всех сторон, виден вопрос. Как только блок станет первым на открытой линии, появится его цвет.',
      now: 'На №85 скрыта одна клетка. На №122 тайники закрывает змея. На №125 скрыты две группы по шесть клеток, на №129 — две группы по четыре.',
      vary: 'Пробовать цельные группы в разных частях рисунка, внутренний контур или дугу вдоль поворота змеи. Контур проходит рядом с телом. В местах, открытых с края на старте, оставить разрывы.',
      check: 'Сверить момент раскрытия каждой группы. Видимые детали рисунка должны подсказывать разумный ход, даже если игрок впервые видит эту карту.'
    },
    snake: {
      alias: 'Змеи змейка',
      brief: 'Перекрыть доступ к полезным блокам. Провести непрерывный одноцветный путь от гнезда к голове.',
      place: 'Выделить минимум две клетки. Каждый шаг идёт по общей стороне, без диагоналей, повторов и пересечений. Змея занимает путь целиком. Попадание её цвета по любой доступной части убирает клетку у головы.',
      now: 'Знакомство на №100. На №108 зелёная и голубая змеи отступают независимо. У каждой своё гнездо, свой маршрут и остаток длины.',
      vary: 'Начинать с цели за головой и подбирать повороты под рисунок. Исключить случайные маршруты. Сейчас карта поддерживает одну или две змеи. Для третьей потребуется изменить формат и обработку выстрелов.',
      check: 'Сравнить первый ход со змеёй и без неё. Убедиться, что голова закрывает нужные клетки и при отступлении открывает полезную линию. На поворотах сверить тело с клетками пути.'
    },
    4: {
      alias: 'Четвёрка',
      brief: 'Проверить, хватит ли места сразу четырём пандам при почти занятой ленте.',
      place: 'Выбрать четыре соседние колонки и четыре идущие подряд панды из решения. Показать их цвета. Для старта нужны все четыре участника и четыре свободных места.',
      now: 'На №110 в каждом варианте четвёрка занимает весь первый ряд, а ниже есть ещё одна связка из трёх панд.',
      vary: 'В пяти колонках оставить игроку соседний одиночный запуск. В четырёх проверить порядок освобождения ряда до сбора всей четвёрки.',
      check: 'На обычной ленте из пяти мест может оставаться только одна посторонняя панда. Проверить, куда вернутся четыре участника и удастся ли запустить их повторно.'
    },
    walls: {
      alias: 'Стены секции',
      brief: 'Перекрыть направление выстрела и сохранить другой подход к каждой цели.',
      place: 'Вдоль края поставить длинную стену из крупных деревянных секций. Выбрать сторону, начало и длину. Оставить просвет до ленты. Стена остаётся до конца, закрытую линию панда пропускает без расхода заряда.',
      now: 'На №120 слева и справа по 12 секций 2×2. Они закрывают линии с 5-й по 28-ю. У краёв остаётся по четыре свободные линии. Сверху и снизу открыта вся ширина.',
      vary: 'Короткие участки и мини-секции 1×1 запланированы только внутри мозаики и для редких случаев. Для них нужны собственные клетки и отдельная поддержка внутренних стен в игре.',
      check: 'Проверить каждую цель с доступной стороны. В будущей внутренней стене блоки перед ней должны оставаться доступными, а через разрыв выстрел должен проходить.'
    },
    egg_boxes: {
      alias: 'Яйца лотки лоток',
      brief: 'Отвести место всему лотку и посчитать прочность каждого яйца один раз.',
      place: 'Поставить лоток рядом с рисунком или в вырезе без обычных блоков под ним. Сложить удары по цветам яиц. Пустая лунка закрывает линию, пока в этой коробке остаётся хотя бы одно яйцо.',
      now: 'На №140 и десяти следующих картах с яйцами стоит по одному лотку на шесть мест. На лунку приходится одна клетка, на яйцо два попадания. Всего нужно 12 попаданий по яйцам.',
      vary: 'В отдельной пробе из ролика лунка занимает 2×2 клетки. Есть коробки на 2, 4, 6 и 8 яиц с прочностью от 2 до 4 ударов у каждого. Возможны несколько лотков. В кампании урок о первой трещине проверен во всех четырёх очередях №140.',
      check: 'Пройти обе концовки. Если сначала очищена мозаика, последнее треснувшее яйцо удерживает победу. Если первыми разбиты яйца, нужно добить оставшиеся блоки. Проверить освобождение каждой коробки отдельно.'
    },
    5: {
      alias: 'Пятёрка',
      brief: 'Подготовить целиком свободную ленту к запуску сразу пяти панд.',
      place: 'Отвести по одной видимой участнице в каждой из пяти колонок. Связать соседок по решению. Вся группа должна одновременно стать доступной. Для запуска нужны все пять базовых мест.',
      now: 'На №160 пятёрка уже в первом ряду всех четырёх вариантов. На №178 и №191 до части участниц сначала надо добраться.',
      vary: 'В повторных задачах сдвигать глубину одной или нескольких панд. Заранее оставить полезные ходы в этих колонках, чтобы их можно было освободить.',
      check: 'Дождаться освобождения ленты без покупки дополнительного места. Проверить полный возврат группы в запас из пяти мест и следующий совместный запуск.'
    },
    pipes: {
      alias: 'Роща бамбук трубы выдачи',
      brief: 'Спрятать непрерывный конец колонки за рощей с отдельным счётчиком.',
      place: 'Оставить перед рощей видимых панд. Внутри идут только одиночные панды без замков и дополнительной маскировки. Когда перед рощей никого нет, выходит ровно одна. Число у рощи показывает остаток, у панды — заряд.',
      now: 'На №171 закрыта одна колонка из пяти, на №176 три из четырёх. На №194 и №197 закрыты все три. На №180 вместе с рощей на поле есть генератор блоков.',
      vary: 'Чередовать смешанные и полностью закрытые очереди. Менять количество и расположение рощ. В открытой колонке игрок видит следующие цвета, в закрытой может планировать только по пандам впереди.',
      check: 'Сверить остатки панд и зарядов, включая запас каждой рощи. При одновременном освобождении колонок выходы независимы. Перемешивание сохраняет содержимое. После последней выдачи роща исчезает.'
    },
    glacier: {
      alias: 'Лёд заморозка',
      brief: 'Оставить снаружи достаточно блоков, чтобы снять защиту со всего участка.',
      place: 'Выделить внутри поля один прямоугольник свободных блоков. Назначить положительный счётчик в пределах числа внешних блоков. Каждая разрушенная снаружи клетка любого цвета снимает единицу. При нуле весь участок открывается.',
      now: 'На №200 ледник закрывает центр 10×10. Для оттаивания нужно уничтожить 47 внешних блоков. Урок начинается с выстрела по блоку сбоку от подсвеченного льда.',
      vary: 'Подбирать площадь и порог вместе с очередью. Оставить доступные цвета снаружи и сохранить нужные заряды для освобождённого центра.',
      check: 'Проверить первое действие во всех вариантах и возможность набрать порог без стрельбы по центру. После таяния убедиться, что оставшиеся блоки достижимы.'
    }
  };

  // Один и тот же набор названий, групп и роликов используется в «Препятствиях».
  const library = $('library');
  const keys = [...new Set(levels.flatMap(features))];
  // Урок задаёт границу для новых сочетаний. Реальные расстановки показываем отдельно.
  const lessonKeys = {2:'pair', 3:'triple', 4:'quad', 5:'quint', vaults:'keys', plates:'durability', dispensers:'generators', glacier:'ice'};
  const opening = Object.fromEntries(keys.map(key => [key,
    levels.find(level => level.lesson === (lessonKeys[key] || key))?.n ?? Infinity
  ]));
  const cards = keys.map(key => {
    const rule = rules[key];
    const maps = levels.filter(level => features(level).includes(key));
    const name = specs[key][0];
    const category = group(key);
    const card = document.createElement('details');
    card.className = 'rule';
    card.id = 'rule-' + key;
    card.innerHTML = `
      <summary>
        <span class="index">${Number.isFinite(opening[key]) ? '№' + opening[key] : 'План'}</span>
        <span class="description"><strong>${name}</strong><span>${rule.brief}</span></span>
        <span class="kind">${category}</span>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
      </summary>
      <div class="rule-body">
        <div class="copy">
          <h3>Как разместить</h3><p>${rule.place}</p>
          <h3>В кампании</h3><p>${linked(rule.now)}</p>
          <h3>Как менять задачу</h3><p>${linked(rule.vary)}</p>
          <p class="test"><b>Проверка.</b> ${rule.check}</p>
        </div>
        <div class="examples-media">
          <div class="clip"></div>
          <a class="to-catalog" href="obstacles.html#${key}">Все уровни с механикой · ${maps.length} →</a>
        </div>
      </div>`;
    if (key === 'timer') card.querySelector('h3').textContent = 'Как рассчитать время';
    const clip = card.querySelector('.clip');
    function pause() {
      clip.querySelectorAll('audio,video').forEach(player => { if (!player.paused) player.pause(); });
    }
    card.addEventListener('toggle', () => {
      if (card.open && !clip.firstChild) clip.innerHTML = preview(key);
      if (!card.open) pause();
    });
    library.append(card);
    return { key, category, card, pause, search: normalize([name, rule.alias, rule.brief].join(' ')) };
  });

  const shortName = key => ({2:'Пара', 3:'Тройка', 4:'Четвёрка', 5:'Пятёрка', timer:'Таймер'})[key] || specs[key][0];
  const ruleLink = key => `<a href="#rule-${key}">${shortName(key)}</a>`;
  const usedInQueue = (variant, key) => key === 'hidden' ? variant.hide : key === 'pipes' ? variant.pipes : variant.pairs[key];

  // Это разборы для проектирования. Состав и очереди реальной карты берём отдельно из CAMPAIGN.
  const ideas = [
    ['hidden','2','Оставь пару открытой. Спрячь одну одиночную панду за соседкой. Игрок решит, раскрыть ли её цвет до запуска пары или сразу освободить две колонки.'],
    ['plates','hidden','Оставь на виду панду цвета плитки. Спрячь другую панду во втором ряду. Игрок сможет сначала ослабить плитку или открыть новый цвет для следующего хода.'],
    ['plates','2','Подбери пару так, чтобы первая панда разбила плитку, а вторая попала в блок за ней. Проверь порядок выхода и два места на ленте.'],
    ['vaults','plates','Закрой плиткой один прямой путь к ключу. Оставь видимый цвет плитки в очереди. Сравни короткий путь через плитку с обходом к другой стороне ключа.'],
    ['vaults','2','Поставь пару перед одиночной пандой с замком в одной из колонок. Подбери цвета пары так, чтобы она помогала расчистить путь к ключу.'],
    ['plates','3','Пусть первая участница тройки ослабит плитку, пока две другие работают по открытым краям. Оставь путь к оставшимся блокам на следующем круге.'],
    ['gates','plates','Закрой воротами короткий путь к плитке. Пусть до другой её стороны можно добраться через обычные блоки. Сравни расход зарядов на оба пути.'],
    ['gates','2','Подбери цвет первой панды под планку, а второй под блок за свободным концом. Проверь, успевает ли линия открыться к выстрелу второй панды.'],
    ['dispensers','gates','Оставь генератор за планкой, а клетки его цвета снаружи корпуса. Игрок выбирает, когда открыть проход и начать восстановление блоков.'],
    ['dispensers','hidden','Покажи панду цвета генератора. Следующий подходящий цвет спрячь за одиночной пандой. Проверь, можно ли придержать видимую панду для восстановленных блоков.'],
    ['hidden_blocks','plates','Спрячь небольшую группу за плиткой. До её разрушения закрой остальные прямые линии к группе. После последнего попадания новый цвет подскажет следующий запуск.'],
    ['hidden_blocks','3','Размести скрытую группу за открытой полосой. Дай игроку увидеть её цвет до решения, занимать ли сразу три места на ленте.'],
    ['snake','hidden_blocks','Спрячь группу за головой змеи на соседних клетках. Попадание по видимому изгибу сдвинет голову и покажет цвет следующей цели.'],
    ['snake','hidden','Оставь первую панду цвета змеи на виду. Следующая панда раскроется, когда игрок освободит её колонку. Проверь, что у отступившей головы появится полезная цель.'],
    ['snake','4','Поставь одну панду цвета змеи в четвёрку. Дай игроку заранее увидеть, какая часть мозаики освободится после отступления головы. Проверь возврат всей группы.'],
    ['walls','snake','Закрой боковой подход к телу длинной стеной. Оставь доступный сверху изгиб. Попадание сдвинет голову и откроет новую линию. Проверь путь до самого гнезда.'],
    ['walls','hidden','Сохрани в первом ряду видимую панду, которая достанет до цели с открытой стороны. Спрячь следующий цвет глубже и проверь, что он полезен после расчистки края.'],
    ['egg_boxes','walls','Выдели лотку отдельную площадь рядом с длинной стеной. У каждого яйца должен остаться подход с другой стороны. Проверь проход через лоток после последнего яйца.'],
    ['egg_boxes','2','Оставь у края два яйца разных цветов и подбери под них пару. Проверь, хватит ли зарядов на второй удар и откроется ли проход после последнего яйца.'],
    ['egg_boxes','5','Оставь несколько доступных яиц к моменту сбора пятёрки. Подбери цвета участников под яйца и соседние блоки. Проверь, что можно освободить всю ленту.'],
    ['egg_boxes','pipes','Поставь перед рощей панду цвета доступного яйца. Оставь рядом открытые колонки, чтобы игрок мог сохранить заряд для второго удара. Позже можно закрыть все колонки. Проверь, что до последнего яйца хватает зарядов без угадывания.'],
    ['dispensers','pipes','Дай игроку увидеть цвет генератора и первую полезную панду перед рощей. Сверь остаток блоков в корпусе и панд внутри рощи. Счётчики работают независимо.']
  ].map(([first, second, action]) => ({
    first, second, action, after: Math.max(opening[first], opening[second]),
    kind: group(first) + ' + ' + group(second).toLowerCase()
  })).sort((a,b) => b.after - a.after);

  const firstMove = {
    hidden: 'Спрячь одну панду во втором ряду. После запуска первой игрок увидит, как открываются цвет и заряд следующей.',
    2: 'Поставь одну пару в первый ряд соседних колонок. Покажи, что для совместного запуска нужны два места.',
    plates: 'Дай попасть по прочному блоку его цветом. Число уменьшается после каждого попадания. Вся плитка исчезает только после последнего удара.',
    vaults: 'Оставь один ключ и замок. Дай расчистить прямую линию к ключу без помощи запертой панды.',
    timer: 'Дай освоиться с отсчётом на открытой очереди одиночных панд. Проверь запас времени в каждом варианте.',
    3: 'Поставь тройку в первый ряд. Сразу покажи совместный запуск на три места.',
    gates: 'Дай открыть пять линий снизу. Первой панде должно хватить зарядов нужного цвета.',
    dispensers: 'Покажи один корпус 4×4 и доступную клетку его цвета. Игрок увидит, как на освобождённое место возвращается блок.',
    hidden_blocks: 'Спрячь одну клетку за видимыми блоками. Выбери первый ход так, чтобы игрок увидел, когда раскрывается цвет.',
    snake: 'Покажи доступный участок тела. После попадания должно быть видно отступление головы к гнезду.',
    4: 'Оставь всю четвёрку впереди. Игрок увидит, что связка занимает четыре места на ленте.',
    walls: 'Закрой боковые линии длинными стенами. Дай первый полезный выстрел сверху или снизу.',
    egg_boxes: 'Оставь доступное яйцо нужного цвета. Первый удар даёт трещину, второй разбивает яйцо. Покажи, когда освободится весь лоток.',
    5: 'Покажи пятёрку в первом ряду. Оставь ленту свободной для запуска всех пяти панд.',
    pipes: 'Начни с одной рощи. Дай убрать последнюю панду перед ней и увидеть, как следующая выходит из бамбука.',
    glacier: 'Подсвети лёд и покажи удар по внешнему блоку. Игрок увидит, как уменьшается счётчик ледника.'
  };
  // После первого круга в первой очереди кампании.
  const drafts = {
    121: ['gates', 'Верхний проход у енота', 'Оранжевая панда сдвигает верхнюю планку. Для голубой панды открывается 1 блок на лбу енота.'],
    122: ['snakes', 'Тайники у храма', 'Бирюзовая панда укорачивает змею. За головой у правой колонны становятся доступны 3 тайника.'],
    125: ['gates', 'Два пути к начинке', 'Красная панда открывает сверху 5 зелёных блоков. Если сначала выпустить оранжевую, слева откроются 4.'],
    128: ['snakes', 'Кромка водопада', 'Жёлтая панда укорачивает змею. Снизу открывается путь к 6 бирюзовым блокам воды.'],
    130: ['gates', 'Фары пожарной машины', 'Красная панда сдвигает правую планку. Жёлтая панда получает прямой доступ к 5 блокам фар.'],
    133: ['gates', 'Синяя грань куба', 'Красная панда открывает проход справа. Синей панде становятся доступны 4 блока на грани куба.'],
    134: ['snakes', 'Мордочка динозавра', 'Красная панда укорачивает змею справа. Чёрная панда теперь может попасть в 4 тёмных блока на мордочке.'],
    136: ['gates', 'Два края звезды', 'Белая панда открывает снизу 7 тёмных блоков. Если начать с оранжевой панды, сверху откроются 8 блоков окантовки.'],
    138: ['snakes', 'Полоса под замком', 'Салатовая панда отводит голову змеи от правого края сундука. Открываются 4 голубых блока под замком.']
  };
  for (const [n, [kind, title]] of Object.entries(drafts)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.pick = n;
    button.textContent = '№' + n;
    button.setAttribute('aria-label', 'Уровень №' + n + ' · ' + title);
    button.setAttribute('aria-controls', 'pick-draft');
    $('draft-' + kind).append(button);
  }

  const pickNumber = $('pick-number'), pickRange = $('pick-range'), pickLesson = $('pick-lesson');
  const pickPair = $('pick-pair'), pickVariant = $('pick-variant');
  const requested = Number(new URLSearchParams(location.search).get('level'));
  let chosen = Number.isInteger(requested) && requested >= 1 && requested <= levels.length ? requested : 30;
  const lessonName = n => {
    const key = keys.find(k => opening[k] === n);
    const level = levels[n - 1];
    return key && !level.extraLesson ? shortName(key) : DIFFICULTY.levels[n - 1].lesson;
  };
  pickLesson.add(new Option('Перейти к уроку', ''));
  levels.filter(l => l.lesson).forEach(l => pickLesson.add(new Option('№' + l.n + ' · ' + lessonName(l.n), l.n)));

  function showActual() {
    const level = levels[chosen - 1], idx = Number(pickVariant.value);
    const variant = level.variants[idx];
    const current = features(level).filter(key => group(key) !== 'Очередь' || usedInQueue(variant, key));
    const lines = ['Поле', 'Очередь', 'Время'].map(kind => {
      const present = current.filter(k => group(k) === kind);
      if (kind === 'Время' && !level.time) return '';
      const values = present.map(key => {
        if (key === 'pipes') {
          const groves = variant.q.filter(column => column.some(p => p[2] & 2)).length;
          return ruleLink(key) + ' · закрыто колонок ' + groves + ' из ' + level.cols + ', панд в запасе ' + variant.pipes;
        }
        const count = key === 'timer' ? level.time + ' с' : group(key) === 'Очередь' ? usedInQueue(variant, key) : '';
        return ruleLink(key) + (count ? ' · ' + count : '');
      });
      return `<div><dt>${kind}</dt><dd>${values.join('<br>') || 'Без усложнений'}</dd></div>`;
    });
    $('pick-facts').innerHTML = `
      <dl>${lines.join('')}</dl>
      <p>Колонок ${level.cols} · Панд ${variant.pandas}</p>
      <a href="levels.html?level=${level.n}&amp;variant=${idx + 1}#${level.n}">Открыть эту расстановку →</a>`;
  }
  function showIdea() {
    const idea = ideas[pickPair.value];
    $('pick-example').innerHTML = idea ? `
      <p class="kind-line">${idea.kind} · После №${idea.after}</p>
      <p>${idea.action}</p>
      <p class="paired">${ruleLink(idea.first)}<span>+</span>${ruleLink(idea.second)}</p>` : '';
  }
  function optionsFor(level) {
    if (level.lesson || level.time || DIFFICULTY.levels[level.n - 1].rest) return [];
    return ideas.filter(idea => idea.after < level.n && [idea.first, idea.second].every(key =>
      !/^\d+$/.test(key) || Number(key) <= level.cols));
  }
  function showStage(n) {
    if (!Number.isInteger(n) || n < 1 || n > levels.length) return;
    chosen = n;
    const level = levels[n - 1], plan = DIFFICULTY.levels[n - 1];
    const known = keys.filter(k => opening[k] < n);
    const intro = keys.find(k => opening[k] === n);
    const timed = level.time > 0;
    const learning = Boolean(level.lesson);
    const rest = plan.rest;
    const roles = [learning && 'Урок «' + lessonName(n) + '»', rest && 'Передышка', timed && level.time + ' с'].filter(Boolean);
    if (pickNumber.valueAsNumber !== n) pickNumber.value = n;
    pickRange.value = n;
    pickLesson.value = learning ? n : '';
    $('pick-prev').disabled = n === 1;
    $('pick-next').disabled = n === levels.length;
    document.querySelectorAll('[data-pick]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.pick) === n));
    $('pick-role').textContent = '№' + n + ' · ' + (roles.join(' · ') || 'Закрепление знакомых правил');

    const draft = drafts[n];
    const draftBox = $('pick-draft');
    draftBox.hidden = !draft;
    draftBox.innerHTML = draft ? `<span class="pill live">№${n} · в игре</span>
      <h3>${draft[1]}</h3><p><strong>Первая расстановка, один круг.</strong> На старте эти цели закрыты. ${draft[2]}</p>
      <p><a href="levels.html?level=${n}&amp;variant=1#${n}">Открыть первую очередь →</a> · <a href="#first-move">Как проверить ход</a></p><br>` : '';
    $('advice-label').textContent = draft ? 'Другие идеи для сборки' : 'Совет для сборки';

    const eligible = optionsFor(level);
    pickPair.replaceChildren();
    pickPair.hidden = !eligible.length;
    for (const idea of eligible) {
      pickPair.add(new Option(shortName(idea.first) + ' + ' + shortName(idea.second), ideas.indexOf(idea)));
    }
    let heading, advice;
    if (learning) {
      heading = 'Сначала показать одно действие';
      advice = intro ? firstMove[intro] : 'Показать действие урока «' + lessonName(n) + '» и проверить подсказку в каждой расстановке.';
      if (level.extraLesson === 'shuffle') {
        heading = 'Сначала перемешивание, затем пара';
        advice = 'Сначала выдай подарок и предложи перемешать панд. После пробы или её пропуска покажи подсказку о паре. ' + firstMove[intro];
      }
      if (intro && known.length && n < levels.length) advice += ' Это правило можно сочетать с уже изученными после №' + n + '.';
      if (intro && n === levels.length) advice += ' Сочетания с ледником останутся для продолжения кампании.';
      if (rest) advice += ' Сохрани передышку и оставь первый ход очевидным.';
    } else if (rest) {
      heading = 'Сохранить передышку';
      advice = 'Оставь понятный путь к знакомой цели и видимый полезный цвет. Новое сочетание отложи до следующей карты без урока и передышки.';
    } else if (timed) {
      heading = 'Сначала проверить время';
      advice = 'Повтори знакомые правила. Перед добавлением нагрузки проверь все варианты на ×1, запас секунд и защиту от игры без планирования.';
    } else if (!eligible.length) {
      heading = known.length ? 'Закрепить первое правило' : 'Освоить базовые ходы';
      advice = known.length ? 'Оставь одну скрытую панду за первым рядом. Покажи, как освободить её колонку и узнать цвет.' : 'Сделай первый полезный цвет видимым. Дай игроку освоить выбор панды и работу с зарядом.';
    } else {
      heading = 'Что можно попробовать';
      advice = 'Выбери сочетание для пробы. Проверь, подходит ли оно к рисунку и плану очередей.';
    }
    if (n === 29) advice += ' На №29 пары пробовали только на копии. Для переноса понадобится согласовать исключение из расписания.';
    const later = !eligible.length && levels.find(next => next.n > n && optionsFor(next).length > 0);
    const jump = $('pick-later');
    jump.hidden = !later;
    jump.textContent = later ? 'Смотреть идеи для №' + later.n + ' →' : '';
    jump.onclick = later ? () => showStage(later.n) : null;
    $('pick-advice').innerHTML = `<h3>${heading}</h3><p>${linked(advice)}</p>`;
    showIdea();
    $('pick-map').textContent = 'Уровень №' + n;
    pickVariant.replaceChildren();
    level.variants.forEach((v, i) => pickVariant.add(new Option('Вариант ' + (i + 1), i)));
    pickVariant.disabled = level.variants.length === 1;
    showActual();
    $('learned-count').parentElement.open = known.length > 0 && known.length < 5;
    $('learned-count').textContent = 'Изучено до №' + n + ' · ' + known.length + ' из ' + keys.length;
    $('learned-list').innerHTML = known.map(key => `<a href="#rule-${key}">№${opening[key]} · ${shortName(key)}</a>`).join('') || 'Это самое начало кампании. Первые уроки знакомят с базовыми действиями.';
  }
  pickNumber.addEventListener('input', () => showStage(pickNumber.valueAsNumber));
  pickNumber.addEventListener('change', () => showStage(Math.max(1, Math.min(levels.length, Math.round(pickNumber.value === '' ? chosen : pickNumber.valueAsNumber)))));
  pickRange.addEventListener('input', () => showStage(pickRange.valueAsNumber));
  pickLesson.addEventListener('change', () => showStage(Number(pickLesson.value)));
  $('pick-prev').addEventListener('click', () => showStage(chosen - 1));
  $('pick-next').addEventListener('click', () => showStage(chosen + 1));
  document.querySelectorAll('[data-pick]').forEach(button => button.addEventListener('click', () => {
    showStage(Number(button.dataset.pick));
    if (button.closest('#drafts, #booster-lessons')) $('pick-role').focus();
  }));
  pickVariant.addEventListener('change', showActual);
  pickPair.addEventListener('change', showIdea);
  showStage(chosen);

  // В кампании часть свойств относится только к некоторым очередям карты.
  function variantLinks(level, key) {
    return level.variants.map((variant, i) => {
      const active = usedInQueue(variant, key);
      if (!active) return '';
      return `<a href="levels.html?level=${level.n}&amp;variant=${i + 1}#${level.n}" aria-label="${specs[key][0]} · Вариант ${i + 1}">${i + 1}</a>`;
    }).join('');
  }

  const find = $('find');
  const selection = $('selection');
  let category = '';
  function filter() {
    const query = normalize(find.value).replace(/^№\s*/, '');
    const byNumber = /^\d+$/.test(query);
    const level = byNumber && levels.find(item => item.n === Number(query));
    const present = level ? features(level) : [];
    let amount = 0;
    for (const entry of cards) {
      const { card, key } = entry;
      const match = byNumber ? present.includes(key) : entry.search.includes(query);
      card.hidden = !match || Boolean(category && entry.category !== category);
      if (card.hidden) entry.pause();
      else amount++;
    }
    document.querySelectorAll('[data-group]').forEach(button => button.setAttribute('aria-pressed', button.dataset.group === category));
    document.querySelectorAll('[data-level]').forEach(button => button.setAttribute('aria-pressed', level && level.n === Number(button.dataset.level) ? 'true' : 'false'));
    $('amount').textContent = 'Показано ' + amount + ' из ' + cards.length;
    $('empty').hidden = amount > 0 || Boolean(level && !present.length);
    selection.hidden = !level;
    selection.replaceChildren();
    if (!level) return;
    const queue = present.filter(key => group(key) === 'Очередь' && (!category || category === 'Очередь'));
    const queueInfo = queue.map(key => `<div class="variant"><span>${specs[key][0]}</span><div>${variantLinks(level, key)}</div></div>`).join('');
    selection.innerHTML = `
      <div><b>Уровень ${levelLink(level.n)}</b> · Колонок ${level.cols} · Расстановок ${level.variants.length}${level.time ? ' · ' + level.time + ' с' : ''}</div>
      ${!present.length ? '<p>Здесь пока нет усложнений из справочника.</p>' : ''}
      ${queueInfo ? '<p>В каких расстановках встречается усложнение</p>' + queueInfo : ''}`;
  }
  function apply(categoryKey, value) {
    category = categoryKey;
    find.value = value;
    filter();
  }
  find.addEventListener('input', filter);
  document.querySelectorAll('[data-group]').forEach(button => button.addEventListener('click', () => apply(button.dataset.group, find.value)));
  document.querySelectorAll('[data-level]').forEach(button => button.addEventListener('click', () => apply('', '№' + button.dataset.level)));
  $('reset').addEventListener('click', () => apply('', ''));
  function openRule() {
    const target = cards.find(({ card }) => '#' + card.id === location.hash);
    if (!target) return;
    if (target.card.hidden) apply('', '');
    target.card.open = true;
    target.card.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('hashchange', openRule);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#rule-"]');
    if (link && link.hash === location.hash) openRule();
  });

  const { d, goal, lo, hi, target, index } = DIFFICULTY.levels.find(level => level.n === lesson.n);
  const fmt = number => number.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
  $('case').innerHTML = `
    <h3>Почему №120 ещё проверяют</h3>
    <p>После таймера №119 запланирована передышка. На уроке о стенах средняя сложность выбора панды D равна ${fmt(d)} при цели ${fmt(goal)}. Это внутри диапазона ${fmt(lo)}–${fmt(hi)}. По прохождению I результат ${fmt(index)} при цели ${fmt(target)}. Простым ботам уровень даётся заметно труднее плана.</p>
    <a href="difficulty.html#120">Разобрать замеры №120 →</a>`;
  filter();
  openRule();
})();
