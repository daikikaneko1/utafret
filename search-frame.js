'use strict';
// This frame runs in a unique opaque origin. The provider never receives
// access to the parent document or its saved songs. Only pass back metadata.
if(window.parent!==window && window.origin==='null'){
  const term=new URLSearchParams(location.hash.slice(1)).get('q');
  if(term?.trim()){
    const url=new URL('https://itunes.apple.com/search');
    url.search=new URLSearchParams({term:term.slice(0,120),country:'jp',lang:'ja_jp',
      media:'music',entity:'song',limit:'35',callback:'utaResults'});
    const tag=document.createElement('script');
    window.utaResults=data=>{
      if(!Array.isArray(data?.results))return;
      const items=data.results.slice(0,35).map(({trackName,artistName})=>({trackName,artistName}));
      window.parent.postMessage({type:'tracks',items},'*');
    };
    tag.onerror=()=>window.parent.postMessage({type:'error'},'*');
    tag.src=url.href;
    document.head.append(tag);
  }
}
