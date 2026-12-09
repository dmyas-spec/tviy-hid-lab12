document.querySelectorAll('[data-frame-src]').forEach(button=>{
button.addEventListener('click',()=>{
 const frame=document.createElement('iframe');frame.src=button.dataset.frameSrc;
 frame.title=button.dataset.frameTitle;frame.className='h-full w-full border-0';
 frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
 button.replaceWith(frame);frame.focus();
},{once:true});});
