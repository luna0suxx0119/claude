#!/usr/bin/env bash
# 최종 BGM 다시 만들기 (12/01에 실제로 쓴 절차 그대로)
# 사용: bash tools/bgm/make_bgm.sh <v2 영상(부정영업v2_BGM_compressed.mp4)> [목표 길이초=924.4667]
#  1) v2 영상에서 BGM 추출(44.1kHz 스테레오 wav)
#  2) build.py: 원곡의 반복 주기(≈78.5458초) 구간을 218.5·375.5·532.5초 지점에 1번씩 더 끼움
#     (샘플 단위 정렬, 이음 상관 0.999, 0.12초 크로스페이드) → 949.30초
#  3) atempo로 목표 길이에 정확히 맞춤(×1.026865)
#  4) 통합 음량을 재서 단순 볼륨(+dB)만 올려 -20 LUFS (loudnorm 동적 처리는 쓰지 않음)
#  → out/final/부정개통예방교육_BGM_<길이>s.wav(48kHz) / .m4a(256k)
# 참고: ana.py = 반복 주기 찾기, splice.py = 이음 후보 찾기(분석용, 결과는 build.py에 고정됨)
set -e
cd "$(dirname "$0")/../.."
V="$1"; T="${2:-924.4667}"
W=out/bgm_work; mkdir -p $W out/final
ffmpeg -v error -y -i "$V" -vn -ac 2 -ar 44100 -c:a pcm_s16le $W/v2bgm.wav
python3 tools/bgm/build.py $W/v2bgm.wav $W/bgm_ext.wav
B=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $W/bgm_ext.wav)
R=$(python3 -c "print(round($B/$T,6))"); echo "BGM $B s → $T s, 템포 x$R"
ffmpeg -v error -y -i $W/bgm_ext.wav -af "atempo=$R,apad,atrim=0:$T" -ar 48000 -c:a pcm_s16le $W/bgm_t.wav
I=$(ffmpeg -i $W/bgm_t.wav -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | grep -o "I: *-[0-9.]*" | grep -o "\-[0-9.]*")
G=$(python3 -c "print(round(-20-($I),2))"); echo "측정 $I LUFS → 볼륨 +$G dB"
N=$(python3 -c "print(f'{$T:.2f}')")
O="out/final/부정개통예방교육_BGM_${N}s"
ffmpeg -v error -y -i $W/bgm_t.wav -af "volume=${G}dB" -c:a pcm_s16le "$O.wav"
ffmpeg -v error -y -i "$O.wav" -c:a aac -b:a 256k "$O.m4a"
ffmpeg -i "$O.wav" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2
echo "완료 $O.wav / .m4a"
