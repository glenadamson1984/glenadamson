import {useEffect,useRef,useState} from 'react';
import ProductShell from '../src/components/ProductShell';
function drawPhoto(ctx,source,turns){
  const {width,height}=ctx.canvas;
  const w=turns%2?height:width,h=turns%2?width:height;
  ctx.save();
  ctx.translate(width/2,height/2);
  ctx.rotate(turns*Math.PI/2);
  ctx.drawImage(source,-w/2,-h/2,w,h);
  ctx.restore();
}

export default function PixelMe(){const [source,setSource]=useState(null),[size,setSize]=useState(64),[palette,setPalette]=useState('original'),[error,setError]=useState(''),[busy,setBusy]=useState(false);const [compare,setCompare]=useState(false);
const [beforeReset,setBeforeReset]=useState(null);
const [previous,setPrevious]=useState(null);
const [exportScale,setExportScale]=useState(1);
const grid=useRef(null),original=useRef(null),canvas=useRef(null),input=useRef(null),job=useRef(0);useEffect(()=>()=>{job.current++;},[]);
const [turns,setTurns]=useState(0);
const width=turns%2?source?.height:source?.width;
const height=turns%2?source?.width:source?.height;
const gridHeight=source?Math.max(1,Math.round(size*height/width)):0;
const scales=[1,2,4,8].filter(n=>Math.max(size,gridHeight)*n<=4096);
const scaleFactor=Math.min(exportScale,scales.at(-1));
useEffect(()=>{grid.current=null;if(!source||!canvas.current)return;const output=canvas.current;const w=width,h=height;const scale=Math.min(1,1400/Math.max(w,h));output.width=Math.round(w*scale);output.height=Math.round(h*scale);const small=document.createElement('canvas');small.width=Number(size);small.height=gridHeight;const ctx=small.getContext('2d',{willReadFrequently:true});drawPhoto(ctx,source,turns);if(palette!=='original'){const pixels=ctx.getImageData(0,0,small.width,small.height);const colours=palette==='mint'?[[21,28,26],[40,79,68],[99,164,133],[196,237,205],[246,248,240]]:[[25,22,30],[91,38,66],[177,52,109],[239,105,159],[255,225,235]];for(let i=0;i<pixels.data.length;i+=4){const brightness=(pixels.data[i]*.2126+pixels.data[i+1]*.7152+pixels.data[i+2]*.0722)/255;const colour=colours[Math.min(4,Math.floor(brightness*5))];[pixels.data[i],pixels.data[i+1],pixels.data[i+2]]=colour;}ctx.putImageData(pixels,0,0);}const out=output.getContext('2d');out.imageSmoothingEnabled=false;out.clearRect(0,0,output.width,output.height);out.drawImage(small,0,0,output.width,output.height);grid.current=small;},[source,size,palette,gridHeight,turns,width,height]);
useEffect(()=>{
  if(!compare || !source || !original.current) return;
  const preview=original.current;
  preview.width=canvas.current.width;
  preview.height=canvas.current.height;
  drawPhoto(preview.getContext('2d'),source,turns);
},[compare,source,turns]);

async function choose(file){
  if(!file) return;
  const id=++job.current;
  setError('');
  if(source) setPrevious(source);
  setSource(null);
  setBusy(true);
  try{
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error('Choose a PNG, JPEG or WebP image.');
    if(file.size>12*1024*1024) throw Error('Please choose an image smaller than 12 MB.');
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();
      image.src=url;
      await image.decode();
      if(image.width*image.height>25000000 || image.width<1 || image.height<1 ||
        Math.max(image.width/image.height,image.height/image.width)>10)
        throw Error('Choose an image up to 25 megapixels with an aspect ratio below 10:1.');
      if(id===job.current){
        setBeforeReset(null);
        setCompare(false);
        setTurns(0);
        setSource(image);
        setPrevious(null);
      }
    }finally{
      URL.revokeObjectURL(url);
    }
  }catch(e){
    if(id===job.current){
      input.current.value='';
      setError(e.name==='Error' ? e.message : 'That image could not be opened. Try another file.');
    }
  }finally{
    if(id===job.current) setBusy(false);
  }
}
function restore(){
  setSource(previous);
  setPrevious(null);
  setError('');
  input.current.focus();
}
function rotate(delta){
  setBeforeReset(null);
  setTurns(current=>(current+delta+4)%4);
}
function resetSettings(){
  setTurns(0);
  setExportScale(1);
  setCompare(false);
  setSize(64);
  setPalette('original');
  setError('');
}
function toggleSettings(){
  if(beforeReset){
    setTurns(beforeReset.turns);
    setSize(beforeReset.size);
    setPalette(beforeReset.palette);
    setExportScale(beforeReset.exportScale);
    setCompare(beforeReset.compare);
    setBeforeReset(null);
    setError('');
  }else{
    setBeforeReset({size,palette,exportScale,compare,turns});
    resetSettings();
  }
}
function reset(){
  if((source||previous||busy) && !window.confirm('Remove the photo and reset all studio settings?')) return;
  setBeforeReset(null);
  resetSettings();
  setPrevious(null);
  job.current++;
  setSource(null);
  setBusy(false);
  if(input.current){
    input.current.value='';
    input.current.focus();
  }
}
function download(compact=false){
  const id=job.current;
  let target=compact?grid.current:canvas.current;
  if(compact&&target&&scaleFactor>1){
    const scaled=document.createElement('canvas');
    scaled.width=target.width*scaleFactor;
    scaled.height=target.height*scaleFactor;
    const context=scaled.getContext('2d');
    if(!context){setError('Try a smaller grid export.');return;}
    context.imageSmoothingEnabled=false;
    context.drawImage(target,0,0,scaled.width,scaled.height);
    target=scaled;
  }
  function failed(){
    if(id===job.current) setError('The image could not be exported. Please try again.');
  }
  if(!target) return failed();
  const filename=compact?'pixel-me-'+target.width+'x'+target.height+'.png':'pixel-me.png';
  try{
    target.toBlob(blob=>{
      if(id!==job.current)return;
      if(!blob)return failed();
      try{
        const url=URL.createObjectURL(blob);
        setTimeout(()=>URL.revokeObjectURL(url),10000);
        const link=document.createElement('a');
        link.href=url;
        link.download=filename;
        link.click();
        setError('');
      }catch{failed();}
    },'image/png');
  }catch{failed();}
}
return <ProductShell name="Pixel Me" kind="pixel"><section className="product-wrap pixel-hero"><span className="product-eyebrow">A SMALL CREATIVE TOOL BY MODERN SOFTWARE</span><h1>Less detail.<br/><em>More character.</em></h1><p>Turn a photo into pixel art. Keep its colours or try our pink and mint palettes, then download your PNG.</p><p id="how" className="product-small">Everything happens in your browser. Your image is not uploaded or saved to a server. No account needed. This is a pixel filter, not an AI portrait generator.</p></section><section id="studio" className="product-wrap pixel-studio"><div className="pixel-controls"><label htmlFor="pixel-file">Choose your image</label><input ref={input} id="pixel-file" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>choose(e.target.files?.[0])}/><p className="product-small">PNG, JPEG or WebP · up to 12 MB / 25 megapixels.</p><label htmlFor="pixel-size">Detail: {size} pixels across</label><input id="pixel-size" type="range" min="16" max="160" step="8" value={size} onChange={e=>{setBeforeReset(null);setCompare(false);setSize(Number(e.target.value));}}/><label htmlFor="pixel-palette">Colour palette</label><select id="pixel-palette" value={palette} onChange={e=>{setBeforeReset(null);setCompare(false);setPalette(e.target.value);}}><option value="original">Original colours</option><option value="pink">Modern pink</option><option value="mint">Modern mint</option></select><button className="product-button" disabled={!source||busy} onClick={()=>download()}>Download pixel art PNG</button>
{source&&<>
  <label htmlFor="grid-scale">Grid export size</label>
  <select id="grid-scale" value={scaleFactor} onChange={e=>{setBeforeReset(null);setExportScale(Number(e.target.value));}}>
    {scales.map(n=><option key={n} value={n}>{n}× · {size*n} × {gridHeight*n} px</option>)}
  </select>
  <button type="button" className="product-outline" onClick={()=>download(true)}>Download grid PNG · {size*scaleFactor} × {gridHeight*scaleFactor}</button>
  <p className="product-small">Choose 1× to edit individual pixels. Larger sizes keep sharp edges and the same level of detail.</p>
  <button type="button" className="product-outline" onClick={toggleSettings}>{beforeReset?"Undo settings reset":"Reset settings and keep photo"}</button>
</>}<button className="product-outline" onClick={reset}>Reset studio</button>{busy&&<p role="status">Opening image…</p>}{error&&<p className="pixel-error" role="alert">{error}</p>}
{error && previous && !busy && <button type="button" className="product-outline" onClick={restore}>Restore previous image</button>}
</div><div className="pixel-canvas">{source?<>
  <div className="pixel-rotation" role="group" aria-label="Rotate photo">
    <button type="button" className="product-outline" onClick={()=>rotate(-1)}>Rotate left 90°</button>
    <button type="button" className="product-outline" onClick={()=>rotate(1)}>Rotate right 90°</button>
    <button type="button" className="product-outline" disabled={!turns} onClick={()=>rotate(-turns)}>Reset rotation</button>
  </div>
  <button type="button" className="product-outline" onClick={()=>setCompare(!compare)}>
    {compare?'Show pixel art':'Show original'}
  </button>
  <span className="product-small" role="status">{compare?'Original image':'Pixel art preview'}{turns>0 && ' · Rotated '+['','90° right','180°','90° left'][turns]}</span>
  <canvas ref={canvas} style={{display:compare?'none':'block'}} aria-label="Your pixel art preview"/>
  {compare && <canvas ref={original} aria-label="Your original image"/>}
</>:<div className="pixel-empty"><strong aria-hidden="true">▪ ▪ ▪</strong><h2>A few pixels.<br/>A fresh perspective.</h2><p>Choose a photo to begin.</p></div>}</div></section></ProductShell>;}
