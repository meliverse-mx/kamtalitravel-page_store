// Cuenta regresiva reutilizable. Solo se activa para salidas con fecha confirmada.
(function(){
  const pad=n=>String(n).padStart(2,'0');
  function render(el){
    if(el.dataset.confirmed!=='true'||!el.dataset.countdown){el.innerHTML='<div class="kt-countdown-pending">Fecha pendiente de confirmación</div>';return;}
    const target=new Date(el.dataset.countdown).getTime();
    if(!Number.isFinite(target)){el.innerHTML='<div class="kt-countdown-pending">Fecha pendiente de confirmación</div>';return;}
    const tick=()=>{
      const diff=target-Date.now();
      if(diff<=0){el.innerHTML='<div class="kt-countdown-pending">¡Es momento de viajar!</div>';return false;}
      const values=[Math.floor(diff/86400000),Math.floor(diff%86400000/3600000),Math.floor(diff%3600000/60000),Math.floor(diff%60000/1000)];
      const labels=['Días','Horas','Minutos','Segundos'];
      el.innerHTML=`<p class="kt-countdown-heading">El viaje inicia en:</p><div class="kt-countdown-grid">${values.map((v,i)=>`<div class="kt-countdown-unit"><span class="kt-countdown-number">${i===0?v:pad(v)}</span><span class="kt-countdown-label">${labels[i]}</span></div>`).join('')}</div>`;
      return true;
    };
    if(tick()){const timer=setInterval(()=>{if(!tick())clearInterval(timer);},1000);}
  }
  window.KamtaliCountdown={init(root=document){root.querySelectorAll('[data-countdown]').forEach(render);}};
  document.addEventListener('DOMContentLoaded',()=>window.KamtaliCountdown.init());
})();
