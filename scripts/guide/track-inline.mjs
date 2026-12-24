// ONE small inline helper for the static guide-built pages (/prices, /guide/faq): view_packages (.pk section >= 50% visible or
// filling half the screen, once per page view -> TikTok ViewContent). Clicks (package_cta_click) and FAQ opens are sent by
// public/t/fl-track.js; package_picker_result by the picker script (scripts/guide/packages-html.mjs).
export const trackScript = `<script>(function(){
if(window.__flInline)return;window.__flInline=1;
var path=location.pathname;
var sec=document.querySelector(".pk");
if(sec&&"IntersectionObserver"in window){var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){var e=es[i],vh=(e.rootBounds&&e.rootBounds.height)||innerHeight;if(e.isIntersecting&&(e.intersectionRatio>=0.5||e.intersectionRect.height>=vh*0.5)){io.disconnect();window.flTrack("view_packages",{page_path:path},"ViewContent",{content_id:"fluentia_packages",content_name:"Packages section"});return}}},{threshold:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});io.observe(sec)}
})();</script>`;
