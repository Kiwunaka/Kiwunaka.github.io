(() => {
  const panel = document.querySelector('[data-lab]');
  if (!panel) return;
  const ru = document.documentElement.lang === 'ru', t=(a,b)=>ru?a:b;
  const fmt=(n,d=0)=>n.toLocaleString(ru?'ru-RU':'en-US',{maximumFractionDigits:d});
  const options = document.getElementById('options'), out = document.getElementById('output');
  const val=(v,n)=>'<div><dd>'+v+'</dd><dt>'+n+'</dt></div>';
  function tabs(labels,change,initial=0){
    options.className='choices';
    const choose=i=>{
      [...options.children].forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
      change(i);
    };
    labels.forEach((s,i)=>{
      const el=document.createElement('button'); el.textContent=s;
      el.addEventListener('click',()=>choose(i));options.append(el);
    });
    choose(initial);
  }
  function table(titles,rows){
    return '<table><thead><tr>'+titles.map(l=>'<th scope="col">'+l+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(row=>'<tr>'+row.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  switch(panel.dataset.lab){
    case 'ai': {
      const examples=[
        [t('Новая встреча','New meeting'),t('Встречаемся 12 июня в 15:00.','Let’s meet on 12 June at 3 pm.'),t('Создать черновик','Draft a meeting'),t('Дата и время есть в сообщении. Сохраняю их с цитатой для проверки сотрудником.','The source provides a date and time. Both are saved with a quote for a staff member to review.')],
        [t('Повтор','Duplicate'),t('Встречаемся 12 июня в 15:00.','Let’s meet on 12 June at 3 pm.'),t('Уже в календаре','Already scheduled'),t('Такая встреча с этим участником уже подтверждена. Связываю материал с записью без создания второго события.','A confirmed meeting with this person already exists at that time. Link the source to the existing event instead of adding another.')],
        [t('Перенос','Time change'),t('Тогда 12 июня в 16:00, договорились?','Could we meet on 12 June at 4 pm instead?'),t('Уточнить время','Confirm the change'),t('В календаре встреча на 15:00. Оставляю исходное время и показываю предложенную правку сотруднику.','The calendar says 3 pm. Keep the existing event intact and show the proposed edit to a staff member.')]
      ];
      tabs(examples.map(v=>v[0]),i=>{
        const [,msg,state,note]=examples[i];
        out.innerHTML='<div class="example">'+msg+'</div><strong class="readout">'+state+'</strong><p>'+note+'</p><p class="note">'+t('Иллюстрация правил на тестовых записях. Модель не вызывается.','A simulation using sample records. No model is called.')+'</p>';
      });break;
    }
    case 'bi': {
      const months=ru?['Январь','Февраль','Март']:['January','February','March'];
      const m=[[12,120,110],[20,110,100],[16,100,94]];
      const labels=ru?['Сделки','Предложение','Остаток']:['Sales','Supply','Inventory'];
      tabs([t('Квартал','Quarter'),...months],i=>{
        const items=i?[m[i-1]]:m;
        const values=[items.reduce((s,r)=>s+r[0],0),items.reduce((s,r)=>s+r[1],0)/items.length,items[items.length-1][2]];
        const rows=m.map((r,j)=>[months[j],...r].map(col=>!i||i===j+1?'<strong>'+col+'</strong>':col));
        out.innerHTML=table([t('Месяц','Month'),...labels],rows)+'<br><dl>'+values.map((n,k)=>val(n,labels[k])).join('')+'</dl><p>'+
          (i?t('За один месяц каждое значение берётся из соответствующей строки.','A single month reads all three values from that row.'):t('12 + 20 + 16 = 48 сделок. В среднем на рынке 110 объектов. Остаток на конец марта — 94.','12 + 20 + 16 = 48 sales. Average supply is 110 units. The March closing balance is 94.'))+'</p>';
      });break;
    }
    case 'data': {
      const rows=[['A','I','31.03',100],['A','II','29.03',15],['B','I','31.03',65],['B','II','30.03',2]];
      tabs([t('Дата по группе','Group date'),t('Дата по группе и типу','Group and type date')],i=>{
        let sum=0;
        const data=rows.map(([group,type,date,n])=>{
          const keep=i||date==='31.03';
          if(keep)sum+=n;
          return [group,type,date,keep?'<strong>'+n+'</strong>':'<span class="missing">'+n+'</span>'];
        });
        out.innerHTML=table(ru?['Группа','Тип','Дата','Остаток']:['Group','Type','Date','Balance'],data)+'<b class="readout">'+sum+' '+t('из','of')+' 182</b><p>'+
          (i?t('Для каждого типа взята его последняя запись. Все четыре строки учитываются.','Each type now uses its own latest record. All four rows contribute.'):t('В обеих группах выбрана дата 31 марта. Обновления за 29 и 30 марта выпали, потерялись 15 + 2 объекта.','Both groups use 31 March. Updates from 29 and 30 March drop out, losing 15 + 2 items.'))+'</p>';
      });break;
    }
    case 'ml': {
      const models=[['CosyVoice 3 Q8',1.8],['VoxCPM2 Q8',3.5],['Qwen3-TTS 1.7B Q8',3.8],['OmniVoice',4.3],['Higgs TTS 3 Q8',5]];
      const unit=ru?' ГиБ':' GiB';
      options.innerHTML='<label class="budget" for="vram">'+t('Свободная память','Available memory')+'<b id="gibs"></b></label><input id="vram" type="range" min="1.5" max="5.5" step="0.1" value="4">';
      const input=options.querySelector('input');
      function draw(){
        const budget=+input.value, num=models.filter(([,v])=>v<=budget).length;
        document.getElementById('gibs').textContent=fmt(budget,1)+unit;
        out.innerHTML=models.map(([n,v])=>'<div class="bar '+(v<=budget?'chosen':'')+'"><span>'+n+'<b>'+(v<=budget?'✓ ':'')+fmt(v,1)+unit+'</b></span><i><i style="width:'+(v/5.5*100)+'%"></i></i></div>').join('')+'<p><b>'+t('В пределах лимита ','Within budget ')+num+t(' из 5.',' of 5.')+'</b> '+t('Учитывается только прирост над фоном в этом прогоне.','Only the observed increase over baseline for this run is counted.')+'</p>';
      }
      input.addEventListener('input',draw);draw();break;
    }
    case 'product': {
      const acts=18;
      tabs([t('По сессиям','By session'),t('По аккаунтам','By account')],i=>{
        const base=i?60:120;
        out.innerHTML='<dl>'+val(120,t('Сессии','Sessions'))+val(60,t('Аккаунты','Accounts'))+val(acts,t('Активации','Activations'))+'</dl><b class="readout">'+fmt(acts/base*100)+'%</b><b>'+acts+' / '+base+'</b><p>'+
          (i?t('Здесь видно, какая доля аккаунтов впервые подключилась. Повторные визиты не увеличивают число аккаунтов.','This measures the share of accounts that connected for the first time. Repeat visits do not increase the account count.'):t('Это число первых подключений на 100 сессий. Повторные визиты одного человека увеличивают знаменатель.','This is the number of first connections per 100 sessions. Repeat visits from one person increase the denominator.'))+'</p><p class="note">'+t('Демонстрационные числа. Реальные показатели продукта закрыты.','Illustrative numbers. Actual product figures are private.')+'</p>';
      });break;
    }
  }
})();
