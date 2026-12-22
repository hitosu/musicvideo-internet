from pathlib import Path
from datetime import timedelta
import re
out = Path("build/exports")
out.mkdir(parents=True, exist_ok=True)
# Seconds in the YouTube edition, including the three-second title.
script = """
0.20 2.84
Хитосу. «Интернет».
Hitosu. Internet.

3.22 7.11
Страница комикса. Округ Белл,|октябрь 1986 года.
A comic book. Bell County, October 1986.

7.25 10.98
Вечереет. В долине под дождём|светятся окна домов.
A town at dusk. Windows glow in the rain.

11.36 16.92
По телефонному проводу скользит|голубая капля. Она срывается вниз.
A pale blue drop slides along|a telephone wire, then falls.

18.27 23.54
Вдоль бордюра, навстречу потоку воды,|ползёт тонкая синяя нить.
In the gutter, a thin blue thread|creeps against the flow of rainwater.

25.13 29.46
Сидар-стрит. На кухне звонит телефон.|Трубка светится синим.
A kitchen on Cedar Street. A phone|rings. Its receiver glows blue.

29.55 31.77
Усатый мужчина берёт трубку. «Алло?»
A mustached man answers. “Hello?”

31.84 36.1
Из трубки в ухо ползут нити.|Глаза вспыхивают синим.
Threads slip from the phone|into his ear. His eyes glow blue.

36.22 39.30
Он набирает номер радиостанции.
He dials a radio station.

39.38 43.13
К радиовышке на горе|по скале тянется кабель.
A cable leads up to a hilltop transmitter.

43.23 46.42
Ночной эфир. У микрофона Мира Вейл.
Mira Vale hosts the late show.

46.58 49.97
Рядом с ней на пульте|звонит телефон.
A phone rings beside her microphone.

50.45 54.07
Мира снимает трубку.|«Радио Ди-эс-эс. Вы в эфире».
Mira answers. “Radio DSS.|You’re on the air.”

54.18 57.06
Звонит усатый мужчина|с Сидар-стрит.
It’s the man from Cedar Street.

57.15 60.93
Он открывает рот. Из трубки|доносится её имя. «Мира!»
He opens his mouth and calls her name.|“Mira!”

61.12 64.06
Мира хмурится. «Кто это?»
Mira frowns. “Who is this?”

64.24 67.68
Она отводит трубку.|За решёткой синий свет.
She pulls back. The earpiece glows blue.

67.87 74.36
Под улицей годами дремала грибница.|Среди корней светятся её нити.
For years a fungus lay dormant under|the street. Now its threads glow blue.

75.00 80.66
Грибница добралась до телефонной сети.|Синий огонёк бежит по кабелю.
The fungus has reached the phone lines.|Blue light races along the cable.

82.01 86.11
Один за другим звонят телефоны.|На стоянке, в закусочной…
One by one, phones ring at a truck stop,|a diner…

86.2 88.98
…в гостиной и в полиции.
…a home and a police station.

89.17 93.88
У Миры всего одна линия.|Но в эфире сразу четыре голоса.
Mira has only one phone line.|Four voices come through at once.

94.01 97.94
Возле лица Миры — четыре окошка.|В каждом видны губы.
Four panels frame four mouths|beside Mira’s face.

98.10 102.99
Губы по очереди произносят|её имя по слогам. «Ми… ра!»
One by one, the mouths form her name,|syllable by syllable. “Mi… ra!”

103.45 108.42
Глаза Миры расширяются.|Она узнаёт постоянных слушателей.
Mira’s eyes widen as she recognizes|four of her regular listeners.

109.8 113.02
Дальнобойщик у автомата.|«Алло? Это Фрэнк».
A trucker at a payphone.|“Hello? It’s Frank.”

113.12 116.51
Официантка Лиза откликается:|«Я вас слышу!»
Lisa, a waitress, answers him.|“I can hear you!”

116.67 120.12
Рут в своей гостиной.|«Я не звонила на радио!»
At home, Ruth protests.|“I didn’t call in!”

120.25 124.32
Полицейский Рэй удивлён.|«У меня тоже зазвонил телефон!»
Officer Ray looks puzzled.|“My phone rang too!”

124.77 129.74
В закусочной Лиза начинает вопрос.|«Как мы все…» Её губы замирают.
In the diner, Lisa starts to ask,|“How did we all…” Her lips close.

129.97 133.52
Радио договаривает голосом Лизы:|«…попали в эфир?»
Her voice on the radio finishes,|“…get on the air?”

133.63 138.79
Голоса сливаются. Радиовышка разносит|зов грибницы по всей долине.
The voices merge. The fungus calls out|across the valley through Mira’s tower.

138.91 142.14
В закусочной из пола|растут синие грибы.
Blue mushrooms pierce the diner floor.

142.24 145.92
Глаза у всех вспыхивают синим.|Хором: «Это мы!»
The diners’ eyes glow blue.|In unison, “It’s us!”

146.10 149.38
За окном синие шляпки|пробиваются сквозь асфальт.
Outside, blue caps break through|the pavement.

149.49 153.02
Нити оплетают прохожих.|Все поют хором.
The threads bind a crowd.|They sing as one.

153.33 158.95
Под свист модема Мира в наушниках|смотрит из окна студии на город внизу.
As a modem whistles, Mira looks down|at the town from her studio window.

159.42 165.55
От дома к дому бегут синие огни.|Они сливаются в светящуюся сеть.
Blue lights race from house to house.|They join into a glowing web.

167.39 173.25
Свечение замирает у подножия горы.|От города до студии — голые скалы.
The glow stops at the foot of the hill.|Bare rock separates Mira from the town.

174.51 180.52
К вышке по скале проложен кабель.|За него цепляется синяя нить.
A blue thread hooks onto the cable|leading up to the radio tower.

181.66 187.54
Под треск модема грибница ползёт|вдоль кабеля к студии Миры.
The modem chatters. The fungus creeps|along the cable toward Mira’s studio.

188.26 191.38
На кухне мужчина всё ещё|держит трубку.
The mustached man still holds the phone.

191.48 194.7
В его чашке всплеск кофе|принимает форму гриба.
His coffee splashes up|in a mushroom shape.

194.79 196.21
Мужчина кричит.
He screams.

196.3 200.24
Огромный гриб разрывает асфальт.|В воздух взлетают машины.
A giant mushroom splits the street,|flinging cars into the air.

200.34 202.82
Под шляпкой — лица.
Faces line the underside of the cap.

202.99 206.37
Под домами вспыхивают тысячи нитей.
Thousands of threads light up|beneath the houses.

206.51 209.71
Нити выползают|за чёрную рамку рисунка.
Blue threads creep beyond|the panel’s black border.

209.96 213.48
У Лизы горят глаза.|Теперь она поёт голосом грибницы.
Lisa’s eyes glow. She sings|with the fungus’s voice.

213.58 217.01
Толпа на улице вторит ей.
Outside, a crowd echoes her song.

217.13 220.49
Грибница уже оплетает|саму страницу комикса.
The fungus spreads across|the page itself.

220.72 224.04
Нью-Йорк. Синие нити бегут|по тросам Бруклинского моста.
New York. Blue threads race along|the Brooklyn Bridge.

224.27 227.64
Токио. За ужином звонит телефон.
Tokyo. A phone rings at dinner.

227.82 231.17
Париж. Грибы покрывают|Эйфелеву башню.
Paris. Mushrooms cover|the Eiffel Tower.

231.4 234.97
Вид из космоса. Голубая сеть|охватывает Землю.
From space, a blue web spans the Earth.

235.08 238.67
Астронавт поворачивается.|Под шлемом светятся глаза.
An astronaut turns.|Eyes glow blue behind the visor.

238.76 241.41
Снова студия. Мира у окна.
Mira is at the studio window.

241.58 245.41
Грибница добралась до студии.|Нити обвивают телефон.
The fungus reaches the studio.|Threads coil around the phone.

245.59 248.97
Со шнура нити ползут по руке Миры.
They spread from the cord|onto Mira’s wrist.

248.99 252.58
Глаза Миры горят синим.|«Вы в эфире. Присоединяйтесь».
Mira’s eyes glow.|“You’re on the air. Join us.”

252.65 255.84
В руках у нас комикс.|Страница переворачивается.
We hold the comic and turn the page.

255.93 258.42
На листе проступают гриб и телефон.
A mushroom and a phone appear.

258.46 260.99
Звонок. Нить уже на руке.|«Конец?»
It rings. Threads touch us.|“The end?”
"""
rows=[]
for n,block in enumerate(script.strip().split('\n\n'),1):
    t,ru,en=block.splitlines()
    a,b=[round(float(x)*1000) for x in t.split()]
    assert 0<=a<b<=261000 and (not rows or rows[-1][1]<=a)
    rows.append((a,b,ru,en))
    for k,s in enumerate([ru,en]):
        dur=(b-a)/1000
        cps=len(s)/dur
        wpm=len(re.findall(r"[\w’]+",s))*60/dur
        syll=len(re.findall('[аеёиоуыэюя]',s,re.I))/dur if k==0 else 0
        if max(map(len,s.split('|')))>42 or wpm>174 or cps>17 or syll>5.5:
            print(n,['ru','en'][k],round(cps,1),round(wpm),round(syll,1),s)
def stamp(m):
    return str(timedelta(milliseconds=m)).split('.')[0].zfill(8)+f',{m%1000:03}'
for k,lang in enumerate(['ru','en'],2):
    srt=[]; lines=[]
    for n,row in enumerate(rows,1):
        a,b=row[:2]
        text=row[k].replace('|','\n')
        srt.append(f'{n}\n{stamp(a)} --> {stamp(b)}\n{text}')
        if n>1 and a-rows[n-2][1]>900: lines.append('')
        lines.append(text.replace('\n',' '))
    for ext,body in [('srt','\n\n'.join(srt)),('txt','\n'.join(lines))]:
        (out/f'INTERNET-audio-description.{lang}.{ext}').write_text(body+'\n',encoding='utf8',newline='\r\n')
print(len(rows))
