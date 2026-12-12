/* Editors Community — accepted-order chat */
let activeOrderChat = null;
let orderChatChannel = null;
let orderChatListChannel = null;
let orderChatListRole = "";
let orderChatListKey = "";
let orderChatMessages = new Map();
let orderChatTypingTimer = null;
let orderChatTypingActive = false;
let orderChatPartnerTyping = false;

const CHAT_CODE_EXTENSIONS = ["js","mjs","cjs","ts","jsx","tsx","html","htm","css","scss","sass","less","json","py","java","c","h","cpp","hpp","cc","cs","php","rb","go","rs","sql","xml","md","txt","sh","bat","ps1","vue","svelte","astro","yaml","yml","toml","ini","kt","swift","dart","lua","r","ipynb"];
const CHAT_DESIGN_EXTENSIONS = ["jpg","jpeg","png","webp","gif","svg","pdf","psd","ai","eps","fig","sketch","xd","mp4","mov","webm","m4v","aep","prproj","blend","wav","mp3","ogg","ttf","otf","woff","woff2","txt"];
const CHAT_MIME_TYPES = ["application/octet-stream","application/pdf","application/json","application/xml","text/xml","text/plain","text/markdown","text/html","text/css","text/javascript","application/javascript","application/x-javascript","application/x-httpd-php","text/x-php","text/x-python","text/x-java-source","text/x-c","text/x-c++","text/x-c++src","application/sql","image/jpeg","image/png","image/webp","image/gif","image/svg+xml","video/mp4","video/quicktime","video/webm","audio/mpeg","audio/mp4","audio/wav","audio/ogg"];
const CHAT_BUCKET = "order-chat-files";
const CHAT_MAX_FILE_SIZE = 20 * 1024 * 1024;

// Force a Storage-approved MIME for each allowed extension instead of trusting
// browser-specific File.type values (which differ across operating systems).
const CHAT_CONTENT_TYPE_BY_EXTENSION = {
  jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif",svg:"image/svg+xml",
  pdf:"application/pdf",mp4:"video/mp4",m4v:"video/mp4",mov:"video/quicktime",webm:"video/webm",
  mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",txt:"text/plain",md:"text/markdown",json:"application/json",
  xml:"application/xml",sql:"application/sql",html:"text/html",htm:"text/html",css:"text/css",
  js:"text/javascript",mjs:"text/javascript",cjs:"text/javascript",jsx:"text/javascript",ts:"text/javascript",tsx:"text/javascript",
  py:"text/x-python",java:"text/x-java-source",c:"text/x-c",h:"text/x-c",cpp:"text/x-c++src",hpp:"text/x-c++src",
  cc:"text/x-c++src",cs:"application/octet-stream",php:"application/x-httpd-php"
};
function orderChatContentType(extension){
  return CHAT_CONTENT_TYPE_BY_EXTENSION[extension] || "application/octet-stream";
}

function orderChatAllowedExtensions(chat){
  return ["programmer","web-developer","game-developer"].includes(chat.profession_id) ? CHAT_CODE_EXTENSIONS : CHAT_DESIGN_EXTENSIONS;
}
function orderChatFileAccept(chat){
  return orderChatAllowedExtensions(chat).map(ext=>"."+ext).join(",");
}
function orderChatMoney(value){
  return Number(value||0).toLocaleString("fa-IR")+" تومان";
}
function orderChatDate(value){
  try{return formatIranDateTime(value,{dateStyle:"medium",timeStyle:"short"});}catch{return new Date(value).toLocaleString("fa-IR");}
}
function orderChatPartner(chat){
  if(ROLE==="editor")return {id:chat.employer_id,name:chat.employer_name,city:chat.employer_city,avatar:"",emoji:"♙"};
  return {id:chat.editor_id,name:chat.editor_name,city:chat.editor_city,avatar:chat.editor_avatar_url,emoji:chat.editor_avatar_emoji||ini(chat.editor_name)};
}
function orderChatSummaryMarkup(chat){
  const editorSide=ROLE==="editor";
  const partner=orderChatPartner(chat);
  const partnerRows=editorSide
    ? [["نام کارفرما",chat.employer_name],["شهر",chat.employer_city],["شماره تماس",chat.employer_phone],["پیام‌رسان",chat.employer_contact_platform==="eitaa"?"ایتا":chat.employer_contact_platform==="rubika"?"روبیکا":"—"],["شناسه پیام‌رسان",chat.employer_contact_id]]
    : [["نام ادیتور",chat.editor_name],["تخصص",chat.editor_role||professionLabels([chat.profession_id])[0]||"—"],["شهر",chat.editor_city],["حرفه سفارش",professionLabels([chat.profession_id])[0]||chat.profession_id]];
  return '<div class="order-chat-summary" id="orderChatSummary"><section class="order-chat-summary-card" role="dialog" aria-modal="true" aria-labelledby="orderChatSummaryTitle"><div class="order-chat-summary-head"><div><span class="eyebrow">جزئیات همکاری پذیرفته‌شده</span><h3 id="orderChatSummaryTitle">'+esc(chat.order_title)+'</h3></div><button type="button" class="order-chat-icon-btn" data-chat-summary-close aria-label="بستن مشخصات">×</button></div><p>این سفارش به ادیتور و کارفرمای زیر اختصاص داده شده است. جزئیات پیشنهادها را مرور کنید و برای هماهنگی در چت پیام بدهید.</p><div class="order-chat-summary-grid">'+partnerRows.map(row=>'<div class="order-chat-summary-item"><small>'+esc(row[0])+'</small><b>'+esc(row[1]||"—")+'</b></div>').join("")+'<div class="order-chat-summary-item"><small>بودجه اولیه کارفرما</small><b>'+esc(orderChatMoney(chat.order_price))+'</b></div><div class="order-chat-summary-item"><small>مهلت اولیه کارفرما</small><b>'+esc(chat.order_days?fa(chat.order_days)+" روز":"—")+'</b></div><div class="order-chat-summary-item"><small>قیمت پیشنهادی ادیتور</small><b>'+esc(orderChatMoney(chat.editor_price))+'</b></div><div class="order-chat-summary-item"><small>زمان پیشنهادی ادیتور</small><b>'+esc(fa(chat.editor_days))+' روز</b></div></div><div class="order-chat-summary-description">'+esc(chat.order_description||"توضیحی ثبت نشده است.")+'</div><button class="btn full" type="button" style="margin-top:14px" data-chat-summary-close>ورود به گفت‌وگو</button></section></div>';
}
function orderChatMessageMarkup(message){
  const mine=message.sender_id===MY_ID;
  const body=message.message_type==="file"
    ?'<div class="order-chat-file"><span class="order-chat-file-icon"><i class="bi bi-file-earmark"></i></span><span class="order-chat-file-info"><b>'+esc(message.file_name||"فایل پیوست")+'</b><small>'+esc((Number(message.file_size||0)/1024/1024).toFixed(2))+' مگابایت</small></span><button type="button" data-chat-download="'+esc(message.id)+'">دریافت</button></div>'
    :'<div class="order-chat-message-body">'+esc(message.body)+'</div>';
  return '<article class="order-chat-message '+(mine?"mine":"")+'" data-chat-message="'+esc(message.id)+'">'+body+'<div class="order-chat-message-meta"><span>'+esc(mine?"شما":orderChatPartner(activeOrderChat).name)+'</span><time>'+esc(orderChatDate(message.created_at))+'</time></div></article>';
}
function appendOrderChatMessage(message){
  if(!message||orderChatMessages.has(message.id))return;
  orderChatMessages.set(message.id,message);
  const host=$("#orderChatMessages");
  if(!host)return;
  host.querySelector(".order-chat-empty")?.remove();
  host.insertAdjacentHTML("beforeend",orderChatMessageMarkup(message));
  host.scrollTop=host.scrollHeight;
}
function updateOrderChatPresence(){
  if(!orderChatChannel||!activeOrderChat)return;
  const state=orderChatChannel.presenceState();
  const all=Object.values(state||{}).flat();
  const partner=all.find(item=>item.user_id===orderChatPartner(activeOrderChat).id);
  if(!partner)orderChatPartnerTyping=false;
  const dot=$("#orderChatPresenceDot"),label=$("#orderChatPresenceText");
  if(dot)dot.classList.toggle("online",!!partner);
  if(label)label.textContent=orderChatPartner(activeOrderChat).name+" · "+(orderChatPartnerTyping?"در حال تایپ...":partner?"آنلاین":"آفلاین");
  const typing=$("#orderChatTyping");
  if(typing)typing.textContent=orderChatPartnerTyping?orderChatPartner(activeOrderChat).name+" در حال تایپ است...":"";
}
function renderOrderChat(chat,messages,showSummary=true){
  activeOrderChat=chat;
  orderChatMessages=new Map();
  const partner=orderChatPartner(chat);
  const avatar=partner.avatar?'<img src="'+esc(partner.avatar)+'" alt="">':esc(partner.emoji||ini(partner.name));
  const accept=orderChatFileAccept(chat);
  $("#layer").innerHTML='<div class="order-chat-modal" data-order-chat-backdrop><section class="order-chat-dialog" role="dialog" aria-modal="true" aria-label="گفت‌وگوی سفارش"><header class="order-chat-head"><span class="order-chat-avatar">'+avatar+'</span><div class="order-chat-head-main"><h2>'+esc(chat.order_title)+'</h2><div class="order-chat-presence"><i class="order-chat-dot" id="orderChatPresenceDot"></i><span id="orderChatPresenceText">'+esc(partner.name)+' · در حال اتصال...</span></div></div><div class="order-chat-head-actions"><button type="button" class="order-chat-icon-btn" data-chat-summary-open title="مشخصات سفارش">ⓘ</button><button type="button" class="order-chat-icon-btn" data-order-chat-close title="بستن چت">×</button></div></header><div class="order-chat-messages" id="orderChatMessages"><div class="order-chat-empty">هنوز پیامی در این گفت‌وگو نیست. اولین پیام را بفرستید.</div></div><div class="order-chat-typing" id="orderChatTyping"></div><div class="order-chat-error" id="orderChatError"></div><form class="order-chat-composer" id="orderChatForm"><input type="file" id="orderChatFile" class="order-chat-file-input" accept="'+esc(accept)+'"><button type="button" class="order-chat-icon-btn" data-chat-file-choose title="ارسال فایل نمونه‌کار"><i class="bi bi-paperclip"></i></button><textarea id="orderChatText" maxlength="5000" rows="1" placeholder="پیامت را بنویس..."></textarea><button type="submit" class="order-chat-send" id="orderChatSend">ارسال</button></form></section></div>'+orderChatSummaryMarkup(chat);
  (messages||[]).forEach(appendOrderChatMessage);
  const host=$("#orderChatMessages");if(host)host.scrollTop=host.scrollHeight;
  if(!showSummary)$("#orderChatSummary")?.remove();
  updateOrderChatPresence();
}
function startOrderChatListRealtime(){
  if(!MY_ID||!["editor","employer"].includes(ROLE)){
    if(orderChatListChannel)sb.removeChannel(orderChatListChannel);
    orderChatListChannel=null;orderChatListRole="";orderChatListKey="";
    return;
  }
  const key=ROLE+":"+MY_ID;
  if(orderChatListChannel&&orderChatListKey===key)return;
  if(orderChatListChannel)sb.removeChannel(orderChatListChannel);
  orderChatListRole=ROLE;orderChatListKey=key;
  const filter=(ROLE==="editor"?"editor_id":"employer_id")+"=eq."+MY_ID;
  orderChatListChannel=sb.channel("order-chat-list:"+MY_ID)
    .on("postgres_changes",{event:"*",schema:"public",table:"order_chats",filter},payload=>{
      if($("#myOrderChats"))loadMyOrderChats();
      if(ROLE==="editor"&&payload.eventType==="INSERT"&&payload.new?.editor_id===MY_ID&&!activeOrderChat){
        openOrderChat(payload.new.id,true).catch(error=>toast("باز کردن گفت‌وگوی سفارش ناموفق بود: "+error.message));
      }
    }).subscribe();
}
async function loadMyOrderChats(){
  const host=$("#myOrderChats");
  if(!host||!MY_ID||!["editor","employer"].includes(ROLE))return;
  startOrderChatListRealtime();
  host.innerHTML='<div class="empty">در حال دریافت سفارش‌های پذیرفته‌شده...</div>';
  try{
    let query=sb.from("order_chats").select("id,request_id,offer_id,editor_id,employer_id,order_title,profession_id,order_price,order_days,editor_price,editor_days,editor_name,editor_city,editor_role,editor_avatar_url,editor_avatar_emoji,employer_name,employer_city,last_message_at,created_at");
    query=query.eq(ROLE==="editor"?"editor_id":"employer_id",MY_ID).order("last_message_at",{ascending:false}).limit(100);
    const {data,error}=await query;if(error)throw error;
    const chats=data||[];
    host.innerHTML=chats.length?chats.map(chat=>{
      const partner=ROLE==="editor"?chat.employer_name:chat.editor_name;
      const profession=professionLabels([chat.profession_id])[0]||chat.profession_id;
      const avatar=ROLE==="employer"&&chat.editor_avatar_url?'<img src="'+esc(chat.editor_avatar_url)+'" alt="">':esc(ROLE==="employer"?(chat.editor_avatar_emoji||ini(chat.editor_name)):"♙");
      return '<article class="order-chat-card"><span class="order-chat-avatar">'+avatar+'</span><div><h3>'+esc(chat.order_title)+'</h3><p>'+esc(partner)+' · '+esc(profession)+'</p><small>پیشنهاد ادیتور: '+esc(orderChatMoney(chat.editor_price))+' · '+esc(fa(chat.editor_days))+' روز</small></div><button type="button" class="btn sm" data-order-chat-open="'+esc(chat.id)+'">چت آنلاین</button></article>';
    }).join(""):'<div class="empty">هنوز سفارش پذیرفته‌شده‌ای برای گفت‌وگو نداری.</div>';
  }catch(error){host.innerHTML='<div class="empty">دریافت سفارش‌ها ناموفق بود: '+esc(error.message)+'</div>';}
}
async function openOrderChat(chatId,showSummary=true){
  if(!MY_ID||!["editor","employer"].includes(ROLE))throw new Error("برای ورود به چت باید با حساب ادیتور یا کارفرما وارد شوی.");
  if(orderChatChannel){await sb.removeChannel(orderChatChannel);orderChatChannel=null;}
  const {data:chat,error}=await sb.from("order_chats").select("*").eq("id",chatId).single();
  if(error)throw error;
  if(!chat||![chat.editor_id,chat.employer_id].includes(MY_ID))throw new Error("به این گفت‌وگو دسترسی نداری.");
  if((ROLE==="editor"&&chat.editor_id!==MY_ID)||(ROLE==="employer"&&chat.employer_id!==MY_ID))throw new Error("این سفارش متعلق به حساب فعلی نیست.");
  const {data:messages,error:messageError}=await sb.from("order_chat_messages").select("id,chat_id,sender_id,body,message_type,file_path,file_name,file_mime,file_size,created_at").eq("chat_id",chatId).order("created_at",{ascending:true}).limit(300);
  if(messageError)throw messageError;
  orderChatPartnerTyping=false;
  renderOrderChat(chat,messages,showSummary);
  await sb.realtime.setAuth();
  const channel=sb.channel("order-chat:"+chatId,{config:{private:true,presence:{key:MY_ID}}});
  orderChatChannel=channel;
  channel
    .on("postgres_changes",{event:"INSERT",schema:"public",table:"order_chat_messages",filter:"chat_id=eq."+chatId},payload=>appendOrderChatMessage(payload.new))
    .on("presence",{event:"sync"},()=>updateOrderChatPresence())
    .on("presence",{event:"join"},()=>updateOrderChatPresence())
    .on("presence",{event:"leave"},()=>updateOrderChatPresence())
    .on("broadcast",{event:"typing"},payload=>{
      if(payload.payload?.user_id===orderChatPartner(chat).id){
        orderChatPartnerTyping=payload.payload.typing===true;
        updateOrderChatPresence();
      }
    })
    .subscribe(async status=>{
      if(status==="SUBSCRIBED"){
        await channel.track({user_id:MY_ID,role:ROLE,typing:false,online_at:new Date().toISOString()});
        updateOrderChatPresence();
      }else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"){
        const box=$("#orderChatError");if(box)box.textContent="اتصال زنده برقرار نشد؛ پیام‌ها همچنان ذخیره می‌شوند. صفحه را تازه‌سازی کن.";
      }
    });
}
async function openLatestOrderChat(){
  if(!MY_ID||!["editor","employer"].includes(ROLE)){toast("برای چت باید وارد حساب ادیتور یا کارفرما شوی.");return;}
  const {data,error}=await sb.from("order_chats").select("id").eq(ROLE==="editor"?"editor_id":"employer_id",MY_ID).order("last_message_at",{ascending:false}).limit(1).maybeSingle();
  if(error)throw error;
  if(!data?.id){toast("هنوز سفارش پذیرفته‌شده‌ای برای چت نداری.");return;}
  await openOrderChat(data.id,false);
}
async function sendOrderChatText(ev){
  ev.preventDefault();
  if(!activeOrderChat||!MY_ID)return;
  const input=$("#orderChatText"),button=$("#orderChatSend"),body=String(input?.value||"").trim();
  if(!body)return;
  button.disabled=true;
  try{
    const {error}=await sb.from("order_chat_messages").insert({chat_id:activeOrderChat.id,sender_id:MY_ID,body,message_type:"text"});
    if(error)throw error;
    input.value="";
    if(orderChatTypingActive){
      orderChatTypingActive=false;
      if(orderChatTypingTimer)clearTimeout(orderChatTypingTimer);
      orderChatTypingTimer=null;
      await orderChatChannel?.send({type:"broadcast",event:"typing",payload:{user_id:MY_ID,typing:false}});
    }
  }catch(error){const box=$("#orderChatError");if(box)box.textContent=error.message||"ارسال پیام ناموفق بود.";}
  finally{button.disabled=false;input?.focus();}
}
async function sendOrderChatFile(input){
  const file=input.files?.[0],chatId=activeOrderChat?.id;
  if(!file||!chatId||!MY_ID)return;
  const allowedExtensions=orderChatAllowedExtensions(activeOrderChat);
  const ext=(file.name.split(".").pop()||"").toLowerCase();
  if(!allowedExtensions.includes(ext)){toast("این نوع فایل برای حرفه‌ی این سفارش مجاز نیست.");input.value="";return;}
  if(file.size<=0||file.size>CHAT_MAX_FILE_SIZE){toast("حجم فایل باید حداکثر ۲۰ مگابایت باشد.");input.value="";return;}
  const errorBox=$("#orderChatError");if(errorBox)errorBox.textContent="در حال بارگذاری فایل...";
  const id=crypto.randomUUID();
  const path=chatId+"/"+MY_ID+"/"+id+"."+ext;
  try{
    const contentType=orderChatContentType(ext);
    const {error:uploadError}=await sb.storage.from(CHAT_BUCKET).upload(path,file,{contentType,upsert:false});
    if(uploadError)throw uploadError;
    const {error:insertError}=await sb.from("order_chat_messages").insert({
      chat_id:chatId,sender_id:MY_ID,body:"",message_type:"file",
      file_path:path,file_name:file.name,file_mime:contentType,file_size:file.size
    });
    if(insertError){await sb.storage.from(CHAT_BUCKET).remove([path]);throw insertError;}
    if(errorBox)errorBox.textContent="";
    toast("فایل با موفقیت ارسال شد.");
  }catch(error){if(errorBox)errorBox.textContent=error.message||"ارسال فایل ناموفق بود.";}
  finally{input.value="";}
}
async function downloadOrderChatFile(messageId){
  const message=orderChatMessages.get(messageId);
  if(!message?.file_path)throw new Error("فایل پیدا نشد.");
  const {data,error}=await sb.storage.from(CHAT_BUCKET).createSignedUrl(message.file_path,300,{download:message.file_name||true});
  if(error)throw error;
  const link=document.createElement("a");link.href=data.signedUrl;link.target="_blank";link.rel="noopener noreferrer";link.download=message.file_name||"";document.body.appendChild(link);link.click();link.remove();
}
function closeOrderChat(){
  if(orderChatTypingTimer)clearTimeout(orderChatTypingTimer);
  orderChatTypingTimer=null;orderChatTypingActive=false;orderChatPartnerTyping=false;
  if(orderChatChannel){sb.removeChannel(orderChatChannel);orderChatChannel=null;}
  activeOrderChat=null;orderChatMessages=new Map();
  if($("#layer"))$("#layer").innerHTML="";
  // Leave the chat route when closing so the same menu link can open it again.
  if(location.hash==="#/chat-latest"||/^#\/chat\//.test(location.hash)){
    location.hash=ROLE==="editor"?"#/editor-panel":"#/employer-panel";
  }
}
function renderEditorOrdersDashboard(){
  if(ROLE!=="editor"||!MY_ID){location.hash="#/editor/"+encodeURIComponent(MY_ID||"");return;}
  VIEW="editor-orders";
  const editor=EDS.find(item=>item.id===MY_ID);
  app().innerHTML='<div class="verification-wrap"><a class="back" href="#/editor/'+encodeURIComponent(MY_ID)+'">بازگشت به پروفایل</a><div class="card"><span class="eyebrow">پنل اختصاصی ادیتور</span><h1>سفارش‌ها</h1><p class="muted">سفارش‌هایی که پیشنهادت برای آن‌ها پذیرفته شده، اینجا قرار می‌گیرند.</p><div class="order-chat-shortcuts"><button class="btn" type="button" data-chat-latest>چت آنلاین مستقیم</button><a class="btn g" href="#/editor/'+encodeURIComponent(MY_ID)+'">پروفایل من</a></div></div><div class="card order-chat-panel"><div class="order-chat-panel-head"><div><h2>سفارش‌های درحال انجام</h2><p>جزئیات پیشنهاد و گفت‌وگوی هر سفارش را باز کن.</p></div></div><div id="myOrderChats" class="order-chat-list"><div class="empty">در حال دریافت...</div></div></div></div>';
  loadMyOrderChats();
}
function installOrderChatUI(){
  const baseNav=renderNav;
  renderNav=function(){baseNav();startOrderChatListRealtime();const nav=$("#nav");if(!nav||!MY_ID)return;if(ROLE==="editor")nav.insertAdjacentHTML("beforeend",'<a href="#/editor-panel">سفارش‌ها</a><a href="#/chat-latest">چت آنلاین مستقیم</a>');if(ROLE==="employer")nav.insertAdjacentHTML("beforeend",'<a href="#/employer-panel">سفارش‌ها</a><a href="#/chat-latest">چت آنلاین مستقیم</a>');};
  const baseEmployerDashboard=renderEmployerDashboard;
  renderEmployerDashboard=async function(){
    await baseEmployerDashboard();
    const panel=$(".employer-orders-panel");
    if(panel&&!$("#myOrderChats")){
      panel.insertAdjacentHTML("afterend",'<div class="card order-chat-panel"><div class="order-chat-panel-head"><div><h2>سفارش‌های پذیرفته‌شده</h2><p>گفت‌وگوهای سفارش‌هایی که پیشنهادشان را پذیرفته‌ای.</p></div><div class="order-chat-shortcuts"><button type="button" class="btn sm" data-chat-latest>چت آنلاین مستقیم</button></div></div><div id="myOrderChats" class="order-chat-list"><div class="empty">در حال دریافت...</div></div></div>');
    }
    await loadMyOrderChats();
  };
  const baseDecision=decideEmployerOrderOffer;
  decideEmployerOrderOffer=async function(button){
    const decision=button?.dataset?.orderOfferDecision,offerId=button?.dataset?.offerId;
    await baseDecision(button);
    if(decision==="accepted"&&offerId){
      await loadMyOrderChats();
      const {data,error}=await sb.from("order_chats").select("id").eq("offer_id",offerId).maybeSingle();
      if(error)throw error;
      if(data?.id)await openOrderChat(data.id,true);
    }
  };
  const baseRoute=route;
  const applyCustomRoute=async()=>{
    if(location.hash==="#/editor-panel"){renderEditorOrdersDashboard();return true;}
    if(location.hash==="#/chat-latest"){await openLatestOrderChat();return true;}
    const match=location.hash.match(/^#\/chat\/([0-9a-f-]+)$/i);
    if(match){await openOrderChat(match[1],true);return true;}
    return false;
  };
  route=async function(){
    try{
      if(await applyCustomRoute())return;
      await baseRoute();
    }catch(error){toast(error.message||"باز کردن سفارش ناموفق بود.");}
  };
  // Replace the main router listener with the wrapper; a second listener caused
  // custom chat routes to execute twice on every hash change.
  removeEventListener("hashchange",baseRoute);
  addEventListener("hashchange",route);
  document.addEventListener("click",ev=>{
    const open=ev.target.closest("[data-order-chat-open]");
    if(open){ev.preventDefault();openOrderChat(open.dataset.orderChatOpen,true).catch(error=>toast(error.message));return;}
    if(ev.target.closest("[data-chat-latest]")){ev.preventDefault();openLatestOrderChat().catch(error=>toast(error.message));return;}
    if(ev.target.closest("[data-order-chat-close]")||ev.target.matches(".order-chat-modal[data-order-chat-backdrop]")){ev.preventDefault();closeOrderChat();return;}
    if(ev.target.closest("[data-chat-summary-close]")){$("#orderChatSummary")?.remove();return;}
    if(ev.target.closest("[data-chat-summary-open]")){if(activeOrderChat&&!$("#orderChatSummary"))$("#layer").insertAdjacentHTML("beforeend",orderChatSummaryMarkup(activeOrderChat));return;}
    const download=ev.target.closest("[data-chat-download]");
    if(download){ev.preventDefault();downloadOrderChatFile(download.dataset.chatDownload).catch(error=>toast(error.message));return;}
    if(ev.target.closest("[data-chat-file-choose]")){$("#orderChatFile")?.click();return;}
  });
  document.addEventListener("submit",ev=>{if(ev.target.id==="orderChatForm"){sendOrderChatText(ev).catch(error=>toast(error.message));}});
  document.addEventListener("change",ev=>{if(ev.target.id==="orderChatFile")sendOrderChatFile(ev.target);});
  document.addEventListener("input",ev=>{
    if(ev.target.id!=="orderChatText"||!orderChatChannel)return;
    if(!orderChatTypingActive){orderChatTypingActive=true;orderChatChannel.send({type:"broadcast",event:"typing",payload:{user_id:MY_ID,typing:true}});}
    if(orderChatTypingTimer)clearTimeout(orderChatTypingTimer);
    orderChatTypingTimer=setTimeout(()=>{
      orderChatTypingActive=false;
      orderChatChannel?.send({type:"broadcast",event:"typing",payload:{user_id:MY_ID,typing:false}});
    },1100);
  });
  document.addEventListener("keydown",ev=>{
    if(ev.key==="Escape"&&activeOrderChat){ev.stopImmediatePropagation();closeOrderChat();}
  },true);
}
installOrderChatUI();
