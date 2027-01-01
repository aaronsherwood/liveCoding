// Eyeo 2012 • Robert Hodgin's studies as live Hydra sources.
// No global Hydra settings, source slots or output buffers are reassigned.
(() => {
  if (window.eyeo?.version === '1.0') return
  const base = new URL('.', document.currentScript?.src?.startsWith('blob:') ? document.baseURI : document.currentScript?.src || document.baseURI)
  const pages = null // portable build embeds the pages here
  const names = ['Flocking','Star','BubbleChamber','BigBang','AntMill','Annihilation','Forces','Matter','Shockwaves','RepulsionGPU','Catalog','Terrain','ShadedSphere','_Room']
  const norm = s => String(s).toLowerCase().replace(/[ _-]/g,'')
  const resolve = s => {
    const name = names.find(n => norm(n) === norm(s))
    if (!name) throw Error('Unknown Eyeo study. Try '+eyeo.list().join(', '))
    return name
  }
  const running = new Map()
  let black
  function launch(name, options) {
    const regl = window.s0?.regl
    if (!regl) throw Error('Start Hydra before calling eyeo()')
    if(!black)black=regl.texture({width:1,height:1})
    const frame = document.createElement('iframe')
    frame.title = 'Eyeo '+name
    frame.setAttribute('aria-hidden','true')
    frame.tabIndex = -1
    frame.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;border:0;z-index:-1'
    const h = {name,frame,options:{},queue:[],api:null,active:true,last:-1,tex:regl.texture({width:1,height:1})}
    h.resize = () => {
      const output = document.querySelector('#hydra-canvas')
      const ratio = output?.width && output.height ? output.width/output.height : innerWidth/innerHeight
      const width = Math.round(Math.max(64,Math.min(3840,Number(h.options.width)||Math.min(1280,output?.width||innerWidth))))
      frame.style.width = width+'px'
      frame.style.height = Math.round(Math.max(64,Math.min(2160,width/ratio)))+'px'
    }
    h.set = opts => {
      Object.assign(h.options,opts)
      h.resize()
      if(h.api)h.api.set(h.options)
    }
    h.key = key => h.api ? h.api.key(key) : h.queue.push(key)
    // Keep existing patches safe after stop, including later restarts.
    h.getTexture = () => h.tex || running.get(name)?.tex || black

    h.stop = () => {
      h.active=false
      window.removeEventListener('resize',h.resize)
      h.api?.release()
      frame.remove()
      h.tex.destroy()
      h.tex=null
      h.api=null
      running.delete(name)
    }
    h.set(options)
    window.addEventListener('resize',h.resize)
    frame.onload = () => {
      if(!h.active)return
      try {
        const w = frame.contentWindow
        if(!w.eyeoConnect)throw Error('Missing Eyeo page for '+name)
        w.eyeoConnect(api=>{
          if(!h.active)return
          h.api=api
          api.set(h.options)
          h.queue.splice(0).forEach(api.key)
        }, canvas=>{
          if(!h.active)return
          if(h.tex.width!==canvas.width || h.tex.height!==canvas.height)h.tex.resize(canvas.width,canvas.height)
          h.tex.subimage(canvas)
        })
      } catch(e) {h.stop();console.error('Eyeo load failed',name,e)}
    }
    running.set(name,h)
    if(pages)frame.srcdoc=pages[name]
    else frame.src=new URL(name+'.html',base).href
    document.body.appendChild(frame)
    return h
  }
  function source(study,options={}){
    const name=resolve(study)
    let h=running.get(name)
    if(!h) h=launch(name,options)
    else if(Object.keys(options).length) h.set(options)
    return h
  }
  function eyeo(study='flocking',options){return window.src(source(study,options))}
  eyeo.version='1.0'
  eyeo.list=()=>names.map(norm)
  eyeo.active=()=>[...running.keys()].map(norm)
  eyeo.key=(name,key)=>{source(name).key(key)}
  eyeo.set=(name,options)=>{source(name,options)}
  eyeo.stop=name=>{
    if(name==null)for(const h of [...running.values()])h.stop()
    else running.get(resolve(name))?.stop()
  }
  eyeo.restart=name=>{
    const old=running.get(resolve(name))
    if(old)old.stop()
    source(name,old?.options)
  }
  eyeo.source=source
  window.eyeo=eyeo
})()
