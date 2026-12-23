/* Inscription newsletter. ENDPOINT vide = formulaire masqué, lien Telegram affiché à la place. */
(function(){
  var ENDPOINT='';
  window.MF_NEWS_ENDPOINT=window.MF_NEWS_ENDPOINT||ENDPOINT;
  var url=window.MF_NEWS_ENDPOINT;
  function post(body){
    return fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||'server');return j})});
  }
  var MSG={email:"Cette adresse n'a pas l'air valide. Vérifie-la et réessaie.",consent:'Coche la case pour confirmer ton accord.',rate:'Trop de tentatives. Réessaie dans une heure.'};
  if(url)document.querySelectorAll('form.mf-news').forEach(function(f){
    f.hidden=false;
    var fb=f.parentNode.querySelector('[data-news-fallback]');if(fb)fb.hidden=true;
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var b=f.querySelector('button'),m=f.querySelector('.msg');
      b.disabled=true;m.className='msg';m.textContent='Envoi en cours';
      post({action:'subscribe',email:f.email.value,consent:f.consent.checked,website:f.website.value,source:location.pathname})
        .then(function(){f.reset();m.textContent="C'est noté. Tu recevras le premier numéro dès son lancement."})
        .catch(function(x){m.className='msg err';m.textContent=MSG[x.message]||"L'inscription n'a pas marché. Réessaie dans un instant."})
        .then(function(){b.disabled=false});
    });
  });
  var u=document.getElementById('unsub');
  if(u){
    var t=new URLSearchParams(location.search).get('t'),o=document.getElementById('unsub-msg');
    if(!t||!url){u.hidden=true;o.textContent='Lien incomplet. Écris à contact@moneyflow2026.com et ton adresse sera supprimée.'}
    u.addEventListener('click',function(){
      u.disabled=true;
      post({action:'unsubscribe',token:t}).then(function(){u.hidden=true;o.textContent="C'est fait : ton adresse est supprimée."})
        .catch(function(){u.disabled=false;o.textContent='La désinscription a échoué. Réessaie, ou écris à contact@moneyflow2026.com.'});
    });
  }
})();
