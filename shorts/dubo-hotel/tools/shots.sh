# contact sheets: bash tools/shots.sh t1 t2 ...   (run from the project folder)
rm -rf out/st; (cd ~/lemo-opuscar && node core/render/still.mjs "/c/Meftahul Amin/shorts/dubo-hotel" "$@" --size 1080x1920 --out "/c/Meftahul Amin/shorts/dubo-hotel/out/st") 2>&1 | grep -v "ms$"
ls -v out/st/*.jpg | python -c "
import sys;from PIL import Image,ImageDraw
F=sorted([l.strip() for l in sys.stdin],key=lambda f:float(f.split('t_')[-1][:-4]))
for s in range(0,len(F),10):
    P=F[s:s+10];S=Image.new('RGB',(5*324,((len(P)+4)//5)*576))
    for i,f in enumerate(P):
        im=Image.open(f).resize((324,576));ImageDraw.Draw(im).text((8,558),f.split('t_')[-1][:-4],fill='red');S.paste(im,(i%5*324,i//5*576))
    S.save(f'out/sheet{s//10}.jpg',quality=88)
"
