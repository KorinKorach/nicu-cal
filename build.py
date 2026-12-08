# בנייה לפני עדכון האתר: מאחד את קבצי הקוד לקובץ אחד ומעדכן מספרי גרסה.
# הרצה:  python build.py
import io, re, time
ORDER = ["age","pku","bili-aap-data","bili","sepsis","sga","hc","drugs","equip","feed","app","guide","preemie"]
v = time.strftime("%Y%m%d%H%M")
parts = [io.open("js/%s.js" % n, encoding="utf-8").read() for n in ORDER]
io.open("js/bundle.js", "w", encoding="utf-8", newline="\n").write("\n;\n".join(parts) + "\n")
s = io.open("index.html", encoding="utf-8").read()
s = re.sub(r'(<script src="js/)[^"]+(")', lambda m: m.group(0), s)
s = re.sub(r'\?v=\d+"', '?v=%s"' % v, s)
io.open("index.html", "w", encoding="utf-8", newline="\n").write(s)
w = io.open("sw.js", encoding="utf-8").read()
w = re.sub(r'const VER = "[^"]*";', 'const VER = "%s";' % v, w)
io.open("sw.js", "w", encoding="utf-8", newline="\n").write(w)
print("built", v)
