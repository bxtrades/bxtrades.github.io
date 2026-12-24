import sherpa_onnx as so,numpy as np,soundfile as sf,sys,glob
def sup():
    d=glob.glob('sherpa-onnx-supertonic*/')[0]
    m=so.OfflineTtsSupertonicModelConfig(d+'duration_predictor.int8.onnx',d+'text_encoder.int8.onnx',d+'vector_estimator.int8.onnx',d+'vocoder.int8.onnx',d+'tts.json',d+'unicode_indexer.bin',d+'voice.bin')
    c=so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m,num_threads=2));t=so.OfflineTts(c)
    def f(x,sid=0,sp=1.0,steps=20):
        g=so.GenerationConfig();g.sid=sid;g.speed=sp;g.num_steps=steps;g.extra={'lang':'en'};a=t.generate(x,g);return np.array(a.samples,dtype=np.float32),a.sample_rate
    return f,t.num_speakers
def pock(ref):
    d='sherpa-onnx-pocket-tts-2026-01-26/'
    m=so.OfflineTtsPocketModelConfig(lm_flow=d+'lm_flow.onnx',lm_main=d+'lm_main.onnx',encoder=d+'encoder.onnx',decoder=d+'decoder.onnx',text_conditioner=d+'text_conditioner.onnx',vocab_json=d+'vocab.json',token_scores_json=d+'token_scores.json')
    t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(pocket=m,num_threads=2)))
    r,sr=sf.read(ref,dtype='float32');r=r if r.ndim==1 else r.mean(1);r=r[:sr*12]
    def f(x,steps=8,seed=3):
        g=so.GenerationConfig();g.reference_audio=r;g.reference_sample_rate=sr;g.num_steps=steps;g.extra={'temperature':'0.7','seed':str(seed)};a=t.generate(x,g);return np.array(a.samples,dtype=np.float32),a.sample_rate
    return f
