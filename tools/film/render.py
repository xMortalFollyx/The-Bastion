from run import *
O='/home/claude/film/out/';os.makedirs(O,exist_ok=True)
names=sys.argv[1:] or [b[0] for b in B]
with sync_playwright() as p:
    b,g,L=start(p);t0=time.time();n=0
    for name in names:
        a,z=next((a,z) for m,a,z in B if m==name)
        if os.path.exists(O+name+'.mp4') and os.environ.get('KEEP'): continue
        N=round((z-a)*FPS)
        f=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',str(FPS),'-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-r',str(FPS),O+name+'.part.mp4'],stdin=subprocess.PIPE)
        for i in range(N):
            f.stdin.write(base64.b64decode(g.evaluate("q=>frame(q)",q(name,a+i/FPS)).split(',')[1]));n+=1
        f.stdin.close()
        if f.wait()==0: os.rename(O+name+'.part.mp4',O+name+'.mp4')
        print(name,N,round((time.time()-t0)/n,3),'s/frame',flush=True)
    b.close();print('DONE',flush=True)
