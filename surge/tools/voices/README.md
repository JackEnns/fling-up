Makes the fighter voices. Model: Supertonic 3, int8 for sherpa-onnx (npm: @3sln/donki-lle-voice-multi, -2, -3, base64 parts listed in voice.js) unpacked into `stm/`.
Checker: Whisper small for faster-whisper (npm: @skillninja/shortmovie-telop-model-p0 to p3, join model.bin parts) in `ws/m/`.
Needs: pip install sherpa-onnx faster-whisper praat-parselmouth scipy, and ffmpeg. Run from a work folder holding `stm/` and `ws/`:
1. `python3 make.py K 6` for K = 0..3 at the same time: six takes of every line into `tk/`
2. `python3 score.py K` for K = 0..3 at the same time: checks the words are understood
3. `python3 pack.py`: keeps the best take, evens loudness, writes `snd/*.mp3` and `js/clips.js`. Lines under WEAK need new takes.
