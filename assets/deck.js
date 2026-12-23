/* Guide en 5 cartes : défilement, écoute, « c'est fait ». */
document.querySelectorAll('.mf-deck').forEach(function(d){
  var o=d.querySelector('ol'),L=[].slice.call(o.children),n=d.querySelector('.n'),nx=d.querySelector('.nx'),say=d.querySelector('.say'),ok=d.querySelector('.ok'),bar=d.querySelector('.pg i'),i=0,key='mf_done_'+location.pathname;
  function step(){return L[1].offsetLeft-L[0].offsetLeft}
  function upd(){i=o.scrollLeft+o.clientWidth>=o.scrollWidth-4?L.length-1:Math.round(o.scrollLeft/step());n.textContent=(i+1)+' / '+L.length;if(bar)bar.style.width=(i+1)/L.length*100+'%';nx.textContent=i===L.length-1?'Revoir':'Suivant'}
  function go(k){o.scrollTo({left:k*step(),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  o.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});
  nx.onclick=function(){go(i===L.length-1?0:i+1)};
  function done(v){ok.textContent=v?'Bravo, c\'est lancé':'C\'est fait';ok.classList.toggle('on',v)}
  try{if(localStorage.getItem(key))done(true)}catch(e){}
  ok.onclick=function(){var v=!ok.classList.contains('on');done(v);try{v?localStorage.setItem(key,'1'):localStorage.removeItem(key)}catch(e){}};
  var S=window.speechSynthesis;
  if(S&&window.SpeechSynthesisUtterance){
    var on=false;say.hidden=false;
    var stop=function(){on=false;S.cancel();say.textContent='Écouter'};
    var read=function(k){
      if(!on)return;if(k>=L.length)return stop();
      go(k);var u=new SpeechSynthesisUtterance(L[k].querySelector('p').textContent),v=S.getVoices().filter(function(x){return /^fr/i.test(x.lang)})[0];
      u.lang='fr-FR';if(v)u.voice=v;u.onend=function(){read(k+1)};u.onerror=function(){if(on)stop()};S.speak(u)};
    say.onclick=function(){if(on)return stop();S.cancel();on=true;say.textContent='Arrêter';read(i===L.length-1?0:i)};
    addEventListener('pagehide',stop);
  }
});
