const fs=require('node:fs'),assert=require('node:assert/strict');
fs.mkdirSync('build/exports',{recursive:true});
const {score,story,whispersAt,groupCry,dataBurst,beatTime}=require('node:vm').runInNewContext(['score','story'].map(f=>fs.readFileSync('docs/'+f+'.js','utf8')).join('\n')+';({score,story,whispersAt,groupCry,dataBurst,beatTime})');
const T=b=>beatTime(b)+3, rows=[];
function add(start,end,en,ru){rows.push([start,end,en,ru])}
function cue(beat,duration,en,ru){add(T(beat),T(beat)+duration,en,ru)}
cue(-1,4,'Bell County. October 1986.','Округ Белл. Октябрь 1986 года.');
cue(16,3.6,'It seemed like any other night.','Обычная ночь, как и сотни других.');
cue(32,4,'But no one knew who was about to call.','Но никто ещё не знал, кто позвонит.');
cue(48,3,'Cedar Street.|Brrriing!','Сидар-стрит.|Дз-з-зынь!');
add(T(59),T(62),'Hello?','Алло?');
add(T(71),T(73),'Klik!','Щёлк!');
cue(73,2.7,'Radio [DSS]|555-0144','Радио [DSS]|555-0144');
cue(80,4.2,'DJ Mira Vale was working the late shift.','В ночном эфире работала диджей Мира Вейл.');
cue(96,2.2,'Brrriing!','Дз-з-зынь!');
add(T(105),T(112)-.08,'Radio [DSS]. You’re on the air.','Радио [DSS]. Вы в эфире.');
add(T(116),T(120)-.06,'Please, go ahead.','Говорите, пожалуйста.');
cue(120,2.35,'Mira!','Мира!');
add(T(129),T(134),'Who is this?','Кто это?');
cue(144,4.7,'For years, something had slept|beneath their feet.','Долгие годы у них под ногами|что-то спало.');
cue(160,3.6,'Tonight, it found the cable.','Этой ночью оно добралось до кабеля.');
cue(176,2.4,'Brrring!','Дз-з-зынь!');
cue(192,5.4,'Mira had one line.|Four calls came through at once.','У Миры была всего одна линия.|А звонков поступило сразу четыре.');
for(const {ee,ah} of whispersAt)add(3+ee,3+2*ah-ee,'Mi… ra!','Ми… ра!');
add(T(239),T(246)-.06,'Mira recognized the voices.|Frank Cole: Hello? It’s Frank.','Мира узнала голоса.|Фрэнк Коул: Алло? Это Фрэнк.');
add(T(246),T(254)-.06,'All four were regular listeners.|Lisa Dean: I can hear you!','Все четверо — её постоянные слушатели.|Лиза Дин: Я вас слышу!');
cue(254,2.85,'Ruth Hayes: I didn’t call in!','Рут Хейз: Я не звонила!');
cue(262,3,'Ray Brooks: My phone rang too!','Рэй Брукс: У меня тоже зазвонил телефон!');
cue(272,2.1,'Route 9 Diner.','Закусочная на девятом шоссе.');
add(T(272)+2.18,T(284)-.06,'How did we all…','Как мы все…');
cue(284,2.7,'…get on the air?','…попали в эфир?');
cue(292,4.3,'It had a voice.|Now it had a transmitter.','У него был голос.|Теперь появился и передатчик.');
add(T(304),3+groupCry.start_s-.06,'The first answer came|from under the floor.','Первый ответ донёсся из-под пола.');
add(3+groupCry.start_s,T(316),'It’s us!!!','Это мы!!!');
cue(328,3.1,'The whole block answered.','Откликнулся весь квартал.');
cue(336,3.6,'High above town, Mira watched.','Мира наблюдала за городом с высоты.');
cue(368,4.2,'The glow stopped|at the foot of the ridge.','Свечение замерло у подножия хребта.');
cue(384,3.6,'Then it found a way up.','А потом нашло путь наверх.');
cue(416,2.5,'Back on Cedar Street…','А на Сидар-стрит…');
add(3+score.modem.at(-2).start_s,3+dataBurst.start_s,'Eeeeee…','И-и-и-и…');
add(3+dataBurst.start_s,3+dataBurst.end_s,'Kssshhh…','Кш-ш-ш…');
add(T(430),T(432),'Aaah!','А-а-а!');
cue(432,3,'Kra-koom!|The street split open.','Грох-х-х!|Улица раскололась надвое.');
cue(440,3,'The signal traveled deeper.','Сигнал ушёл ещё глубже.');
cue(448,4,'Thousands more were waking up.','Просыпались ещё тысячи.');
cue(464,3.6,'Every mouth was a transmitter.','Каждый рот стал передатчиком.');
cue(488,2.25,'New York.','Нью-Йорк.');
add(T(496),T(498),'Tokyo.','Токио.');add(T(498),T(504)-.15,'Tokyo.|Brrriing!','Токио.|Дз-з-зынь!');
cue(504,2.2,'Paris.','Париж.');
cue(512,3.5,'The whole world was on the line.','Весь мир был на связи.');
cue(527,3.2,'Back at Radio [DSS]…','Тем временем на радио [DSS]…');
add(T(553),T(555),'You are on the air.','Вы в эфире.');
add(T(555),T(560)-.05,'You are on the air.|Join us.','Вы в эфире.|Присоединяйтесь к нам.');
add(T(562),T(565),'Turn the page.','Переверни страницу.');
add(T(572),T(574),'Brrriing!','Дз-з-зынь!');
add(T(574),261,'The end?','Конец?');
function stamp(ms){
 return new Date(ms).toISOString().slice(11,23).replace('.',',')
}
function save(name,data,k){
 let end=0;
 const s=data.map(([a,b,...texts],i)=>{
  const start=Math.round(1000*a), stop=Math.round(1000*b), text=texts[k].split('|').map(s=>s.trim()).join('\r\n');
  assert(start>=end&&stop>start&&stop<=261000,JSON.stringify([i,start,end,stop,text]));
  end=stop;
  if(text.split('\r\n').some(s=>s.length>42)||text.length*1000/(stop-start)>19) console.log(name,i+1,text);
  return (i+1)+'\r\n'+stamp(start)+' --> '+stamp(stop)+'\r\n'+text
 }).join('\r\n\r\n')+'\r\n';
 fs.writeFileSync('build/exports/INTERNET-'+name+'.srt',s);
 console.log(name,data.length)
}
save('comic.en',rows,0);save('comic.ru',rows,1);
save('lyrics.en',score.voice.map(v=>[v.start_s+3,v.end_s+3,v.text]),0)
