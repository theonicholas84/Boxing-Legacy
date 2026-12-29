"""Deterministic, original audience cheer."""
import random,wave,math,struct
random.seed(91)
rate=16000
voices=[(random.uniform(190,630),random.uniform(0,6),random.uniform(1,7)) for _ in range(40)]
with wave.open('public/crowd.wav','wb') as out:
 out.setparams((1,2,rate,0,'NONE','NONE'))
 smooth=0
 samples=[]
 for i in range(2*rate):
  t=i/rate
  smooth=smooth*.7+random.uniform(-1,1)*.3
  cheer=sum(math.sin(6.283*f*t+v+8*math.sin(t*j+v)) for f,v,j in voices)
  env=min(1,t*7)*(1-t/2)**1.35
  samples.append(struct.pack('<h',int(28000*env*(smooth*.85+cheer*.022))))
 out.writeframes(b''.join(samples))
