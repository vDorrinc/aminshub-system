import json
REF_TEXT = "একটা কাপড়, যেটা আংটির ভেতর দিয়ে চলে যেত! শুনেছো, এই কাপড় তৈরি বন্ধ করতে নাকি তাঁতিদের আঙুল কেটে দেওয়া হয়েছিল? কিন্তু আসল গল্পটা আরও ভয়ংকর।"
LINES = [
 "মাত্র দুই টাকার জন্য কেউ পাঁচ বছর লড়াই করে?",
 "ভারতের রাজস্থানের এক ইঞ্জিনিয়ার, সুজিত স্বামী, ঠিক সেটাই করেছিলেন।",
 "শেষে কী হয়েছিল, সেটা আমি একদম শেষে বলছি।",
 "দুই হাজার সতেরো সালে তিনি একটা ট্রেনের টিকিট বাতিল করেন।",
 "রেলওয়ে তার কাছ থেকে পঁয়ত্রিশ টাকা বাড়তি কেটে নেয়।",
 "দুই বছর পর টাকা ফেরত এল, কিন্তু পঁয়ত্রিশ নয়, তেত্রিশ টাকা।",
 "বাকি দুই টাকার জন্য তিনি প্রায় পঞ্চাশটা তথ্য অধিকার আবেদন করলেন।",
]
code = lambda s: {"cell_type":"code","metadata":{},"execution_count":None,"outputs":[],"source":s}
md = lambda s: {"cell_type":"markdown","metadata":{},"source":s}
cells = [
 md("# IndicF5 voice test (Bangla Orbit)\nRuntime → Change runtime type → **T4 GPU**. Then run each cell from top to bottom."),
 code("!nvidia-smi --query-gpu=name,memory.total --format=csv"),
 code("!pip -q install git+https://github.com/ai4bharat/IndicF5.git\n!pip -q install soundfile"),
 md("## Sign in to Hugging Face\nFirst open https://huggingface.co/ai4bharat/IndicF5 and accept the terms. Then make a **Read** token at https://huggingface.co/settings/tokens and paste it in the box below."),
 code("from huggingface_hub import notebook_login\nnotebook_login()"),
 md("## Upload `ref_amin.wav`\nFrom `C:\\\\Meftahul Amin\\\\banglaorbit\\\\tts-test`."),
 code("from google.colab import files\nup = files.upload()\nREF = list(up)[0]\nprint(REF)"),
 code("import time, numpy as np, soundfile as sf\nfrom transformers import AutoModel\nt=time.time()\nmodel = AutoModel.from_pretrained('ai4bharat/IndicF5', trust_remote_code=True)\nprint('loaded in', round(time.time()-t), 's')"),
 code("REF_TEXT = " + json.dumps(REF_TEXT, ensure_ascii=False) + "\nLINES = " + json.dumps(LINES, ensure_ascii=False, indent=1) + "\n\nSR = 24000\ngap = np.zeros(int(SR*0.3), dtype=np.float32)\nparts = []\nt = time.time()\nfor i, line in enumerate(LINES, 1):\n    a = model(line, ref_audio_path=REF, ref_text=REF_TEXT)\n    a = np.asarray(a)\n    if a.dtype == np.int16:\n        a = a.astype(np.float32) / 32768.0\n    parts += [a.astype(np.float32), gap]\n    print(i, 'done', round(len(a)/SR, 1), 's')\nout = np.concatenate(parts)\nsf.write('indicf5_W01_test.wav', out, SR)\nprint('total audio', round(len(out)/SR, 1), 's; made in', round(time.time()-t), 's')"),
 code("from IPython.display import Audio\nAudio('indicf5_W01_test.wav')"),
 code("files.download('indicf5_W01_test.wav')"),
]
nb = {"cells":cells,"metadata":{"accelerator":"GPU","colab":{"provenance":[]},"kernelspec":{"name":"python3","display_name":"Python 3"}},"nbformat":4,"nbformat_minor":0}
json.dump(nb, open("IndicF5_test.ipynb","w",encoding="utf-8"), ensure_ascii=False, indent=1)
print(sum(len(l) for l in LINES), "chars in test")
