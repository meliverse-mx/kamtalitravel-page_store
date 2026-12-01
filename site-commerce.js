(()=>{
 const cfg=window.KAMTALI_CONFIG||{}; const hasSupabase=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase);
 const db=hasSupabase?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
 window.Kamtali={db,hasSupabase,formatMoney:v=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(Number(v)||0),
  cart(){return JSON.parse(localStorage.getItem('kamtali_cart')||'[]')},
  saveCart(c){localStorage.setItem('kamtali_cart',JSON.stringify(c));document.querySelectorAll('[data-cart-count]').forEach(x=>x.textContent=c.reduce((a,i)=>a+i.qty,0));},
  addToCart(item){let c=this.cart(),found=c.find(x=>x.id===item.id);if(found)found.qty++;else c.push({...item,qty:1});this.saveCart(c);},
  async trips(){if(db){const {data,error}=await db.from('trips').select('*').eq('published',true).order('departure_date',{ascending:true});if(!error&&data?.length)return data;}return window.KAMTALI_DEMO_TRIPS||[];},
  async products(){if(db){const {data,error}=await db.from('products').select('*').eq('active',true).order('name');if(!error&&data?.length)return data;}return window.KAMTALI_DEMO_PRODUCTS||[];}
 };
 document.addEventListener('DOMContentLoaded',()=>{window.Kamtali.saveCart(window.Kamtali.cart());
  document.addEventListener('click',e=>{const btn=e.target.closest('[data-add-product]');if(!btn)return;window.Kamtali.addToCart({id:btn.dataset.id,name:btn.dataset.name,price:Number(btn.dataset.price),image:btn.dataset.image||'',slug:btn.dataset.slug||''});btn.textContent='Agregado ✓';setTimeout(()=>btn.textContent='Agregar al carrito',1300);});
 });
})();
