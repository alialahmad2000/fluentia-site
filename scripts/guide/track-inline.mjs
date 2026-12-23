// ONE small inline helper for the static guide-built pages (/prices, /guide/faq): the three listeners of the big update
// (Phase 7), sent through window.flTrack (public/t/fl-track.js: consent, cleaning and every tool live there; calls made
// before it loads wait in flq). Mirrors the listeners of `/`. Emitted on pages that use the {{packages}} or {{faq_*}} slots.
//
//   view_packages        .pk section >= 50% visible (or fills half the screen), once per page view  -> TikTok ViewContent
//   package_cta_click    click on a[data-pkg] (data-pkg-name = display name)                        -> TikTok ClickButton
//   faq_open             <details class="faq-item"> opened by the visitor (not by a #hash), id = q15 / m1 -> ClickButton
//   package_picker_result is sent by the picker script (scripts/guide/packages-html.mjs) through flTrack -> ClickButton
export const trackScript = `<script>(function(){
if(window.__flInline)return;window.__flInline=1;
var path=location.pathname;
var sec=document.querySelector(".pk");
if(sec&&"IntersectionObserver"in window){var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){var e=es[i],vh=(e.rootBounds&&e.rootBounds.height)||innerHeight;if(e.isIntersecting&&(e.intersectionRatio>=0.5||e.intersectionRect.height>=vh*0.5)){io.disconnect();window.flTrack("view_packages",{page_path:path},"ViewContent",{content_id:"fluentia_packages",content_name:"Packages section"});return}}},{threshold:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});io.observe(sec)}
document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest&&ev.target.closest("a[data-pkg]");if(!a)return;var s=a.getAttribute("data-pkg"),n=a.getAttribute("data-pkg-name")||s;window.flTrack("package_cta_click",{package:s,package_name:n,cta_id:a.getAttribute("data-cta")||"",destination:a.getAttribute("href")||"",page_path:path},"ClickButton",{content_id:"fluentia_pkg_"+s,content_name:n,package:s})},true);
document.addEventListener("toggle",function(ev){var d=ev.target;if(!d||d.tagName!=="DETAILS"||!d.classList.contains("faq-item")||!d.open)return;if(window.__flAuto===d){window.__flAuto=null;return}var id=(d.id||"").replace(/^faq-/,"");window.flTrack("faq_open",{question_id:id,page_path:path},"ClickButton",{content_id:"fluentia_faq_"+id,content_name:"FAQ open"})},true);
})();</script>`;
