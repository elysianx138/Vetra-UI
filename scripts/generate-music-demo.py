# Optional demo asset generator. Run from the repository root. Requires NumPy and FFmpeg.
import numpy as np,subprocess
sr=32000
for k,root in enumerate([48,45,50,43]):
 beat=[.84,.74,.91,.8][k]
 n=int(beat*4*24*sr)
 a=np.zeros((n,2))
 rng=np.random.default_rng(k)
 def note(start,pitch,vol,length,soft=False):
  i=int(start*beat*sr)
  t=np.arange(min(n-i,int(sr*length)))/sr
  w=2*np.pi*440*2**((pitch-69)/12)*t
  x=(np.sin(w)+.35*np.sin(2.001*w)+.15*np.sin(3.002*w)*np.exp(-3*t))
  x*=vol*(1-np.exp(-t/(.48 if soft else .006)))*np.exp(-4*t/length)*np.minimum(1,(length-t)*5)
  p=rng.uniform(.27,.73)
  a[i:i+len(t)]+=x[:,None]*np.array([p,1-p])
 for bar in range(24):
  ch=[[0,4,7,11,14],[-3,0,4,7,11],[-7,-3,0,4,7],[-5,2,5,9,14]][(bar+k)%4]
  for j in [0,1,2,3]:note(bar*4,root+ch[j]-(12 if j==0 else 0),.28 if not j else .105,7,True)
  for j,d in enumerate([[0,1.5,2,3.5],[0,.75,2.5],[0,2,3],[0,1,1.5,3]][k]):
   note(bar*4+d,root+ch[(j+bar//4)%5]+12,.19 if j else .32,4)
  if bar%4 in [1,2]:note(bar*4+.5,root+24+ch[bar%3],.12,5)
 for lag in [.75,1.5,2.25]:
  m=int(lag*beat*sr)
  a[m:]+=.21*a[:-m,::-1]
 a[-sr*4:]*=np.linspace(1,0,sr*4)[:,None]
 subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','112k',f'playground/music/{k}.mp3'],input=(a/np.max(abs(a))*.85).astype('f').tobytes(),check=True)
