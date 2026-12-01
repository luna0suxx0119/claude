set -e
cd /home/user/claude/fraud-edu/out/final
S=/tmp/claude-0/-home-user/759cf029-60a8-51e6-8ba9-74bb578a794a/scratchpad/bgm
X=0.4
d1=$(ffprobe -v error -show_entries format=duration -of csv=p=0 part1.mp4); d2=$(ffprobe -v error -show_entries format=duration -of csv=p=0 part2.mp4); d3=$(ffprobe -v error -show_entries format=duration -of csv=p=0 part3.mp4)
o1=$(python3 -c "print(round($d1-$X,3))"); o2=$(python3 -c "print(round($d1+$d2-2*$X,3))"); o3=$(python3 -c "print(round($d1+$d2+$d3-3*$X,3))")
ffmpeg -v error -y -i part1.mp4 -i part2.mp4 -i part3.mp4 -i part4.mp4 -filter_complex \
 "[0:v][1:v]xfade=transition=fade:duration=$X:offset=$o1[a];[a][2:v]xfade=transition=fade:duration=$X:offset=$o2[b];[b][3:v]xfade=transition=fade:duration=$X:offset=$o3,format=yuv420p[v]" \
 -map "[v]" -c:v libx264 -preset medium -crf 15 -r 30 -movflags +faststart full_noBGM.mp4
T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 full_noBGM.mp4)
B=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $S/bgm_ext.wav)
R=$(python3 -c "print(round($B/$T,6))")
echo "영상 $T s / BGM $B s / 템포 x$R"
# 템포 맞춤 → 길이 정확히 맞춤 → -20 LUFS
ffmpeg -v error -y -i $S/bgm_ext.wav -af "atempo=$R,apad,atrim=0:$T,loudnorm=I=-20:TP=-2:LRA=11:linear=true" -ar 48000 -c:a pcm_s16le bgm_final.wav
ffmpeg -v error -y -i full_noBGM.mp4 -i bgm_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart 부정개통예방교육_v3_BGM.mp4
ffmpeg -i 부정개통예방교육_v3_BGM.mp4 -map 0:a -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True Peak"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 부정개통예방교육_v3_BGM.mp4
