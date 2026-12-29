{const T=[...document.querySelectorAll('.toyb')];if(T.length){const P=T.map(t=>document.getElementById(t.getAttribute('aria-controls')));document.body.classList.add('tabs');
const pick=(i,f)=>{const bx=T[i].getBoundingClientRect();document.querySelector('.stagebox').style.setProperty('--tx',Math.round(bx.left+bx.width/2)+'px');T.forEach((t,j)=>{const on=j===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;P[j].hidden=!on});T[i].classList.remove('hop2');void T[i].offsetWidth;T[i].classList.add('hop2');if(f)T[i].focus({preventScroll:true});const r=T[i].parentNode;r.scrollTo({left:T[i].offsetLeft-r.clientWidth/2+T[i].offsetWidth/2,behavior:document.documentElement.classList.contains('still')?'auto':'smooth'})};
T.forEach((t,i)=>{t.addEventListener('click',e=>{e.preventDefault();pick(i,1)});t.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();pick((i+k+T.length)%T.length,1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();pick(e.key==='Home'?0:T.length-1,1)}else if(e.key===' '){e.preventDefault();pick(i,1)}})});
pick(0)}
// the little bar at the foot of a small screen shows once the card with the facts has gone by
const s=document.querySelector('.stick'),b=document.querySelector('.buy');if(s&&b)new IntersectionObserver(e=>s.classList.toggle('on',!e[0].isIntersecting&&e[0].boundingClientRect.top<0)).observe(b)}
{const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],still=()=>document.documentElement.matches('.still,.light');
// a figure in the big line-up opens its world on this page
const to={prof:'calmculate',zephy:'chessgreekmyths',phix:'chessgreekmyths',queenie:'chessosaurus','s-trex':'dinofamilygames',tibo:'chessofrome',hatch:'chessosaurus'};
$$('#s-all .stage img').forEach(i=>{const k=to[(i.src.match(/([\w-]+)\.webp/)||[])[1]];i.removeAttribute('data-go');i.addEventListener('click',e=>{e.stopImmediatePropagation();$('#t-'+k).click()},true)});
// behind the magic: the picture comes apart into its layers, and goes back together
$$('.magic').forEach(b=>b.onclick=()=>{const s=b.closest('.show'),on=s.classList.toggle('apart');b.setAttribute('aria-pressed',on);b.textContent=on?'Put it back together':'Behind the magic';let l=$('.lay',s);if(on){const w=$('.world',s),n=[['.bg','Sky and land'],['.cast','Moving characters'],['.front','Plants and ground'],['.in','Words and buttons']].filter(x=>$(':scope>'+x[0],w));l=document.createElement('ul');l.className='lay';l.setAttribute('role','status');l.innerHTML=n.map(x=>`<li>${x[1]}</li>`).join('');s.append(l)}else if(l)l.remove()});
$$('.toyb').forEach(t=>t.addEventListener('click',()=>{$$('.apart .magic').forEach(b=>b.click());const r=$('.stagebox').getBoundingClientRect();if(r.top<-40||r.bottom>innerHeight+200)scrollTo({top:0,behavior:still()?'auto':'smooth'})}));
// the grown-ups' view
const G=$$('.gv');G.forEach(g=>g.onclick=()=>{const f=()=>{const on=document.body.classList.toggle('gvon');G.forEach(x=>x.setAttribute('aria-pressed',on));scrollTo({top:0,behavior:'instant'})};document.startViewTransition&&!still()?document.startViewTransition(f):f()});
const mt=$('.moret'),ty=$('.toys');if(mt){const f=()=>mt.hidden=ty.scrollWidth<=ty.clientWidth+4||ty.scrollLeft>ty.scrollWidth-ty.clientWidth-8;mt.onclick=()=>ty.scrollBy({left:ty.clientWidth*.7,behavior:still()?'auto':'smooth'});ty.addEventListener('scroll',f,{passive:true});new ResizeObserver(f).observe(ty);f()}}

{const $=s=>document.querySelector(s),n=$('#sn'),w=$('#sw'),p=$('#sp');if(n){const v=e=>(e.value.trim()||e.placeholder).replace(/\s+/g,' '),up=s=>s[0].toUpperCase()+s.slice(1),slug=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g,'')||'yourname';
const f=()=>{const a=v(n),b=v(w),c=v(p);$('.ru').textContent=`www.${slug(a)}.co.uk`;$('.rt').textContent=`${up(b)} in ${c} | ${a}`;$('.rd').textContent=`${a}: ${b[0].toLowerCase()+b.slice(1)} in ${c} and nearby. See our work, read how we do it, and ask for a price.`;const u=$('.ra');u.textContent='';for(const [k,x] of [['Name',a],['What they do',up(b)],['Where',c],['Still missing','opening hours, prices, who to ask']]){const l=document.createElement('li'),s=document.createElement('b');s.textContent=k+': ';l.append(s,x);u.append(l)}};
[n,w,p].forEach(e=>e.addEventListener('input',f));f()}
const r=$('.rings');if(r)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){r.classList.add('go2');o.disconnect()}},{threshold:.4}).observe(r)}

{const b=document.querySelector('.togain');if(b)b.onclick=()=>{const g=[...document.querySelectorAll('.gv')].find(x=>x.offsetWidth)||document.querySelector('.gv');g.click();setTimeout(()=>{const s=document.querySelector('#gain'),h=s.querySelector('h2');s.scrollIntoView({behavior:'instant'});h.tabIndex=-1;h.focus({preventScroll:true})},document.startViewTransition?450:50)}}

/* the card beside a game stays in view, and its foot can always be reached: taller than the window, it stops at its own last line */
{const c=document.querySelector('.buy');if(c&&window.ResizeObserver){const f=()=>c.style.setProperty('--stick',Math.min(92,innerHeight-c.offsetHeight-20)+'px');new ResizeObserver(f).observe(c);addEventListener('resize',f)}}
