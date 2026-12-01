set -e
cd /home/user/claude/fraud-edu
for n in 1 2 3 4; do
  node tools/render.cjs src/part$n.html --video out/final/part$n.mp4 --fps 30 --workers 4 2>&1 | tail -1
done
for n in 1 2 3 4; do ffprobe -v error -show_entries format=duration -of csv=p=0 out/final/part$n.mp4; done
