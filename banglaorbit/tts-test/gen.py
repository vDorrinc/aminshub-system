import time, numpy as np, soundfile as sf, torch
REF_TEXT = "একটা কাপড়, যেটা আংটির ভেতর দিয়ে চলে যেত! শুনেছো, এই কাপড় তৈরি বন্ধ করতে নাকি তাঁতিদের আঙুল কেটে দেওয়া হয়েছিল? কিন্তু আসল গল্পটা আরও ভয়ংকর।"
LINES = [
 "মাত্র দুই টাকার জন্য কেউ পাঁচ বছর লড়াই করে?",
 "ভারতের রাজস্থানের এক ইঞ্জিনিয়ার, সুজিত স্বামী, ঠিক সেটাই করেছিলেন।",
 "শেষে কী হয়েছিল, সেটা আমি একদম শেষে বলছি।",
 "দুই হাজার সতেরো সালে তিনি একটা ট্রেনের টিকিট বাতিল করেন।",
 "রেলওয়ে তার কাছ থেকে পঁয়ত্রিশ টাকা বাড়তি কেটে নেয়।",
 "দুই বছর পর টাকা ফেরত এল, কিন্তু পঁয়ত্রিশ নয়, তেত্রিশ টাকা।",
 "বাকি দুই টাকার জন্য তিনি প্রায় পঞ্চাশটা তথ্য অধিকার আবেদন করলেন।"
]

SR = 24000
gap = np.zeros(int(SR*0.3), dtype=np.float32)
parts = []
t = time.time()
for i, line in enumerate(LINES, 1):
    a = model(line, ref_audio_path=REF, ref_text=REF_TEXT)
    a = np.asarray(a)
    if a.dtype == np.int16:
        a = a.astype(np.float32) / 32768.0
    parts += [a.astype(np.float32), gap]
    print(i, 'done', flush=True) if False else print(i, 'done', round(len(a)/SR, 1), 's')
out = np.concatenate(parts)
sf.write('indicf5_W01_test.wav', out, SR)
print('total audio', round(len(out)/SR, 1), 's; made in', round(time.time()-t), 's')
