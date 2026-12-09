const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../js/media.js'),'utf8');

// Перевіряємо інтеграційний код; браузер і самі CDN-бібліотеки тут не емулюються.
function boot({missingSwiper=false,missingFancybox=false,reduced=false}={}) {
  let ready, created=0, config, fancy;
  const events={}, buttons=[{hidden:true},{hidden:true},{hidden:true}];
  const motion={matches:reduced,addEventListener:(name,fn)=>events.motion=fn};
  const toggle={hidden:true,attrs:{},addEventListener:(n,f)=>events['toggle:'+n]=f,setAttribute(n,v){this.attrs[n]=v;}};
  const fallback={hidden:false}; const root={};
  const document={activeElement:null,addEventListener:(name,fn)=>{assert.equal(name,'DOMContentLoaded');ready=fn;},querySelector:(s)=>({'#reviews':region,'#reviews-autoplay':toggle,'#reviews-fallback':fallback}[s])};
  const region={querySelector:s=>s==='.reviews-swiper'?root:{selector:s},querySelectorAll:()=>buttons,contains:x=>x===toggle,addEventListener:(n,f)=>events[n]=f};
  const autoplay={running:true,start(){this.running=true;},stop(){this.running=false;}};
  const instance={autoplay,params:{speed:550}};
  function Swiper(el,options){assert.equal(el,root);created++;config=options;return instance;}
  const Fancybox={bind:(selector,options)=>{fancy={selector,options};}};
  const window={Swiper:missingSwiper?undefined:Swiper,Fancybox:missingFancybox?undefined:Fancybox,matchMedia:()=>motion};
  vm.runInNewContext(source,{window,document,Swiper,Fancybox,requestAnimationFrame:fn=>fn()});
  assert.equal(created,0,'must wait for DOM readiness');
  ready();
  return {get config(){return config;},get fancy(){return fancy;},instance,autoplay,toggle,buttons,fallback,events,motion,document};
}
test('DOM ready: scoped carousel and 1/2/3 responsive slides',()=>{
  const x=boot(); assert.equal(x.config.slidesPerView,1); assert.equal(x.config.breakpoints[768].slidesPerView,2); assert.equal(x.config.breakpoints[1024].slidesPerView,3);
  assert.equal(x.config.loop,true); assert.equal(x.config.autoplay.delay,3500); assert.equal(x.config.autoplay.pauseOnMouseEnter,true); assert.equal(x.config.pagination.clickable,true);
  assert.equal(x.fallback.hidden,true); assert.ok(x.buttons.every(b=>!b.hidden));
});
test('missing CDN: no exception, readable fallback and hidden controls',()=>{
  const x=boot({missingSwiper:true,missingFancybox:true}); assert.equal(x.config,undefined); assert.equal(x.fallback.hidden,false); assert.ok(x.buttons.every(b=>b.hidden)); assert.equal(x.toggle.hidden,true);
});
test('gallery still initializes if Swiper is unavailable',()=>{
  const x=boot({missingSwiper:true}); assert.equal(x.fancy.selector,"[data-fancybox='games-gallery']");
});
test('reduced motion stops autoplay and transition animation',()=>{
  const x=boot({reduced:true}); assert.equal(x.autoplay.running,false); assert.equal(x.config.speed,0); assert.equal(x.fancy.options.animated,false); assert.equal(x.toggle.attrs['aria-pressed'],'true');
});
test('pause/resume button changes autoplay and accessible state',()=>{
  const x=boot(); x.events['toggle:click'](); assert.equal(x.autoplay.running,false); assert.equal(x.toggle.attrs['aria-pressed'],'true');
  x.events['toggle:click'](); assert.equal(x.autoplay.running,true); assert.equal(x.toggle.attrs['aria-pressed'],'false');
});
test('keyboard focus stops rotation; leaving region resumes',()=>{
  const x=boot(); x.document.activeElement=x.toggle; x.events.focusin(); assert.equal(x.autoplay.running,false);
  x.document.activeElement=null; x.events.focusout(); assert.equal(x.autoplay.running,true);
});
test('changed reduced-motion preference is applied dynamically',()=>{
  const x=boot(); x.motion.matches=true; x.events.motion(); assert.equal(x.autoplay.running,false); assert.equal(x.instance.params.speed,0);
});
test('Fancybox configuration: album, fade, zoom and focus return',()=>{
  const x=boot(); assert.equal(x.fancy.options.Carousel.transition,'fade'); assert.equal(x.fancy.options.Images.Panzoom.maxScale,3); assert.equal(x.fancy.options.placeFocusBack,true);
  assert.ok(x.fancy.options.Toolbar.display.right.includes('zoomIn')); assert.ok(x.fancy.options.Toolbar.display.right.includes('close'));
});
