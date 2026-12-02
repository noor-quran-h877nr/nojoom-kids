/* نجوم الصغار - fix v3: iOS-safe audio (sliced mp3 sprites, silent-switch unlock) + picture-based quizzes for non-readers */
(function () {
var SILENT = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwMwAAAAAAAAAAAAAA/+M4wAAAAAAAAAAAAEluZm8AAAAPAAAABgAAAogAcXFxcXFxcXFxcXFxcXFxcY6Ojo6Ojo6Ojo6Ojo6Ojo6OqqqqqqqqqqqqqqqqqqqqqsfHx8fHx8fHx8fHx8fHx8fH4+Pj4+Pj4+Pj4+Pj4+Pj4+P/////////////////////AAAAAExhdmM2Mi4yOAAAAAAAAAAAAAAAACQDcAAAAAAAAAKIn9Uq5gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/+MYxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV/+MYxDsAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV/+MYxHYAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxLEAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
var SPRF = { ar: 'snd-ar.mp3', names: 'snd-names.mp3', en: 'snd-en.mp3', dua: 'snd-dua.mp3', gm: 'snd-gm.mp3', g3: '2-snd-g3.mp3', g2: '4-snd-g2.mp3', g2b: '5-snd-g2b.mp3', g2g: '6-snd-g2g.mp3', nb: 'snd-nb.mp3', ng: 'snd-ng.mp3' };
var SKIP = 0.0460833, PRE = 0.16, POST = 0.30, PAD0 = 0.03, PAD1 = 0.06, CACHE_MAX = 160;
A.sp = {}; A.cb = new Map(); A.fail = 0; A.mode = 'buf'; A.h = null; A.sil = null;

/* ---- context + unlock (iOS: resume inside a real touch, bypass the silent switch) ---- */
window.ctx = function () {
  if (!A.ctx) { try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
  if (A.ctx && A.ctx.state !== 'running') { try { var p = A.ctx.resume(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  return A.ctx;
};
function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
  var c = window.ctx();
  if (c && !A.kick) { try { var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); A.kick = true; } catch (e) { } }
  try {
    if (!A.sil) { var a = new Audio(); a.src = SILENT; a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', ''); A.sil = a; }
    if (A.sil.paused) { var pp = A.sil.play(); if (pp && pp.catch) pp.catch(function () { }); }
  } catch (e) { }
  prefetch();
}
['touchstart', 'touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { addEventListener(ev, unlockAudio, { capture: true, passive: true }); });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { A.kick = false; if (A.ctx && A.ctx.state !== 'running') { try { A.ctx.resume(); } catch (e) { } } } });

/* ---- mp3 sprite parsing + slicing (CBR): decode only the clip that is needed, not 1000 s of audio ---- */
var BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], SRT = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
function parseMp3(ab) {
  var u = new Uint8Array(ab), p = 0;
  if (u[0] === 0x49 && u[1] === 0x44 && u[2] === 0x33) p = 10 + ((u[6] & 127) << 21 | (u[7] & 127) << 14 | (u[8] & 127) << 7 | (u[9] & 127));
  function hdr(q) {
    if (u[q] !== 255 || (u[q + 1] & 0xe0) !== 0xe0) return null;
    var v = (u[q + 1] >> 3) & 3, l = (u[q + 1] >> 1) & 3; if (l !== 1 || v === 1) return null;
    var bi = u[q + 2] >> 4, si = (u[q + 2] >> 2) & 3, pad = (u[q + 2] >> 1) & 1; if (!bi || bi === 15 || si === 3) return null;
    var br = (v === 3 ? BR1 : BR2)[bi] * 1000, sr = SRT[v][si];
    return { size: Math.floor((v === 3 ? 144 : 72) * br / sr) + pad, spf: v === 3 ? 1152 : 576, sr: sr };
  }
  while (p < u.length - 4 && !hdr(p)) p++;
  var h = hdr(p); if (!h) throw new Error('no mp3 frame');
  for (var i = p + 4; i < p + 64; i++) if ((u[i] === 73 && u[i + 1] === 110 && u[i + 2] === 102 && u[i + 3] === 111) || (u[i] === 88 && u[i + 1] === 105 && u[i + 2] === 110 && u[i + 3] === 103)) { p += h.size; h = hdr(p); break; }
  if (!h) throw new Error('no audio frame');
  return { ab: ab, start: p, fb: h.size, spf: h.spf, sr: h.sr };
}
function sprite(k) {
  if (A.sp[k]) return A.sp[k];
  return A.sp[k] = fetch(SPRF[k]).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); }).then(parseMp3).catch(function (e) { delete A.sp[k]; throw e; });
}
function prefetch() {
  if (A.pf) return; A.pf = true;
  var p = null; try { p = P(); } catch (e) { }
  var order = ['g3', 'g2', 'gm'].concat(p ? (p.g === 'f' ? ['g2g', 'ng'] : ['g2b', 'nb']) : ['g2b', 'nb', 'g2g', 'ng']).concat(['names', 'ar', 'dua', 'en']);
  (function next(i) { if (i >= order.length) return; sprite(order[i]).then(function () { next(i + 1); }, function () { setTimeout(function () { next(i + 1); }, 500); }); })(0);
}
window.loadAudio = function () { window.ctx(); prefetch(); return Promise.resolve(); };
function decode(ab) { var c = window.ctx(); return new Promise(function (res, rej) { var r = c.decodeAudioData(ab, res, rej); if (r && r.then) r.then(res, rej); }); }
var G3 = {"el:A":[0.0,0.929],"el:B":[1.179,0.98],"el:C":[2.408,0.993],"el:D":[3.652,0.939],"el:E":[4.841,0.891],"el:F":[5.982,0.941],"el:G":[7.173,1.122],"el:H":[8.545,0.711],"el:I":[9.506,0.674],"el:J":[10.43,0.772],"el:K":[11.451,1.132],"el:L":[12.833,0.92],"el:M":[14.004,0.811],"el:N":[15.064,0.608],"el:O":[15.922,0.653],"el:P":[16.826,0.698],"el:Q":[17.773,0.632],"el:R":[18.655,1.03],"el:S":[19.935,1.09],"el:T":[21.275,0.764],"el:U":[22.289,0.773],"el:V":[23.312,0.737],"el:W":[24.299,1.406],"el:X":[25.955,1.123],"el:Y":[27.328,1.077],"el:Z":[28.655,0.896],"ep:whatis":[29.801,1.766],"ew:apple":[31.817,0.738],"ew:ball":[32.805,0.652],"ew:bird":[33.706,0.939],"ew:blue":[34.896,0.587],"ew:book":[35.732,1.022],"ew:boy":[37.004,0.682],"ew:bread":[37.936,1.006],"ew:bus":[39.192,0.691],"ew:car":[40.133,0.749],"ew:cat":[41.132,0.733],"ew:cow":[42.115,1.075],"ew:dog":[43.44,0.811],"ew:egg":[44.501,1.048],"ew:father":[45.798,0.935],"ew:fish":[46.984,0.954],"ew:five":[48.188,1.063],"ew:flower":[49.501,0.984],"ew:four":[50.735,0.83],"ew:girl":[51.815,1.068],"ew:grapes":[53.132,1.244],"ew:green":[54.627,0.672],"ew:hat":[55.548,0.704],"ew:house":[56.502,1.003],"ew:ice cream":[57.756,1.357],"ew:juice":[59.363,0.813],"ew:kite":[60.426,0.626],"ew:lion":[61.302,0.964],"ew:milk":[62.516,0.832],"ew:moon":[63.599,1.094],"ew:mother":[64.943,0.917],"ew:nose":[66.111,1.435],"ew:one":[67.796,0.773],"ew:orange":[68.819,0.902],"ew:pizza":[69.97,1.079],"ew:queen":[71.3,1.051],"ew:rabbit":[72.601,1.487],"ew:red":[74.338,1.132],"ew:star":[75.72,1.043],"ew:sun":[77.014,0.918],"ew:three":[78.181,1.194],"ew:tree":[79.625,0.935],"ew:two":[80.809,0.731],"ew:umbrella":[81.79,1.175],"ew:violin":[83.215,1.412],"ew:watch":[84.877,0.939],"ew:water":[86.066,1.113],"ew:xylophone":[87.429,1.6],"ew:yellow":[89.278,1.092],"ew:yo-yo":[90.621,1.261],"ew:zebra":[92.132,1.402],"ln:ا":[93.784,0.983],"ln:ب":[95.016,1.074],"ln:ت":[96.341,1.157],"ln:ث":[97.747,1.162],"ln:ج":[99.16,1.228],"ln:ح":[100.637,0.86],"ln:خ":[101.748,1.402],"ln:د":[103.4,1.106],"ln:ذ":[104.756,1.148],"ln:ر":[106.154,0.883],"ln:ز":[107.287,1.079],"ln:س":[108.616,1.031],"ln:ش":[109.897,1.195],"ln:ص":[111.342,1.283],"ln:ض":[112.876,0.935],"ln:ط":[114.061,0.892],"ln:ظ":[115.204,1.185],"ln:ع":[116.638,0.91],"ln:غ":[117.798,0.87],"ln:ف":[118.919,1.227],"ln:ق":[120.396,1.092],"ln:ك":[121.738,1.163],"ln:ل":[123.151,1.117],"ln:م":[124.517,0.796],"ln:ن":[125.563,0.919],"ln:ه":[126.732,1.534],"ln:و":[128.515,0.876],"ln:ي":[129.641,0.898],"sy:ا:a":[130.789,0.546],"sy:ا:i":[131.585,0.237],"sy:ا:ma":[132.072,1.188],"sy:ا:mi":[133.51,0.517],"sy:ا:mu":[134.278,0.294],"sy:ا:s":[134.821,0.572],"sy:ا:tf":[135.643,0.853],"sy:ا:ti":[136.746,0.235],"sy:ا:tu":[137.231,0.293],"sy:ا:u":[137.774,0.342],"sy:ب:a":[138.366,0.541],"sy:ب:i":[139.157,0.397],"sy:ب:ma":[139.804,0.827],"sy:ب:mi":[140.881,0.392],"sy:ب:mu":[141.522,0.46],"sy:ب:s":[142.232,0.361],"sy:ب:tf":[142.843,0.389],"sy:ب:ti":[143.482,0.57],"sy:ب:tu":[144.302,0.478],"sy:ب:u":[145.03,0.649],"sy:ت:a":[145.929,0.289],"sy:ت:i":[146.468,0.21],"sy:ت:ma":[146.928,0.834],"sy:ت:mi":[148.012,0.324],"sy:ت:mu":[148.586,0.616],"sy:ت:s":[149.452,0.214],"sy:ت:tf":[149.916,0.615],"sy:ت:ti":[150.781,0.852],"sy:ت:tu":[151.883,0.694],"sy:ت:u":[152.827,0.519],"sy:ث:a":[153.596,0.417],"sy:ث:i":[154.263,0.693],"sy:ث:ma":[155.205,0.853],"sy:ث:mi":[156.308,0.463],"sy:ث:mu":[157.021,0.478],"sy:ث:s":[157.749,0.404],"sy:ث:tf":[158.403,0.865],"sy:ث:ti":[159.519,1.125],"sy:ث:tu":[160.893,0.983],"sy:ث:u":[162.126,0.388],"sy:ج:a":[162.764,0.381],"sy:ج:i":[163.395,0.525],"sy:ج:ma":[164.169,1.228],"sy:ج:mi":[165.647,0.473],"sy:ج:mu":[166.37,0.737],"sy:ج:s":[167.357,0.511],"sy:ج:tf":[168.119,0.977],"sy:ج:ti":[169.346,1.015],"sy:ج:tu":[170.611,1.105],"sy:ج:u":[171.966,0.423],"sy:ح:a":[172.638,0.797],"sy:ح:i":[173.685,0.418],"sy:ح:ma":[174.353,1.153],"sy:ح:mi":[175.756,0.434],"sy:ح:mu":[176.439,0.667],"sy:ح:s":[177.357,0.55],"sy:ح:tf":[178.157,0.569],"sy:ح:ti":[178.976,0.357],"sy:ح:tu":[179.583,0.443],"sy:ح:u":[180.276,0.485],"sy:خ:a":[181.012,0.452],"sy:خ:i":[181.713,0.727],"sy:خ:ma":[182.691,1.174],"sy:خ:mi":[184.114,0.461],"sy:خ:mu":[184.825,0.475],"sy:خ:s":[185.55,0.654],"sy:خ:tf":[186.454,0.55],"sy:خ:ti":[187.254,0.709],"sy:خ:tu":[188.213,0.576],"sy:خ:u":[189.039,0.641],"sy:د:a":[189.931,0.702],"sy:د:i":[190.883,0.417],"sy:د:ma":[191.55,0.861],"sy:د:mi":[192.661,0.692],"sy:د:mu":[193.603,0.93],"sy:د:s":[194.783,0.339],"sy:د:tf":[195.371,1.114],"sy:د:ti":[196.735,0.553],"sy:د:tu":[197.538,1.101],"sy:د:u":[198.889,0.613],"sy:ذ:a":[199.752,0.488],"sy:ذ:i":[200.49,0.43],"sy:ذ:ma":[201.17,0.963],"sy:ذ:mi":[202.382,0.457],"sy:ذ:mu":[203.089,0.795],"sy:ذ:s":[204.135,0.354],"sy:ذ:tf":[204.738,1.118],"sy:ذ:ti":[206.106,1.064],"sy:ذ:tu":[207.42,0.835],"sy:ذ:u":[208.505,0.482],"sy:ر:a":[209.237,0.304],"sy:ر:i":[209.791,0.352],"sy:ر:ma":[210.392,0.795],"sy:ر:mi":[211.437,0.612],"sy:ر:mu":[212.299,0.769],"sy:ر:s":[213.317,0.432],"sy:ر:tf":[214.0,0.939],"sy:ر:ti":[215.188,0.668],"sy:ر:tu":[216.106,0.348],"sy:ر:u":[216.704,0.357],"sy:ز:a":[217.311,0.724],"sy:ز:i":[218.285,0.391],"sy:ز:ma":[218.926,0.957],"sy:ز:mi":[220.133,0.787],"sy:ز:mu":[221.171,0.485],"sy:ز:s":[221.905,0.644],"sy:ز:tf":[222.799,1.01],"sy:ز:ti":[224.06,0.726],"sy:ز:tu":[225.036,0.52],"sy:ز:u":[225.806,0.434],"sy:س:a":[226.49,0.471],"sy:س:i":[227.211,0.423],"sy:س:ma":[227.884,0.505],"sy:س:mi":[228.64,0.562],"sy:س:mu":[229.451,0.738],"sy:س:s":[230.439,1.276],"sy:س:tf":[231.965,0.857],"sy:س:ti":[233.072,1.125],"sy:س:tu":[234.447,0.434],"sy:س:u":[235.132,0.833],"sy:ش:a":[236.215,0.749],"sy:ش:i":[237.214,0.508],"sy:ش:ma":[237.971,0.662],"sy:ش:mi":[238.883,0.742],"sy:ش:mu":[239.875,0.674],"sy:ش:s":[240.799,0.645],"sy:ش:tf":[241.694,1.129],"sy:ش:ti":[243.074,0.666],"sy:ش:tu":[243.989,0.46],"sy:ش:u":[244.699,0.417],"sy:ص:a":[245.366,0.439],"sy:ص:i":[246.055,0.791],"sy:ص:ma":[247.096,0.684],"sy:ص:mi":[248.03,0.75],"sy:ص:mu":[249.03,0.59],"sy:ص:s":[249.87,0.373],"sy:ص:tf":[250.493,0.635],"sy:ص:ti":[251.377,0.428],"sy:ص:tu":[252.056,0.738],"sy:ص:u":[253.044,0.431],"sy:ض:a":[253.724,0.547],"sy:ض:i":[254.521,0.411],"sy:ض:ma":[255.183,1.156],"sy:ض:mi":[256.589,0.452],"sy:ض:mu":[257.29,0.736],"sy:ض:s":[258.276,0.352],"sy:ض:tf":[258.878,0.778],"sy:ض:ti":[259.906,0.49],"sy:ض:tu":[260.646,0.445],"sy:ض:u":[261.342,0.769],"sy:ط:a":[262.36,0.3],"sy:ط:i":[262.91,0.366],"sy:ط:ma":[263.526,0.719],"sy:ط:mi":[264.496,0.349],"sy:ط:mu":[265.094,0.535],"sy:ط:s":[265.879,0.499],"sy:ط:tf":[266.629,0.335],"sy:ط:ti":[267.214,0.424],"sy:ط:tu":[267.888,0.286],"sy:ط:u":[268.424,0.481],"sy:ظ:a":[269.156,0.935],"sy:ظ:i":[270.34,0.451],"sy:ظ:ma":[271.041,1.541],"sy:ظ:mi":[272.833,0.838],"sy:ظ:mu":[273.921,0.541],"sy:ظ:s":[274.712,0.895],"sy:ظ:tf":[275.857,0.875],"sy:ظ:ti":[276.983,1.039],"sy:ظ:tu":[278.272,1.426],"sy:ظ:u":[279.948,0.389],"sy:ع:a":[280.588,0.732],"sy:ع:i":[281.569,0.632],"sy:ع:ma":[282.452,0.742],"sy:ع:mi":[283.444,0.716],"sy:ع:mu":[284.409,0.907],"sy:ع:s":[285.566,0.707],"sy:ع:tf":[286.524,0.606],"sy:ع:ti":[287.38,0.769],"sy:ع:tu":[288.398,0.456],"sy:ع:u":[289.104,0.391],"sy:غ:a":[289.745,0.465],"sy:غ:i":[290.46,0.451],"sy:غ:ma":[291.161,1.156],"sy:غ:mi":[292.567,0.464],"sy:غ:mu":[293.281,0.658],"sy:غ:s":[294.19,0.617],"sy:غ:tf":[295.056,0.94],"sy:غ:ti":[296.246,0.889],"sy:غ:tu":[297.385,0.66],"sy:غ:u":[298.295,0.655],"sy:ف:a":[299.201,0.639],"sy:ف:i":[300.089,0.419],"sy:ف:ma":[300.758,0.472],"sy:ف:mi":[301.48,0.814],"sy:ف:mu":[302.545,0.44],"sy:ف:s":[303.234,0.411],"sy:ف:tf":[303.895,0.769],"sy:ف:ti":[304.914,0.815],"sy:ف:tu":[305.979,0.536],"sy:ف:u":[306.765,0.453],"sy:ق:a":[307.468,0.306],"sy:ق:i":[308.024,0.288],"sy:ق:ma":[308.562,0.924],"sy:ق:mi":[309.735,0.587],"sy:ق:mu":[310.572,0.529],"sy:ق:s":[311.351,0.396],"sy:ق:tf":[311.997,0.668],"sy:ق:ti":[312.915,0.517],"sy:ق:tu":[313.682,0.502],"sy:ق:u":[314.434,0.275],"sy:ك:a":[314.959,0.337],"sy:ك:i":[315.546,0.367],"sy:ك:ma":[316.163,0.529],"sy:ك:mi":[316.942,0.279],"sy:ك:mu":[317.471,0.387],"sy:ك:s":[318.108,0.547],"sy:ك:tf":[318.905,0.545],"sy:ك:ti":[319.7,0.59],"sy:ك:tu":[320.54,0.248],"sy:ك:u":[321.038,0.529],"sy:ل:a":[321.818,0.471],"sy:ل:i":[322.539,0.674],"sy:ل:ma":[323.462,1.018],"sy:ل:mi":[324.731,0.516],"sy:ل:mu":[325.496,0.463],"sy:ل:s":[326.209,0.92],"sy:ل:tf":[327.379,1.096],"sy:ل:ti":[328.725,0.441],"sy:ل:tu":[329.416,0.88],"sy:ل:u":[330.546,0.42],"sy:م:a":[331.216,0.704],"sy:م:i":[332.17,0.715],"sy:م:ma":[333.135,0.701],"sy:م:mi":[334.086,0.589],"sy:م:mu":[334.925,0.438],"sy:م:s":[335.613,1.407],"sy:م:tf":[337.269,0.769],"sy:م:ti":[338.288,0.827],"sy:م:tu":[339.365,0.975],"sy:م:u":[340.59,0.392],"sy:ن:a":[341.233,0.376],"sy:ن:i":[341.859,0.406],"sy:ن:ma":[342.514,0.701],"sy:ن:mi":[343.465,0.409],"sy:ن:mu":[344.124,0.768],"sy:ن:s":[345.141,0.329],"sy:ن:tf":[345.72,1.051],"sy:ن:ti":[347.021,0.749],"sy:ن:tu":[348.02,0.448],"sy:ن:u":[348.718,0.61],"sy:ه:a":[349.578,0.706],"sy:ه:i":[350.534,0.345],"sy:ه:ma":[351.129,1.133],"sy:ه:mi":[352.512,0.424],"sy:ه:mu":[353.186,0.42],"sy:ه:s":[353.856,0.346],"sy:ه:tf":[354.452,0.923],"sy:ه:ti":[355.625,0.419],"sy:ه:tu":[356.294,0.634],"sy:ه:u":[357.178,0.316],"sy:و:a":[357.744,0.507],"sy:و:i":[358.501,0.462],"sy:و:ma":[359.213,0.426],"sy:و:mi":[359.889,0.403],"sy:و:mu":[360.542,0.589],"sy:و:s":[361.381,1.051],"sy:و:tf":[362.682,0.406],"sy:و:ti":[363.338,0.467],"sy:و:tu":[364.055,0.557],"sy:و:u":[364.862,0.765],"sy:ي:a":[365.877,0.613],"sy:ي:i":[366.74,0.5],"sy:ي:ma":[367.489,1.033],"sy:ي:mi":[368.772,1.259],"sy:ي:mu":[370.281,0.675],"sy:ي:s":[371.206,0.791],"sy:ي:tf":[372.248,0.397],"sy:ي:ti":[372.894,0.464],"sy:ي:tu":[373.608,0.691],"sy:ي:u":[374.549,0.734]};
window.clip = function (id) {
  var m = D.man || {}, e, k;
  if ((e = G3[id])) k = 'g3';
  else if ((e = m.gm && m.gm[id])) k = 'gm';
  else { k = g2of(id); e = m[k] && m[k][id]; if (!e) { k = sprOf(id); e = m[k] && m[k][id]; } }
  return e ? { id: id, k: k, s: e[0], d: e[1] } : null;
};
function clipBuf(cl) {
  var hit = A.cb.get(cl.id); if (hit) { A.cb.delete(cl.id); A.cb.set(cl.id, hit); return Promise.resolve(hit); }
  return sprite(cl.k).then(function (sp) {
    var T = sp.spf / sp.sr, f0 = Math.max(0, Math.floor((cl.s + SKIP - PRE) / T)), f1 = Math.ceil((cl.s + SKIP + cl.d + POST) / T);
    var b0 = sp.start + f0 * sp.fb, b1 = Math.min(sp.ab.byteLength, sp.start + f1 * sp.fb);
    return decode(sp.ab.slice(b0, b1)).then(function (buf) {
      var it = { b: buf, off: cl.s + SKIP - f0 * T };
      A.cb.set(cl.id, it); if (A.cb.size > CACHE_MAX) A.cb.delete(A.cb.keys().next().value);
      return it;
    });
  });
}
function playHtml(cl, tok) {
  return new Promise(function (res) {
    var a = A.h || (A.h = new Audio()), iv, done = false;
    function fin() { if (done) return; done = true; clearInterval(iv); try { a.pause(); } catch (e) { } res(); }
    function go() {
      try { a.currentTime = Math.max(0, cl.s - 0.02); } catch (e) { }
      var pp = a.play(); if (pp && pp.catch) pp.catch(fin);
      iv = setInterval(function () { if (tok !== A.token || a.currentTime >= cl.s + cl.d + 0.05) fin(); }, 30);
    }
    try {
      if (a.dataset.k !== cl.k) { a.src = SPRF[cl.k]; a.dataset.k = cl.k; a.load(); }
      if (a.readyState >= 1) go(); else { a.onloadedmetadata = go; setTimeout(fin, 9000); }
    } catch (e) { fin(); }
  });
}
function playClip(cl, tok) {
  var c = window.ctx(), pre = Promise.resolve();
  if (c && c.state !== 'running') pre = Promise.race([c.resume(), sleep(500)]).catch(function () { });
  return pre.then(function () {
    if (!c || A.mode === 'html') return null;
    return clipBuf(cl).catch(function (e) { A.fail++; console.warn('slice decode failed', cl.id, e); if (A.fail >= 3) A.mode = 'html'; return null; });
  }).then(function (it) {
    if (tok !== A.token) return;
    if (it) return new Promise(function (res) {
      var src = c.createBufferSource(); src.buffer = it.b; src.connect(c.destination);
      A.cur = src; src.onended = res;
      try { src.start(0, Math.max(0, it.off - PAD0), cl.d + PAD0 + PAD1); } catch (e) { return res(); }
      setTimeout(res, (cl.d + 0.8) * 1000);
    });
    return playHtml(cl, tok);
  });
}
window.say = async function (seq, o) {
  o = o || {};
  if (S.mute) return;
  var tok = ++A.token; stopAll();
  if (!Array.isArray(seq)) seq = [seq];
  window.ctx(); prefetch();
  var mas = $('.mascot'); if (mas && o.talk !== false) mas.classList.add('talk');
  for (var i = 0; i < seq.length; i++) {
    var it = seq[i];
    if (tok !== A.token) return;
    if (typeof it === 'number') { await sleep(it); continue; }
    if (it && it.t) { await speakText(it.t, it.l); continue; }
    if (it && it.u) { await playUrl(it.u); continue; }
    var cl = window.clip(it); if (!cl) continue;
    await playClip(cl, tok);
    await sleep(40);
  }
  if (mas) mas.classList.remove('talk');
};
var _stop = window.stopAll;
window.stopAll = function () { _stop(); try { if (A.h) A.h.pause(); } catch (e) { } };

/* ---- picture-based quizzes for children who cannot read ---- */
var kg = function () { var p = P(); return !!p && (p.grade === 'kg' || p.grade === 'pre'); };
var picL = function (e, lb) { return '<span class="pic">' + e + '</span>' + (lb ? '<small class="lb">' + lb + '</small>' : ''); };
var DUAE = { food_before: '🍽️', food_after: '🥛😋', sleep: '😴🌙', wake: '☀️🥱', leave: '🚪🏠', sneeze: '🤧', sneeze_reply: '🤲🤧', salam: '👋🤝', h_smile: '😁', h_kind: '💬💛', h_mercy: '🐱❤️', h_love: '🤗👬' };
var EM = {
  'إلى البحر': '🏖️', 'إلى السوق': '🛒', 'إلى المدرسة': '🏫', 'الحليب': '🥛', 'العصير': '🧃', 'الماء': '💧', 'تحت السرير': '🛏️', 'في الحديقة': '🌳', 'في المطبخ': '🍳',
  'بذرة': '🌱', 'حجراً': '🪨', 'كتاباً': '📕', 'بالماء': '💧', 'بالحليب': '🥛', 'بالعصير': '🧃', 'خضراء': '🟩', 'حمراء': '🟥', 'زرقاء': '🟦',
  'جزرة كبيرة': '🥕', 'تفاحة': '🍎', 'موزة': '🍌', 'السنجاب': '🐿️', 'الفيل': '🐘', 'القط': '🐱', 'قسم الجزرة': '✂️🥕', 'هرب بالجزرة': '🏃🥕', 'رمى الجزرة': '🗑️🥕',
  'قلعة من الرمل': '🏰', 'بيتاً من الخشب': '🏠', 'جسراً': '🌉', 'عند الغروب': '🌇', 'في الصباح': '🌅', 'في منتصف الليل': '🌙',
  'قبل الجرس': '⏰', 'بعد الجرس': '🐢', 'في الإجازة': '🏝️', 'من يجتهد ينجح': '💪🏆', 'لا تتعب نفسك': '😴', 'العب فقط': '🎮',
  'من الأقوى': '💪', 'من الأجمل': '🌸', 'من الأسرع': '🏃', 'هبت بشدة': '🌬️', 'نامت': '😴', 'غنت': '🎤', 'الشمس': '☀️', 'الريح': '🌬️', 'المطر': '🌧️',
  'السماء': '🌤️', 'الكتاب': '📕', 'الشنطة': '🎒', 'الشجرة': '🌳', 'السيارة': '🚗', 'القلم': '✏️', 'الكرسي': '🪑', 'الحذاء': '👟', 'الجو': '☁️', 'البحر': '🌊', 'الأرض': '🌍',
  'حذاء': '👟', 'قبعة': '🧢', 'قميص': '👕', 'الليل': '🌙', 'الظهر': '☀️', 'الصباح': '🌅', 'الغابة': '🌲', 'البيت': '🏠', 'المدرسة': '🏫', 'السحاب': '☁️',
  'الفرشاة': '🪥', 'المقص': '✂️', 'الملعقة': '🥄', 'المطبخ': '🍳', 'الحديقة': '🌳', 'المرضى': '🤒', 'الكتب': '📚', 'السيارات': '🚗', 'اللبن': '🥛', 'الورق': '📄', 'الصوف': '🧶',
  'المسطرة': '📏', 'الخريف': '🍂', 'الصيف': '☀️', 'الربيع': '🌸', 'الزرافة': '🦒', 'الأرنب': '🐰', 'النحلة': '🐝', 'الذبابة': '🪰', 'الفراشة': '🦋'
};
function toPics(q, map, labelFn) {
  q.choices.forEach(function (c) { var e = map(c); c._v = c.v; c.l = picL(e, labelFn ? labelFn(c) : ''); c.cls = 'pic'; });
}
function kid(q) {
  if (!q || q._k) return q; q._k = 1;
  var pr = q.prompt, ch = q.choices;
  if (pr === 'اسمع واختار الدعاء أو الحديث' && ch) {
    toPics(q, function (c) { return DUAE[c.v] || '🤲'; }, function (c) { var d = D.duas.find(function (y) { return y.id === c.v; }); return d ? d.t : ''; });
    q.big = '🎧'; return q;
  }
  if (kg() && ch) {
    if (pr === 'إيه اسم الصورة؟') {
      var wm = function (w) { var x = D.words.find(function (y) { return y.w === w; }); return x ? x.e : '❓'; };
      ch.forEach(function (c) { c.v = wm(c.v); c.l = picL(c.v); c.cls = 'pic'; }); q.ans = wm(q.ans); q.prompt = 'اسمع واختار الصورة'; q.big = '🔊'; q.dir = undefined; return q;
    }
    if (pr === 'Listen and choose' || pr === 'What is this?') {
      var em = function (w) { var x = D.enw.find(function (y) { return y.w === w; }); return x ? x.e : '❓'; };
      ch.forEach(function (c) { c.v = em(c.v); c.l = picL(c.v); c.cls = 'pic'; }); q.ans = em(q.ans); q.prompt = 'Listen and choose'; q.big = '🔊'; return q;
    }
    if (pr === 'أي حركة هذه؟' && q.snd && q.snd[0]) {
      var L = String(q.snd[0]).split(':')[1];
      ch.forEach(function (c) { var k = c.v; c.l = (D.syl[k] && D.syl[k][L]) || c.l; c.cls = ''; c.snd = ['sy:' + L + ':' + k]; });
      q.prompt = 'اسمع واختار'; q.big = '🔊'; q.dir = undefined; return q;
    }
  }
  if (ch && ch.length && ch.every(function (c) { return typeof c.v === 'string' && EM[c.v]; }) && q.big !== '🎧') {
    toPics(q, function (c) { return EM[c.v]; }, function (c) { return c.v; });
  }
  return q;
}
var _runQuiz = window.runQuiz;
window.runQuiz = function (cfg) { var g = cfg.gen; cfg = Object.assign({}, cfg, { gen: function (i) { return kid(g(i)); } }); return _runQuiz(cfg); };
var _sg = window.surahGen;
window.surahGen = function (s) {
  var g = _sg(s);
  return function (i) {
    var k = kg(), q = g(k ? i - (i % 3) : i);
    if (k && q && q.choices && q.snd && q.snd[0] && q.snd[0].u) q.choices.forEach(function (c) { c.l = '<span class="hr" data-u="' + ayUrl(s.n, c.v + 1) + '">🔊</span>' + c.l; });
    return q;
  };
};
var _nq = window.nextQ;
window.nextQ = function () {
  _nq();
  try { $$('.hr').forEach(function (sp) { sp.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); say([{ u: sp.dataset.u }]); }); }); } catch (e) { }
};
var st = document.createElement('style');
st.textContent = '.ch.pic{font-size:20px;min-height:116px;padding:10px 6px;position:relative}.ch .pic{display:block;font-size:62px;line-height:1.15}.ch .lb{display:block;font-size:13px;color:#667;font-weight:600;margin-top:3px;font-family:Cairo,sans-serif}.ch .hr{display:inline-block;font-size:22px;background:#eef;border-radius:999px;padding:4px 12px;margin-bottom:6px}';
document.head.appendChild(st);
})();

/* ---- fix v4: one voice at a time, no repeated quiz questions, praise by name + gender ---- */
(function () {
  /* 1. one audio at a time: stopping speech also stops recitation / any other playing element */
  var _stop2 = window.stopAll;
  window.stopAll = function () {
    _stop2();
    try { if (typeof stopQ === 'function') stopQ(); } catch (e) { }
    try { if (typeof QA !== 'undefined' && QA) QA.pause(); } catch (e) { }
  };

  /* 2. quiz: never ask the same question twice in one round */
  var sigOf = function (q) { try { return JSON.stringify([q.type || '', q.prompt, q.big, q.snd, q.ans, q.word, q.pairs]); } catch (e) { return String(Math.random()); } };
  var _rq = window.runQuiz;
  window.runQuiz = function (cfg) {
    var g = cfg.gen, seen = {};
    cfg = Object.assign({}, cfg, { gen: function (i) {
      if (i === 0) seen = {};
      var q, sig, t = 0;
      /* try the same slot first, then neighbouring question types, until a question that was not asked yet comes up */
      var first = null;
      do { q = g(i + (t >> 3)); t++; if (!q) { q = null; continue; } sig = sigOf(q); if (!first) first = q; } while ((!q || seen[sig]) && t < 48);
      if (!q) q = first || g(i);
      seen[sigOf(q)] = 1; return q;
    } });
    return _rq(cfg);
  };

  /* 3. quiz: wait for the praise to finish before the next question (no cutting, no overlap) */
  window.qDone = function (el, ok) {
    var r = RUN; if (!ok) return;
    if (r.first) { r.ok++; addStars(1, r.subject, el); }
    SFX.ok(); confetti(el ? el.getBoundingClientRect().x + 30 : undefined, el ? el.getBoundingClientRect().y : undefined, 28);
    var seq = praiseSeq('ok'), pre = (r.q.after || []).slice();
    if (pre.length) pre.push(200);
    var full = [450].concat(pre, seq), idx = ++r.i, hash = location.hash, t0 = Date.now(), moved = false;
    var go = function () { if (moved) return; moved = true; if (RUN !== r || r.i !== idx || location.hash !== hash) return; nextQ(); };
    var p = say(full);
    Promise.race([Promise.resolve(p), sleep(9000)]).then(function () { setTimeout(go, Math.max(300, 1500 - (Date.now() - t0))); });
  };

  /* 4. praise by name and gender */
  var LAT = { amna: 'آمنة', amina: 'آمنة', aminah: 'آمنة', abdullah: 'عبد الله', abdallah: 'عبد الله', abdulla: 'عبد الله', 'abd allah': 'عبد الله', ahmed: 'أحمد', ahmad: 'أحمد', mohamed: 'محمد', mohammed: 'محمد', muhammad: 'محمد', omar: 'عمر', ali: 'علي', yousef: 'يوسف', youssef: 'يوسف', yusuf: 'يوسف', mariam: 'مريم', maryam: 'مريم', fatima: 'فاطمة', layla: 'ليلى', laila: 'ليلى', sara: 'سارة', sarah: 'سارة', noor: 'نور', nour: 'نور' };
  function who() {
    var p = P(); if (!p || !p.name || !D.nmap) return null;
    var raw = String(p.name).trim(), tries = [raw, raw.split(/\s+/)[0], raw.split(/\s+/).slice(0, 2).join(' ')];
    for (var i = 0; i < tries.length; i++) {
      var t = tries[i], key = D.nmap[norm(t)] || (LAT[t.toLowerCase()] && D.nmap[norm(LAT[t.toLowerCase()])]);
      if (!key && t.indexOf('ال') === 0) key = D.nmap[norm(t.slice(2))];
      if (key) { var g = D.girls.indexOf(key) >= 0 ? 'f' : D.boys.indexOf(key) >= 0 ? 'm' : (p.g === 'f' ? 'f' : 'm'); return { nm: key, g: g }; }
    }
    return null;
  }
  window.nameClip = function (name) {
    var k = norm(name), key = D.nmap && (D.nmap[k] || (LAT[String(name).trim().toLowerCase()] && D.nmap[norm(LAT[String(name).trim().toLowerCase()])]));
    return key ? 'n:' + key : null;
  };
  window.sline = function (kind) {
    var w = who(); if (!w) return null;
    var id = 's' + (w.g === 'f' ? 'g' : 'b') + ':' + w.nm + ':' + kind; return hasClip(id) ? id : null;
  };
  window.praiseSeq = function (kind) {
    var p = P(); if (!p) return [];
    var sl = kind === 'ok' ? sline(['ok0', 'ok1'][rnd(2)]) : kind === 'retry' ? sline('rt') : null; if (sl) return [sl];
    var w = who(), g = w ? w.g : (p.g === 'f' ? 'f' : 'm');
    var base = kind === 'ok' ? 'p' + g + rnd(6) : kind === 'retry' ? 'r' + g + rnd(2) : null; if (!base) return [];
    return w ? [base, 'n:' + w.nm] : [base, 'ph:g_' + g];
  };
  window.hi = function (p) { var w = who(); var s = sline('wel'); return s ? [s] : w ? ['ph:welcome', 'n:' + w.nm] : ['ph:welcome', 'ph:g_' + (p.g === 'f' ? 'f' : 'm')]; };
})();
