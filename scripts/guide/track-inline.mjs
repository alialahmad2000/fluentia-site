// ONE small inline helper for the static guide-built pages (/prices, /guide/faq): sends the measurement events of the
// big update (Phase 7) to GA4 (window.gtag, already on every guide page) AND TikTok (ttq), with hero_variant.
// Mirrors src/lib/track.js on `/`. Emitted once per page that uses the {{packages}} or {{faq_*}} slots.
//
//   window.flTrack(name, gaParams, tiktokStandardEvent, tiktokProps)   fire one event to both pixels
//   view_packages        .pk section >= 50% visible (or fills half the screen), once per page view  -> TikTok ViewContent
//   package_cta_click    click on a[data-pkg] (data-pkg-name = display name)                        -> TikTok ClickButton
//   faq_open             <details class="faq-item"> opened by the visitor (not by a #hash), id = q15 / m1 -> ClickButton
//   package_picker_result is sent by the picker script (scripts/guide/packages-html.mjs) through flTrack -> ClickButton
//
// hero_variant: window.__heroVariant (only index.html sets it) else localStorage flu_hero_variant (the SPA's key), "a"|"b";
// a visitor with no variant simply sends no hero_variant parameter — exactly what `/` does (experimentParams()).
// TikTok: same consent rule as the SPA (localStorage fluentia_cookie_consent_v1, marketing): without it the SDK is never
// downloaded, calls die with the page. Pixel id as in index.html.
const TT_ID = "D79DFR3C77UA3HU6E70G";

export const trackScript = `<script>(function(){
if(window.flTrack)return;
function hv(){try{var v=window.__heroVariant||localStorage.getItem("flu_hero_variant");return v==="a"||v==="b"?v:null}catch(e){return null}}
var c=null;try{c=JSON.parse(localStorage.getItem("fluentia_cookie_consent_v1")||"null")}catch(e){}
(function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
if(c&&c.marketing){ttq.grantConsent();var go=function(){if(w.__tiktokLoaded)return;w.__tiktokLoaded=true;ttq.load("${TT_ID}");ttq.page()};if(d.readyState==="complete")go();else addEventListener("load",go,{once:true})}else{ttq.holdConsent()}
})(window,document,"ttq");
window.flTrack=function(name,p,std,tp){
try{var q={};for(var k in p)q[k]=p[k];var v=hv();if(v)q.hero_variant=v;if(window.gtag)window.gtag("event",name,q)}catch(e){}
try{if(window.ttq){var o={content_type:"product",fluentia_event:name};for(var k in tp)o[k]=tp[k];var v2=hv();if(v2)o.hero_variant=v2;window.ttq.track(std,o)}}catch(e){}
};
var path=location.pathname;
var sec=document.querySelector(".pk");
if(sec&&"IntersectionObserver"in window){var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){var e=es[i],vh=(e.rootBounds&&e.rootBounds.height)||innerHeight;if(e.isIntersecting&&(e.intersectionRatio>=0.5||e.intersectionRect.height>=vh*0.5)){io.disconnect();window.flTrack("view_packages",{page_path:path},"ViewContent",{content_id:"fluentia_packages",content_name:"Packages section"});return}}},{threshold:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});io.observe(sec)}
document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest&&ev.target.closest("a[data-pkg]");if(!a)return;var s=a.getAttribute("data-pkg"),n=a.getAttribute("data-pkg-name")||s;window.flTrack("package_cta_click",{package:s,package_name:n,cta_id:a.getAttribute("data-cta")||"",destination:a.getAttribute("href")||"",page_path:path},"ClickButton",{content_id:"fluentia_pkg_"+s,content_name:n,package:s})},true);
document.addEventListener("toggle",function(ev){var d=ev.target;if(!d||d.tagName!=="DETAILS"||!d.classList.contains("faq-item")||!d.open)return;if(window.__flAuto===d){window.__flAuto=null;return}var id=(d.id||"").replace(/^faq-/,"");window.flTrack("faq_open",{question_id:id,page_path:path},"ClickButton",{content_id:"fluentia_faq_"+id,content_name:"FAQ open"})},true);
})();</script>`;
