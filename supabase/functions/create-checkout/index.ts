// Supabase Edge Function: create-checkout
// Secrets requeridos: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, MERCADOPAGO_ACCESS_TOKEN, SITE_URL
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const siteUrl = Deno.env.get("SITE_URL") || "*";
const corsHeaders = {
 "Access-Control-Allow-Origin": siteUrl,
 "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
 "Access-Control-Allow-Methods": "POST, OPTIONS",
};
Deno.serve(async (req) => {
 if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
 if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });
 try {
  const { customer, items } = await req.json();
  if (!customer?.name || !customer?.email || !Array.isArray(items) || !items.length) throw new Error("Datos de compra incompletos");
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const slugs = items.map((x: any) => x.id);
  const { data: products, error } = await supabase.from("products").select("id,slug,name,price,stock,active").in("slug", slugs);
  if (error || !products || products.length !== items.length) throw new Error("No se pudieron validar los productos");
  const normalized = items.map((item: any) => { const p = products.find((x: any) => x.slug === item.id); if (!p || !p.active || item.qty < 1 || (p.stock !== null && p.stock < item.qty)) throw new Error(`Producto no disponible: ${item.name}`); return { id:p.id, slug:p.slug, name:p.name, unit_price:Number(p.price), quantity:Number(item.qty) }; });
  const total = normalized.reduce((s: number, x: any) => s + x.unit_price*x.quantity, 0);
  const { data: order, error: orderError } = await supabase.from("orders").insert({ customer_name:customer.name, customer_email:customer.email, customer_phone:customer.phone, total, status:"pending" }).select().single();
  if(orderError) throw orderError;
  const { error: itemsError } = await supabase.from("order_items").insert(normalized.map((x: any)=>({order_id:order.id,product_id:x.id,product_name:x.name,unit_price:x.unit_price,quantity:x.quantity})));
  if(itemsError) throw itemsError;
  const response = await fetch("https://api.mercadopago.com/checkout/preferences", { method:"POST", headers:{"Authorization":`Bearer ${Deno.env.get("MERCADOPAGO_ACCESS_TOKEN")}`,"Content-Type":"application/json"}, body:JSON.stringify({ items:normalized.map((x:any)=>({title:x.name,quantity:x.quantity,unit_price:x.unit_price,currency_id:"MXN"})), payer:{name:customer.name,email:customer.email}, external_reference:order.id, back_urls:{success:`${Deno.env.get("SITE_URL")}/pago-exitoso.html?order=${order.id}`,failure:`${Deno.env.get("SITE_URL")}/cart.html?status=failure`,pending:`${Deno.env.get("SITE_URL")}/cart.html?status=pending`}, auto_return:"approved" }) });
  const preference = await response.json(); if(!response.ok) throw new Error(preference.message||"Mercado Pago no pudo crear el checkout");
  await supabase.from("orders").update({payment_reference:preference.id}).eq("id",order.id);
  return Response.json({ init_point:preference.init_point, sandbox_init_point:preference.sandbox_init_point, order_id:order.id });
 } catch(e) { return Response.json({error:e.message||"Error al crear el pago"},{status:400}); }
});
