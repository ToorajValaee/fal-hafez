/* Fal Hafez embedding helper — https://badje.ir */
(function(){
  'use strict';
  var script=document.currentScript;
  if(!script)return;
  var origin=new URL(script.src).origin;
  var nodes=document.querySelectorAll('[data-fal-hafez]:not([data-fal-hafez-ready])');
  nodes.forEach(function(el){
    el.setAttribute('data-fal-hafez-ready','true');
    var frame=document.createElement('iframe');
    frame.src=origin+'/widget';frame.title=el.getAttribute('data-title')||'فال حافظ';
    frame.loading='lazy';frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    frame.style.cssText='display:block;width:100%;min-height:580px;border:0;border-radius:16px;background:#151629';
    el.appendChild(frame);
  });
})();
