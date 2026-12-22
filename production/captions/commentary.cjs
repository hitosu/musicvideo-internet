const fs=require('node:fs'),assert=require('node:assert/strict');
fs.mkdirSync('build/exports',{recursive:true});
const {score,story,beatTime,groupCry}=require('node:vm').runInNewContext(['score','story'].map(f=>fs.readFileSync('docs/'+f+'.js','utf8')).join('\n')+';({score,story,beatTime,groupCry})');
const at=Object.fromEntries(story.map(([t,,key])=>[key,t]));
const B=beatTime;
// All cues use the music clock. Add the three-second title only on output.
const rows=[
[.65,6.2,'October 1986. As night falls,|crows fly over Bell County.','Октябрь 1986-го. В округе Белл темнеет.|Над крышами пролетают вороны.'],
[9.3,14.3,'Watch the lower wire. A speck of blue|slides along it and gathers into a drop.','По нижнему проводу скользит синяя искра.|На изгибе она собирается в каплю.'],
[at.seed+.18,19.05,'Down in the gutter, a blue thread|runs against the current.','Вдоль бордюра тянется синяя нить.|Вода течёт в другую сторону.'],
[at.ring+.12,26.35,'A phone rings on Cedar Street.|Blue light spills from the earpiece.','На Сидар-стрит звонит телефон.|Из трубки на стол льётся синий свет.'],
[at.pick+.32,32.96,'A man picks up. On the first “Internet,”|a thread slips into his ear.','Мужчина берёт трубку. На первом|«Internet» нить проникает ему в ухо.'],
[at.dial,at.studio-.05,'His eyes glow blue.|He dials Radio [DSS].','Его глаза горят синим.|Он набирает номер радио [DSS].'],
[at.studio+.1,40.2,'High above town, a cable runs|up the rock to the radio mast.','Радиостанция стоит на горе.|По скале к вышке тянется кабель.'],
[40.5,45.8,'Mira Vale is reading a request|when the studio phone rings.','Ведущая ночного эфира Мира Вейл|читает заявку. Звонит телефон.'],
[at.pickup,51.6,'Mira puts the caller straight on air.|It’s the man from Cedar Street.','Мира сразу выводит звонок в эфир.|На линии мужчина с Сидар-стрит.'],
[B(120),58.15,'One blue balloon points to his mouth|and to her phone. It says “Mira!”','Его рот и трубку Миры соединяет|одно облачко с её именем.'],
[60.95,64.56,'She pulls the phone away.|Blue light shines through the grille.','Мира отводит трубку от уха.|За решёткой загорается синий свет.'],
[at.roots+.16,70.78,'Beneath the street, something stirs.|A web of fungus has lain here for years.','Под улицей что-то шевелится.|Годами здесь дремала грибница.'],
[at.root+.12,77.8,'A filament winds around a cable joint.|Now the fungus can use the phone lines.','Тонкая нить обвивает муфту.|Грибница добралась до телефонной сети.'],
[at.fork+.2,85.7,'Four phones ring, one by one.|Then all four receivers rattle at once.','Сначала телефоны звонят по очереди.|Потом дрожат сразу четыре трубки.'],
[at.line+.35,92.4,'There’s only one line at the studio.|Four mouths appear beside its meters.','В студии всего одна линия.|А рядом со стрелками уже четыре рта.'],
[94.85,100.08,'Listen for the two notes in her name.|Each voice takes a turn. Mi… ra!','Две ноты складываются в её имя.|Голоса по очереди зовут её. Ми… ра!'],
[101.55,106.28,'Mira’s eyes widen with each voice.|At the fourth, she freezes.','Глаза Миры всё шире и шире.|На четвёртом она замирает.'],
[at.truck+.08,112.85,'Mira recognizes Frank at the truck stop|and Lisa at the diner.','Мира узнаёт Фрэнка со стоянки|и Лизу из закусочной.'],
[at.tv+.22,120.3,'Ruth didn’t call in. Neither did Ray.|Their phones rang, just like Mira’s.','Рут не звонила на радио. Рэй тоже.|У них зазвонили телефоны, как у Миры.'],
[at.question+.05,126.74,'Lisa starts to ask how they all got|on air together. Watch her lips.','Лиза спрашивает, как все четверо|попали в эфир. Следи за её губами.'],
[at.air,at.signal-.05,'Lisa falls silent. The radio|finishes in her voice.','Лиза молчит. Вопрос за неё|заканчивает радио. Её же голосом.'],
[at.signal+.08,135.36,'The voices merge. By taking the call,|Mira gave the fungus a transmitter.','Голоса сливаются. Пустив их в эфир,|Мира дала грибнице передатчик.'],
[at.turn,groupCry.start_s-.08,'Blue mushrooms break through|the diner floor.','В ответ на сигнал сквозь пол|пробиваются синие грибы.'],
[groupCry.start_s,at.sidewalk-.05,'Eyes flash blue. One balloon|speaks for everyone. “It’s us!”','Глаза вспыхивают синим.|На весь зал одно «Это мы!»'],
[at.sidewalk+.18,148.95,'Blue caps push through the pavement.|Outside, the crowd joins the chorus.','Синие шляпки пробиваются сквозь асфальт.|Теперь хором поёт вся улица.'],
[score.modem[0].start_s+.1,156.1,'A modem starts to whistle. We look|over Mira’s shoulder at the valley.','Слышен свист модема. Из-за плеча Миры|мы видим всю долину.'],
[158.46,163.84,'On “Internet,” the scattered blue lights|join up across town.','На слове «Internet» синие огни|по всему городу соединяются в сеть.'],
[at.ridge+.25,170.46,'The light stops at the foot of the hill.|For a moment, the studio seems safe.','У подножия горы свет останавливается.|Кажется, до студии ему не добраться.'],
[at.roof+.35,177.2,'Remember the cable by the mast?|A blue thread has found it.','Помнишь кабель у вышки?|Синяя нить уже ползёт по нему.'],
[at.clamp+.25,183.92,'The modem chatters on. Blue threads|slip beneath the steel clamps.','Модем всё ещё трещит. Синие нити|проползают под стальными скобами.'],
[at.carrier,188.18,'On Cedar Street, he’s still listening.','А на Сидар-стрит|он всё ещё держит трубку.'],
[at.sync,191.55,'The modem tone sends blue rings|across his coffee.','В такт модему по кофе|расходятся синие круги.'],
[at.rupture+.05,at.gills-.05,'A synth snarls. A giant mushroom|rips through the street.','Под рёв синта гигантский гриб|взламывает асфальт.'],
[at.gills+.08,at.forest-.06,'Look under the cap.|There are faces between the gills.','Вглядись в пластинки под шляпкой.|В них проступают лица.'],
[at.forest+.15,at.wave+.16,'Underground, thousands more|are waking up.','Под домами просыпаются|ещё тысячи грибов.'],
[at.wave+.25,at.taken-.08,'A thread creeps past|the panel’s black border.','Синяя нить уже перебралась|за чёрную рамку рисунка.'],
[at.taken+.08,212.95,'The radio spoke for Lisa. Now she|and the crowd speak for the network.','Раньше радио говорило за Лизу.|Теперь через неё и толпу говорит сеть.'],
[at.ny+.06,at.tokyo-.06,'New York. Blue threads run|along the Brooklyn Bridge.','Нью-Йорк. Нити бегут|по тросам Бруклинского моста.'],
[B(498),at.paris-.04,'Tokyo. A phone rings at dinner.','В Токио за ужином|снова звонит телефон.'],
[at.paris+.02,at.land-.04,'Paris. The Eiffel Tower glows.|So does the page itself.','В Париже светится Эйфелева башня.|И уже сам край страницы.'],
[at.land+.08,at.earth-.04,'From orbit, the blue threads|trace the night side of Earth.','С орбиты видно, как синие нити|оплели ночную сторону Земли.'],
[B(523),at.alone+.52,'Even the astronaut’s eyes glow.','Глаза астронавта тоже светятся.'],
[at.alone+.75,at.phones-.06,'Mira’s studio is still on the air.','Студия Миры всё ещё в эфире.'],
[at.phones+.05,at.wrist-.06,'The thread reaches the studio phone|and winds around its cord.','Нить добралась до телефона в студии|и обвила шнур.'],
[at.wrist+.08,at.convert-.04,'From the cord, it crosses|onto Mira’s wrist.','Со шнура нить переходит|на запястье Миры.'],
[at.convert+.06,at.book-.06,'Mira looks straight at us.|“You’re on the air. Join us.”','Мира смотрит прямо на нас.|«Вы в эфире. Присоединяйтесь».'],
[at.book+.03,B(565)-.02,'Whose hands are holding the comic?','Чьи руки держат комикс?'],
[253.38,254.90,'Look at your thumb.','Взгляни на свой палец.'],
[B(572),score.duration,'This time, the call is for you.','На этот раз звонят тебе.']
];
const format=t=>new Date(Math.round((t+3)*1000)).toISOString().slice(11,23).replace('.',',');
for(const [column,lang] of [[2,'en'],[3,'ru']]){
 const srt=rows.map((row,i)=>{
  const [a,b]=row,lines=row[column].split('|'),cps=lines.join(' ').length/(b-a);
  assert(a>=0&&b>a&&b<=score.duration&&(!i||a>=rows[i-1][1]),'ordering '+(i+1));
  if(cps>17.5||lines.some(s=>s.length>42))console.log(i+1,lang,cps.toFixed(1),lines.map(s=>s.length),row[column]);
  return (i+1)+'\r\n'+format(a)+' --> '+format(b)+'\r\n'+lines.join('\r\n')
 }).join('\r\n\r\n');
 fs.writeFileSync('build/exports/INTERNET-commentary.'+lang+'.srt',srt+'\r\n')
}
console.log(rows.length)
