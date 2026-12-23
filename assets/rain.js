/* Pluie façon Matrix : chiffres et euros. S'arrête hors écran, onglet caché ou mouvement réduit. */
(function(){
  var home=!!document.getElementById('pick'),c=document.createElement('canvas'),x=c.getContext('2d'),S=16,G='0123456789€%+アイウエオカキクケコサシスセソ',W,H,D=[],t=0,vis=true;
  c.id='rain';c.setAttribute('aria-hidden','true');document.body.prepend(c);
  function size(){W=document.documentElement.clientWidth;H=home?620:300;c.style.height=H+'px';c.width=W;c.height=H;D=[];for(var i=0;i<W/S;i++)D.push(Math.random()*-40|0);x.font=S-2+'px "Syne Mono",monospace';x.fillStyle='#060608';x.fillRect(0,0,W,H)}
  function step(){
    x.fillStyle='rgba(6,6,8,.09)';x.fillRect(0,0,W,H);
    for(var i=0;i<D.length;i++){var g=G[Math.random()*G.length|0];x.fillStyle=i%9===0?'rgba(255,45,120,.55)':'rgba(0,255,135,.62)';x.fillText(g,i*S,D[i]*S);if(D[i]*S>H&&Math.random()>.96)D[i]=0;D[i]++}
  }
  size();var w0=W;addEventListener('resize',function(){if(document.documentElement.clientWidth!==w0){size();w0=W;if(still)for(var k=0;k<60;k++)step()}});
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(still){for(var k=0;k<60;k++)step();return}
  if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(c);
  (function loop(n){requestAnimationFrame(loop);if(vis&&!document.hidden&&n-t>80){t=n;step()}})(0);
})();
