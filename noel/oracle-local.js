let model;
self.onmessage=async({data})=>{
  try{
    if(data.type==='load'){
      const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js');
      env.allowLocalModels=false;
      env.backends.onnx.wasm.numThreads=1;
      model=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{device:'wasm',dtype:'int8',progress_callback:p=>{
        if(p.status==='progress' && p.file.endsWith('.onnx') && p.total>0)
          self.postMessage({type:'status',text:'Téléchargement de l’Oracle : '+Math.floor(100*p.loaded/p.total)+' %'});
      }});
      self.postMessage({type:'ready'});return;
    }
    const system='Tu es l’Oracle du Jardin des croyances. Parle en français, tutoie. Le joueur explore librement une conviction. En une ou deux phrases, reprends un détail précis de sa dernière réponse puis pose une seule question ouverte. Ne décide jamais pour lui. S’il veut arrêter, respecte son choix.';
    const result=await model([{role:'system',content:system},...data.messages],{max_new_tokens:80,do_sample:false,return_full_text:false});
    const output=result[0].generated_text;
    const text=(typeof output==='string'?output:output.at(-1).content).trim();
    if(!text)throw new Error('Réponse vide');
    self.postMessage({type:'reply',text});
  }catch{self.postMessage({type:'error'})}
};
