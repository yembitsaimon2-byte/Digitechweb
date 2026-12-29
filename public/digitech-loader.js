/*! Digitech Web – écran de chargement 3D (WebGL2). Sans dépendance. */
(function () {
  'use strict';
  var OPT = {
    fond: '#0A0A0A',        // couleur de l'écran (--color-black)
    logo: '#F5F0EB',        // couleur du logo (--color-cream)
    lumiere: '#C8F04A',     // lumière d'ambiance pendant le mouvement (--color-accent)
    minimum: 2500,          // ms : le temps que le logo se forme
    maximum: 5000,          // ms : on ouvre la page quoi qu'il arrive
    uneFoisParVisite: true  // false = à chaque chargement de page
  };
  var o = window.DW_LOADER || {}, k;
  for (k in o) OPT[k] = o[k];
  var CLE = 'dw-loader-vu';
  try {
    if (OPT.uneFoisParVisite && sessionStorage.getItem(CLE)) return;
    sessionStorage.setItem(CLE, '1');
  } catch (e) {}

  // Points du globe : x, y, puis la forme de l'ellipse (xx, xy, yy), en dixièmes
  var D = [3751,1262,66,-29,25,3786,1303,86,-42,36,3868,1329,94,-50,49,3995,1343,77,-45,51,4336,1320,35,-21,46,4154,1338,56,-35,50,3426,1361,21,-7,11,3343,1411,31,-14,16,3334,1468,80,-43,39,3352,1534,104,-59,58,4601,1517,26,-4,40,3436,1585,107,-65,69,4308,1571,44,-20,68,3584,1614,99,-62,81,3789,1620,83,-53,86,4034,1606,62,-37,80,2963,1691,72,-47,50,2948,1786,105,-70,76,4774,1760,36,0,50,3011,1863,115,-77,96,4387,1839,54,-12,82,3164,1912,112,-74,106,4020,1900,69,-30,104,3394,1936,101,-64,116,3685,1930,85,-48,113,2655,1929,52,-41,47,2589,2052,93,-73,90,5042,2015,44,2,55,2618,2156,109,-83,112,4569,2123,68,-6,97,2751,2230,116,-82,134,4111,2207,82,-21,123,2985,2275,115,-71,143,3684,2262,95,-39,139,3304,2285,106,-57,144,2351,2257,38,-31,46,2246,2380,36,-30,47,5400,2276,50,5,57,2278,2453,98,-88,135,4847,2416,82,0,103,2370,2557,111,-87,156,4304,2528,97,-13,135,2582,2628,119,-76,170,3787,2608,108,-28,158,2908,2663,121,-62,175,3316,2654,116,-45,172,5835,2542,50,5,53,1994,2757,74,-82,141,5213,2712,91,3,106,2031,2899,97,-87,175,4591,2854,112,-5,143,6333,2808,38,3,39,2207,2991,112,-78,195,3990,2963,125,-18,171,2513,3052,128,-65,204,3429,3036,132,-34,192,2931,3066,133,-50,202,5654,3011,95,7,103,1758,3231,75,-84,193,1552,3574,43,-67,179,4963,3186,125,0,147,1874,3360,100,-77,220,4285,3325,142,-9,181,2140,3448,124,-63,232,3642,3423,151,-22,206,6156,3309,90,7,95,2545,3491,144,-49,232,3053,3481,150,-35,222,5409,3516,133,3,147,1604,3730,76,-71,237,1406,4093,47,-60,246,4664,3684,156,-3,184,6704,3606,78,5,80,1806,3856,116,-62,265,3945,3814,170,-12,215,2179,3919,151,-47,273,3274,3899,172,-23,237,2677,3936,162,-34,253,5916,3841,131,5,139,7281,3900,53,2,53,5116,4042,165,0,183,1539,4251,90,-49,277,4331,4204,184,-4,218,6466,4166,124,5,129,1849,4346,133,-37,282,3587,4318,192,-11,247,2320,4394,168,-28,284,2908,4385,185,-19,267,5627,4395,166,3,178,1346,4643,58,-35,284,1580,4768,108,-24,288,1237,5023,27,-18,279,1420,6152,79,42,295,1415,6554,54,67,282,4789,4585,193,-1,216,7044,4483,104,3,107,3981,4731,206,-4,247,3226,4827,208,-7,274,1982,4865,155,-15,292,2555,4869,191,-12,290,6182,4743,159,4,168,7631,4800,72,2,76,5304,4962,197,2,209,4443,5135,218,1,244,6758,5083,143,1,150,3627,5262,225,1,274,1719,5302,133,-1,296,2882,5333,216,2,296,2226,5362,180,2,294,5859,5329,190,2,199,7342,5418,117,0,126,4962,5533,221,4,236,4096,5688,237,6,269,1524,5735,107,18,297,3290,5789,238,10,296,6437,5687,173,1,180,1964,5820,165,18,296,2560,5851,205,15,295,7911,5749,74,-1,82,5520,5918,214,4,224,4621,6100,238,8,256,7019,6038,149,-2,158,3767,6229,257,16,297,1771,6272,141,38,296,2977,6324,229,24,297,2307,6327,193,32,295,6099,6289,197,2,204,7582,6371,115,-5,122,5182,6497,231,8,242,4296,6653,249,18,270,1666,6701,117,63,288,1661,7102,93,87,266,1752,7466,77,106,225,3471,6758,250,30,293,6677,6640,172,-2,173,2118,6790,175,53,288,2732,6811,217,41,291,8103,6677,67,-5,75,5760,6869,214,3,213,4858,7051,241,14,242,7231,6961,139,-7,140,3999,7189,264,29,276,2010,7221,155,74,268,3225,7255,239,43,274,2548,7276,202,59,271,6329,7205,189,-2,182,7739,7253,97,-9,100,5433,7407,225,9,214,4565,7562,246,22,235,1997,7607,134,96,242,2083,7952,121,118,210,6875,7510,156,-7,149,3756,7671,253,42,256,3042,7706,244,64,272,2438,7693,187,77,246,8190,7521,46,-6,51,5997,7727,199,1,180,7374,7784,117,-10,112,5136,7903,226,15,203,4319,8026,242,33,220,2415,8063,171,96,218,2487,8386,160,116,187,2651,8663,150,124,144,2929,8108,231,81,243,6534,8012,166,-5,149,3572,8103,240,56,230,7815,8034,70,-9,69,5696,8201,199,8,171,7025,8266,127,-9,114,4886,8345,223,24,189,4133,8439,235,46,201,2898,8461,201,92,195,2956,8765,191,108,164,3106,9019,187,117,126,3459,8487,229,70,202,6226,8465,168,1,143,7456,8489,85,-10,77,5440,8622,196,15,159,4694,8737,217,35,168,6709,8694,131,-5,109,4013,8801,224,57,173,3425,8816,219,84,173,7811,8691,37,-6,34,5963,8863,164,7,126,7130,8893,90,-9,78,5243,8990,190,24,139,3477,9096,214,97,138,3656,9360,220,122,124,4571,9074,206,44,143,3974,9110,211,67,140,6438,9064,128,0,98,7472,9064,43,-7,38,5759,9201,157,14,109,6848,9234,88,-5,68,5113,9299,180,32,114,4016,9364,202,73,109,4143,9564,190,72,72,4350,9713,170,57,38,4526,9356,195,51,112,6225,9373,121,5,82,7181,9373,45,-5,35,5623,9480,148,21,88,5062,9550,170,36,88,6626,9509,84,0,57,4562,9579,184,55,81,6082,9620,112,9,63,6949,9613,42,-3,30,5565,9697,138,24,64,5092,9743,162,37,59,4684,9751,177,51,50,4883,9867,151,35,25,6474,9721,75,4,42,6014,9802,103,12,42,6786,9786,35,-1,22,5588,9854,130,22,39,5205,9876,150,32,34,5396,9956,105,14,14,6399,9863,63,5,24,6702,9888,20,0,13,6028,9918,91,10,23,5689,9950,111,12,20,6404,9941,41,1,12,6122,9974,65,0,9,1395,5190,82,-22,320,1290,5600,56,16,318];
  // Points qui complètent le tour du globe pendant qu'il tourne : x, y, z en millièmes
  var E = [30,977,213,-267,-953,147,-54,-930,365,-432,-901,-48,-110,985,132,340,933,115,-912,-391,-119,-970,-228,-86,-993,-29,-118,-986,134,-95,-956,290,-50,-896,444,11,-899,413,-148,-825,561,-65,-738,655,-164,-632,766,-116,-507,858,-86,-376,926,-37,-354,908,-222,-240,964,-110,-48,980,-195,92,989,-119,384,923,-33,498,865,67,625,781,-4,-834,-542,-101,721,687,85,825,565,-14,889,453,73,939,317,131,977,210,22,996,47,78,996,-80,-32,-287,-958,-15,971,-237,20,929,-360,-86,863,-505,-29,778,-617,-113,677,-734,-51,669,-736,105,558,-829,32,432,-901,-44,292,-949,-117,158,-987,-22,9,-996,-87,-136,-990,34,35,-970,239,-574,793,204,-999,22,41,-983,171,74,-940,323,109,-876,452,170,-806,582,106,-699,695,166,-728,685,1,-609,792,44,-474,876,90,-246,968,53,-100,994,-42,30,999,46,-377,-870,317,-716,-691,-102,688,449,570,728,522,444,680,305,667,780,338,527,675,151,722,766,39,642,780,194,595,650,3,760,725,-116,679,832,-73,549,782,-230,579,860,84,503,929,125,348,970,8,242,526,-312,791,875,-187,446,915,-31,402,945,-147,292,777,552,303,807,572,151,549,768,329,600,783,166,604,583,543,467,-477,745,423,-610,670,420,-713,562,560,-664,495,681,-619,392,561,-748,355,673,-695,252,560,-556,614,682,-518,516,785,-483,388,776,-578,253,601,-416,682,718,-379,584,815,-347,463,276,-701,657,284,-800,528,130,-786,604,155,-873,463,869,-426,252,919,-385,78,663,-266,700,594,-143,792,830,402,387,870,434,233,429,-793,432,434,-855,285,299,-876,379,301,-928,221,865,237,443,913,285,293,7,-865,501,313,-562,766,460,859,226,-574,-808,-132,-429,-881,-201,-342,924,170,-112,-974,195,19,-997,77,167,-975,145,-144,-981,-126,-290,-941,-176,-764,-599,-238,-646,-721,-252,-683,-625,-379,-594,-620,-513,-548,-543,-637,-408,-585,-701,-492,-444,-749,-581,-305,-755,-641,-410,-649,-687,-503,-524,-855,-347,-384,-322,-704,-633,-165,-734,-658,-460,-686,-564,-249,-614,-749,-87,-633,-769,-2,-749,-662,-87,-833,-547,-189,-885,-425,-262,-805,-532,-403,-797,-450,-329,-883,-336,-167,-944,-284,-853,-457,-252,78,-849,-523,-30,-913,-408,222,-796,-563,151,-721,-676,72,-625,-778,-9,-506,-863,320,-693,-646,249,-868,-429,-89,-371,-924,-172,-504,-847,-252,-366,-896,374,-774,-511,471,-657,-589,515,-735,-441,554,-519,-651,693,-344,-634,489,-426,-761,604,-613,-509,591,-304,-747,703,-187,-686,798,-236,-554,781,-387,-490,674,-480,-562,832,-437,-341,859,-477,-186,543,-788,-289,558,-820,-131,794,-76,-603,878,-125,-461,768,93,-633,690,-22,-723,592,-134,-795,718,256,-648,861,37,-507,824,209,-527,937,-168,-305,968,-206,-143,651,140,-746,590,302,-749,765,367,-529,854,327,-405,648,411,-641,563,555,-612,693,506,-513,511,453,-731,418,590,-691,458,687,-564,309,712,-631,593,646,-481,343,798,-496,488,765,-421,509,819,-266,924,253,-285,961,243,-132,264,608,-749,152,718,-679,188,812,-552,217,886,-410,29,801,-597,-128,760,-637,62,888,-456,-7,693,-721,-146,631,-762,-277,704,-654,-249,810,-530,-230,890,-395,-96,859,-502,-65,932,-358,369,862,-349,239,936,-260,-194,947,-256,-395,754,-525,-383,842,-381,-526,668,-526,-571,545,-613,-423,634,-647,-302,580,-756,-333,445,-831,-525,753,-396,-214,351,-912,-170,497,-851,-6,517,-856,103,606,-789,-652,602,-461,-700,462,-544,-774,493,-397,-726,313,-612,-728,158,-668,-811,351,-468,-618,259,-742,-706,-4,-709,-779,-115,-616,-813,45,-581,-898,87,-432,-824,202,-529,-961,105,-257,-819,525,-233,-831,-227,-508,-874,-70,-481,-769,-374,-519,-723,-271,-636,-660,-164,-734,-576,-60,-815,-483,52,-874,-411,-87,-908,-612,103,-784,-489,203,-849,-500,-201,-842,647,-671,-361,671,-712,-208,407,-569,-715,-870,384,-311,-943,-32,-331,-965,-143,-221,-11,-968,-250,142,-971,-190,934,-10,-357,980,-49,-195,-607,408,-682,-494,833,-247,121,-927,-354,275,-920,-278,-621,734,-273,193,492,-849,109,378,-919,283,362,-888,358,481,-800,366,220,-904,445,340,-829,517,186,-836,428,66,-901,433,-89,-897,563,21,-826,326,-214,-921,386,-351,-853,233,-358,-904,164,-217,-962,154,-497,-854,316,-483,-816,74,-367,-927,-1,-225,-974,-84,-81,-993,-251,-85,-964,86,-74,-994,-167,-229,-959,-330,-224,-917,-181,62,-981,-24,75,-997,133,83,-988,204,234,-951,284,85,-955,259,-71,-963,43,232,-972,-54,374,-926,-116,220,-969,-273,196,-942,-370,299,-880,-459,502,-733,730,-538,-422,765,-585,-272,-416,-340,-843,-898,234,-372,-942,262,-212,809,473,-348,891,392,-228,904,149,-400,964,106,-242,402,-841,-364,423,-882,-207,-716,621,-320,-493,359,-793,-335,-482,-809,-341,58,-938,711,590,-383,618,713,-330,739,632,-235,557,-806,198,434,-892,124,302,-952,51,252,962,-107,920,386,-65,835,524,-167,734,674,-79,632,755,-173,516,851,-102,386,902,-193,159,-935,318,846,-517,128,773,-633,55,993,81,-83,945,-270,183,482,-233,-844,86,952,-295,985,-114,131,968,166,189,-909,-190,-371,-923,-297,-245,-777,-495,-389,237,-608,-757,871,-282,-403,913,-326,-247,894,-298,334,641,655,400,691,678,248,-549,-725,-416,-510,-806,-299];
  // Points du bord, trop serrés vus de côté : ils s'effacent pendant la rotation
  var X = [0,1,2,3,4,5,6,7,8,9,11,12,13,15,16,17,19,22,24,25,26,28,35,36,38,40,49,58,69,132,162,173,196,197,210,212,213,214,215,216,218,219,220,222];
  // Lettres DIGITECH puis WEB : cadre (x, y, largeur, hauteur) et tracé
  var L = [[207.0,1031.5,95.0,96.7,"M207 1128.2V1031.5H249.3Q265 1031.5 276.9 1037.6Q288.7 1043.7 295.4 1054.4Q302 1065.2 302 1079.9Q302 1094.4 295.4 1105.2Q288.7 1116.1 276.9 1122.2Q265 1128.2 249.3 1128.2ZM225 1113H248.4Q259.2 1113 267.2 1108.9Q275.2 1104.8 279.6 1097.3Q283.9 1089.8 283.9 1079.9Q283.9 1069.8 279.6 1062.4Q275.2 1055 267.2 1050.8Q259.2 1046.7 248.4 1046.7H225Z"],[320.5,1031.5,18.3,96.7,"M320.5 1128.2V1031.5H338.8V1128.2Z"],[357.8,1030.2,90.7,99.6,"M409.6 1129.8Q398.3 1129.8 388.9 1126.1Q379.5 1122.4 372.5 1115.7Q365.4 1109 361.6 1099.9Q357.8 1090.8 357.8 1080Q357.8 1069.2 361.6 1060.1Q365.4 1051 372.5 1044.3Q379.6 1037.6 389.1 1033.9Q398.6 1030.2 409.9 1030.2Q422.1 1030.2 431.9 1034.3Q441.8 1038.3 448.5 1046L437.2 1057.1Q431.6 1051.4 425.1 1048.7Q418.5 1046 410.7 1046Q403.1 1046 396.7 1048.5Q390.2 1051 385.5 1055.5Q380.8 1060.1 378.3 1066.3Q375.8 1072.5 375.8 1080Q375.8 1087.3 378.3 1093.5Q380.8 1099.8 385.5 1104.4Q390.2 1109 396.5 1111.5Q402.9 1114 410.6 1114Q417.7 1114 424.4 1111.7Q431 1109.4 437.1 1104L447.3 1117.5Q439.7 1123.5 429.7 1126.6Q419.8 1129.8 409.6 1129.8ZM447.3 1117.5 430.4 1115.1V1078.9H447.3Z"],[470.5,1031.5,18.5,96.7,"M470.5 1128.2V1031.5H489V1128.2Z"],[502.5,1031.5,82.0,96.7,"M534.5 1128.2V1046.7H502.5V1031.5H584.5V1046.7H552.5V1128.2Z"],[597.5,1031.5,72.7,96.7,"M597.5 1128.2V1031.5H668.3V1046.6H615.5V1113.2H670.2V1128.2ZM614.1 1086.5V1071.7H662.4V1086.5Z"],[682.5,1030.2,89.7,99.6,"M734 1129.8Q723 1129.8 713.5 1126.1Q704.1 1122.4 697.2 1115.7Q690.2 1109 686.4 1099.9Q682.5 1090.8 682.5 1080Q682.5 1069.2 686.4 1060.1Q690.2 1051 697.2 1044.3Q704.2 1037.6 713.6 1033.9Q723 1030.2 734.1 1030.2Q746 1030.2 755.7 1034.3Q765.5 1038.4 772.2 1046.4L760.7 1057.3Q755.5 1051.7 749 1048.8Q742.5 1046 734.9 1046Q727.4 1046 721.1 1048.5Q714.8 1051 710.2 1055.5Q705.6 1060.1 703.1 1066.3Q700.5 1072.5 700.5 1080Q700.5 1087.5 703.1 1093.7Q705.6 1099.9 710.2 1104.5Q714.8 1109 721.1 1111.5Q727.4 1114 734.9 1114Q742.5 1114 749 1111.2Q755.5 1108.3 760.7 1102.5L772.2 1113.6Q765.5 1121.5 755.7 1125.6Q746 1129.8 734 1129.8Z"],[789.2,1031.5,86.0,96.7,"M857.3 1128.2V1031.5H875.2V1128.2ZM789.2 1128.2V1031.5H807.2V1128.2ZM805.7 1086.8V1071.4H858.7V1086.8Z"],[428.8,1188.5,70.4,46.0,"M443.8 1234.5 428.8 1188.5H437.5L450.9 1230.1H446.5L460.4 1188.5H468.2L481.7 1230.1H477.5L491.2 1188.5H499.2L484.2 1234.5H475.3L463 1197H465.3L452.7 1234.5Z"],[537.8,1188.5,34.7,46.0,"M537.8 1234.5V1188.5H571.6V1195.7H546.4V1227.3H572.5V1234.5ZM545.7 1214.7V1207.6H568.7V1214.7Z"],[612.2,1188.5,40.8,46.0,"M612.2 1234.5V1188.5H633.7Q642 1188.5 646.3 1191.8Q650.6 1195 650.6 1200.5Q650.6 1204.1 648.9 1206.7Q647.2 1209.3 644.4 1210.7Q641.5 1212.2 638.2 1212.2L639.4 1209.8Q643.2 1209.8 646.3 1211.2Q649.4 1212.6 651.2 1215.3Q653 1218 653 1222Q653 1227.9 648.5 1231.2Q644 1234.5 635 1234.5ZM620.8 1227.8H634.5Q639.3 1227.8 641.9 1226.2Q644.4 1224.6 644.4 1221.2Q644.4 1217.7 641.9 1216.1Q639.3 1214.5 634.5 1214.5H620.1V1207.9H632.8Q637.3 1207.9 639.7 1206.3Q642.1 1204.7 642.1 1201.6Q642.1 1198.4 639.7 1196.8Q637.3 1195.2 632.8 1195.2H620.8Z"]];
  var CX = 559.5, CY = 560, R = 440, MX = 498.5, MY = 678, NB = D.length / 5, NT = NB + E.length / 3;

  // ---------- écran ----------
  var html = document.documentElement;
  var doux = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function bloc(css, parent, type) { var e = document.createElement(type || 'div'); e.style.cssText = css; if (parent) parent.appendChild(e); return e; }
  var el = document.getElementById('dw-loader') || document.createElement('div');
  el.id = 'dw-loader'; el.textContent = '';
  el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Chargement');
  el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;contain:strict';
  var fond = bloc('position:absolute;inset:0;background:' + OPT.fond, el);
  var cv = bloc('position:absolute;inset:0;width:100%;height:100%;display:block', el, 'canvas');
  var boite = bloc('position:absolute;left:50%;top:50%;width:0;height:0', el);
  if (!el.parentNode) (document.body || html).appendChild(el);
  var defil = html.style.overflow;
  html.style.overflow = 'hidden';
  var lettres = L.map(function (l) {
    var e = bloc('position:absolute;transform-origin:50% 100%;opacity:0;will-change:transform,opacity', boite);
    e.innerHTML = '<svg aria-hidden="true" style="display:block;width:100%;height:100%;overflow:visible" viewBox="' + l.slice(0, 4).join(' ') + '"><path fill="' + OPT.logo + '" d="' + l[4] + '"/></svg>';
    return e;
  });

  function borne(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sortie(v, p) { return 1 - Math.pow(1 - borne(v), p); }
  function lisse(v) { v = borne(v); return v * v * v * (v * (v * 6 - 15) + 10); }
  function rvb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }

  var gl = doux ? null : cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  var LW = 0, LH = 0, dpr = 1, net = 2, nb = 0, S = 1, U = {}, G = {}, idx = 0;

  // ---------- 3D ----------
  function prog(vs, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
      var h = gl.createShader(s[0]); gl.shaderSource(h, '#version 300 es\nprecision highp float;\n' + s[1]); gl.compileShader(h); gl.attachShader(p, h);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i, a;
    for (i = 0; i < n; i++) { a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  var VS = [
    'layout(location=0) in vec4 aM;',   // pastille : u, v, hauteur, bord
    'layout(location=1) in vec3 aN;',
    'layout(location=2) in vec4 aP;',   // centre sur la sphère + rayon
    'layout(location=3) in vec4 aE;',   // forme exacte dans le logo + arrière
    'layout(location=4) in vec4 aC;',   // centre exact (écart), longitude, latitude
    'uniform vec2 uEcran; uniform float uS,uT,uAngle,uK,uC,uPlat,uVol,uCote,uTilt;',
    'out vec3 vN; out vec3 vP; out float vA; out float vL;',
    'const vec3 AX=vec3(-0.27,-0.9629,0.);',
    'vec3 tourne(vec3 v,float a){float c=cos(a),s=sin(a);return v*c+cross(AX,v)*s+AX*dot(AX,v)*(1.-c);}',
    'vec3 bascule(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);}',
    'float dq(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}',
    'void main(){',
    '  vec3 n0=aP.xyz; float arr=aE.w;',
    '  vec2 r=length(n0.xy)>1e-4?normalize(n0.xy):vec2(1.,0.);',
    '  vec3 F=vec3(-r.y,r.x,0.), T=cross(F,n0);',
    '  T*=sign(dot(T.xy,r)+1e-6)*1.;',
    // sur le globe
    '  vec3 n=bascule(tourne(n0,uAngle),uTilt), t=bascule(tourne(T,uAngle),uTilt), f=bascule(tourne(F,uAngle),uTilt);',
    // sur le réseau au sol
    '  float ond=sin(aC.z*2.2+uT*4.2)*.10+sin(aC.w*4.-uT*5.4)*.08;',
    '  vec3 sol=vec3(aC.z*1.25,.78+ond,-aC.w*2.1-.9+uT*.55);',
    '  float q=dq((uT-.32-(.5-.5*aC.w/1.4)*.34-abs(aC.z)*.05)/.95);',
    '  vec3 c=mix(sol,n,q); float bo=sin(q*3.14159);',
    '  c+=n*bo*.42; c.y-=bo*.12;',
    '  vec3 N=normalize(mix(vec3(0.,-1.,0.),n,q)+vec3(1e-4));',
    '  vec3 TT=mix(vec3(1.,0.,0.),t,q); TT=normalize(TT-N*dot(TT,N)+vec3(1e-5)); vec3 FF=cross(N,TT); if(dot(FF,f)<0.&&q>.5)FF=-FF;',
    '  float ne=dq((uT-.02-length(sol.xz-vec2(0.,-.6))*.055)/.45);',
    '  float m=mix(aP.w,.0568*step(arr,.75),uVol*.85*(1.-step(.75,arr)))*ne*mix(1.,uVol,step(.75,arr)); if(arr>.25&&arr<.75) m*=1.-uVol; arr=step(.75,arr);',
    '  float pro=1.-uK*c.z-uC;',
    '  vec3 loc=(TT*aM.x+FF*aM.y)*m+N*aM.z*m*(1.-uPlat);',
    '  vec3 P=c+loc; float d=max(1.-uK*P.z-uC,.05);',
    '  vec2 e=P.xy/d;',
    // atterrissage au pixel sur le logo
    '  vec2 w=r*aM.x+F.xy*aM.y;',
    '  vec2 ex=n0.xy+aC.xy+vec2(aE.x*w.x+aE.y*w.y,aE.y*w.x+aE.z*w.y);',
    '  e=mix(e,ex,uPlat*(1.-arr));',
    '  vN=normalize(TT*aN.x+FF*aN.y+N*aN.z); vP=P;',
    '  float loin=1.-smoothstep(1.5,3.6,-c.z);',
    '  vA=ne*mix(loin,1.,q)*smoothstep(.09,.2,pro);',
    '  vL=q;',
    '  vec2 px=(e*440.+vec2(61.,-118.))*uS;',
    '  gl_Position=vec4(px/uEcran*vec2(2.,-2.),clamp(-P.z*.22,-.98,.98),1.);',
    '  bool der=c.z<0.&&q>.6;',
    '  if(pro<.1||m<1e-4||(uCote<.5)!=der) gl_Position=vec4(3.,3.,3.,1.);',
    '}'].join('\n');
  var FS = [
    'in vec3 vN; in vec3 vP; in float vA; in float vL; out vec4 o;',
    'uniform vec3 uLogo,uFond,uLum; uniform float uPlat,uBal,uCote,uSort;',
    'void main(){',
    '  vec3 n=normalize(vN);',
    '  vec3 l=normalize(vec3(-.55,-.7,.62)), v=vec3(0.,0.,1.), h=normalize(l+v);',
    '  float di=max(dot(n,l),0.), sp=pow(max(dot(n,h),0.),48.), fr=pow(1.-max(n.z,0.),2.5);',
    '  float b=max(dot(n,normalize(vec3(.85,.35,.25))),0.);',
    '  float pr=smoothstep(-1.15,.9,vP.z);',
    '  float ec=(.14+.86*di)*mix(.45,1.,pr);',
    '  ec=max(ec,.2); vec3 c=mix(uFond,uLogo,ec); c+=uLum*(b*.75+fr*.45)*mix(.6,1.,pr); c+=vec3(sp*.55);',
    // reflet qui balaie le globe
    '  float ba=dot(vP.xy,vec2(.62,.78))-uBal; c+=mix(uLum,vec3(1.),.55)*exp(-ba*ba*26.)*.7;',
    '  if(uCote<.5) c=mix(uFond,c,.42);',
    '  c=mix(min(c,1.),uLogo,uPlat);',
    '  float a=vA*(1.-smoothstep(.62,.95,uSort))*(uCote<.5?1.-smoothstep(.12,.34,uSort):1.); o=vec4(c*a,a);',
    '}'].join('\n');
  // verre du globe et halo
  var VQ = 'uniform vec2 uEcran; uniform float uS,uE; out vec2 q; void main(){ vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; q=a*2.6; vec2 px=(q*440.*uE+vec2(61.,-118.))*uS; gl_Position=vec4(px/uEcran*vec2(2.,-2.),0.,1.); }';
  var FQ = [
    'in vec2 q; out vec4 o; uniform vec3 uLum,uFond; uniform float uA,uMode;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'void main(){ float r=length(q), br=(h(gl_FragCoord.xy)-.5)/255.;',
    '  if(uMode<.5){ float g=exp(-r*r*1.15)*.36*smoothstep(2.6,1.2,r); vec2 d=q-vec2(.55,.45); g*=.55+.45*exp(-dot(d,d)*.6); o=vec4(uLum*g*uA+br*uA,0.); }',
    '  else { if(r>1.) discard; float z=sqrt(1.-r*r); vec3 n=vec3(q,z); float f=pow(1.-z,3.);',
    '    float cl=max(dot(n,normalize(vec3(.8,.4,.15))),0.); float s=pow(max(dot(n,normalize(vec3(-.36,-.46,.82))),0.),70.);',
    '    float a=.50*uA*smoothstep(1.,.985,r); vec3 c=uFond*a+(uLum*(f*.55*cl+f*.12)+vec3(s*.10))*uA*smoothstep(1.,.985,r); o=vec4(c+br*uA*.5,a); }',
    '}'].join('\n');

  function monte() {
    U.p = prog(VS, FS); U.q = prog(VQ, FQ);
    // pastille bombée à bord arrondi
    var prof = [[0, .30, 0], [.45, .27, .15], [.72, .20, .38], [.90, .08, .75], [1, -.06, 1.3], [.97, -.2, 1.9], [0, -.2, 3.14]], NS = 24, v = [], ix = [], i, j;
    prof.forEach(function (p) { for (i = 0; i <= NS; i++) { var a = i / NS * Math.PI * 2, s = Math.sin(p[2]); v.push(Math.cos(a) * p[0], Math.sin(a) * p[0], p[1], p[2], Math.cos(a) * s, Math.sin(a) * s, Math.cos(p[2])); } });
    for (j = 0; j < prof.length - 1; j++) for (i = 0; i < NS; i++) { var a = j * (NS + 1) + i, b = a + NS + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    idx = ix.length;
    var MR = 25 / R, it = [], ax = -0.27, ay = -0.9629;
    for (i = 0; i < NT; i++) {
      j = (i % NB) * 5;
      var arr = i >= NB ? 1 : 0, x = (D[j] / 10 - CX) / R, y = (D[j + 1] / 10 - CY) / R, r = Math.hypot(x, y), kx = x, ky = y;
      if (r > .9995) { x *= .9995 / r; y *= .9995 / r; r = .9995; }
      var z = Math.sqrt(1 - r * r), A = D[j + 2] / 10, B = D[j + 3] / 10, C = D[j + 4] / 10;
      var m = Math.min((A + C) / 2 + Math.sqrt((A - C) * (A - C) / 4 + B * B), 31) / R, d;
      if (arr) { j = (i - NB) * 3; x = E[j] / 1000; y = E[j + 1] / 1000; z = E[j + 2] / 1000; m = MR; }
      d = ax * x + ay * y;
      var px = x - d * ax, py = y - d * ay, lon = Math.atan2(px * -ay + py * ax, z), lat = Math.asin(borne((d + 1) / 2) * 2 - 1);
      it.push(x, y, z, m, A / R, B / R, C / R, arr || (X.indexOf(i) < 0 ? 0 : .5), arr ? 0 : kx - x, arr ? 0 : ky - y, lon, lat);
    }
    G.v = gl.createVertexArray(); gl.bindVertexArray(G.v);
    function tampon(cible, d) { gl.bindBuffer(cible, gl.createBuffer()); gl.bufferData(cible, d, gl.STATIC_DRAW); }
    tampon(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix));
    tampon(gl.ARRAY_BUFFER, new Float32Array(v));
    [[0, 4, 0], [1, 3, 16]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 28, a[2]); });
    tampon(gl.ARRAY_BUFFER, new Float32Array(it));
    [2, 3, 4].forEach(function (a, i) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(a, 1); });
    G.q = gl.createVertexArray();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  if (gl) { try { monte(); } catch (e) { if (window.console) console.warn('dw-loader', e); gl = null; cv.replaceWith(cv = cv.cloneNode()); } }

  function taille() {
    LW = el.clientWidth || innerWidth; LH = el.clientHeight || innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, net);
    S = Math.min(LW * .64, LH * .42, 380) / 800;
    cv.width = Math.round(LW * dpr); cv.height = Math.round(LH * dpr);
    L.forEach(function (l, i) {
      var s = lettres[i].style;
      s.left = (l[0] - MX) * S + 'px'; s.top = (l[1] - MY) * S + 'px'; s.width = l[2] * S + 'px'; s.height = l[3] * S + 'px';
    });
    if (!gl) fixe();
  }
  // secours sans WebGL ou avec « réduire les animations » : le logo, fixe
  function fixe() {
    var g = cv.getContext('2d'), s = S * dpr, i; if (!g) return;
    g.fillStyle = OPT.logo;
    for (i = 0; i < D.length; i += 5) {
      g.setTransform(s * D[i + 2] / 10, s * D[i + 3] / 10, s * D[i + 3] / 10, s * D[i + 4] / 10, cv.width / 2 + s * (D[i] / 10 - MX), cv.height / 2 + s * (D[i + 1] / 10 - MY));
      g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.fill();
    }
    lettres.forEach(function (e) { e.style.opacity = 1; });
  }

  var cLogo = rvb(OPT.logo), cFond = rvb(OPT.fond), cLum = rvb(OPT.lumiere);
  function dessine(t, s) { // t : temps en secondes, s : sortie de 0 à 1
    var i, POSE = 2.05, TOUR = 3.4, ang, vol, plat, bal = 9;
    if (t < POSE) { // arrivée
      var r = sortie((t - .25) / (POSE - .25), 3.4);
      ang = -4.6 * (1 - r); plat = lisse((t - 1.55) / .5); vol = 1 - lisse((t - 1.2) / .7);
    } else { // attente : un tour complet, puis de nouveau le logo
      var u = ((t - POSE - .45) % TOUR) / TOUR; if (t < POSE + .45) u = 0;
      ang = -6.28319 * lisse(u / .9); plat = 1 - lisse(u / .16) * (1 - lisse((u - .72) / .18)); vol = lisse(u / .22) * (1 - lisse((u - .62) / .2));
    }
    if (t > 1.45 && t < 2.6) bal = -1.7 + 3.4 * lisse((t - 1.45) / 1.0);
    s = s || 0;
    var ve = lisse(s / .3), fonce = s * s * (1.6 - .6 * s);
    plat *= 1 - ve; vol = Math.max(vol, ve);
    var K = .30 * (1 - plat), C = fonce * 1.2;
    ang -= s * s * .9;
    if (gl) {
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var amb = lisse((t - .1) / .8) * (1 - .9 * plat) * (1 - lisse(s / .55)), ver = lisse((t - .95) / .5) * (1 - plat) * (1 - lisse(s / .35));
      var P = U.p.u, Q = U.q.u, e = 1 / Math.max(1 - C, .25);
      function plan(mode, a) {
        gl.useProgram(U.q.p); gl.bindVertexArray(G.q); gl.disable(gl.DEPTH_TEST);
        gl.uniform2f(Q.uEcran, LW, LH); gl.uniform1f(Q.uS, S); gl.uniform1f(Q.uE, e); gl.uniform1f(Q.uA, a); gl.uniform1f(Q.uMode, mode);
        gl.uniform3fv(Q.uLum, cLum); gl.uniform3fv(Q.uFond, cFond); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      function points(cote) {
        gl.useProgram(U.p.p); gl.bindVertexArray(G.v); gl.enable(gl.DEPTH_TEST);
        gl.uniform2f(P.uEcran, LW, LH); gl.uniform1f(P.uS, S); gl.uniform1f(P.uT, t); gl.uniform1f(P.uAngle, ang); gl.uniform1f(P.uK, K); gl.uniform1f(P.uC, C);
        gl.uniform1f(P.uPlat, plat); gl.uniform1f(P.uVol, vol); gl.uniform1f(P.uCote, cote); gl.uniform1f(P.uTilt, -.32 * (1 - plat) * (1 - ve)); gl.uniform1f(P.uBal, bal); gl.uniform1f(P.uSort, s);
        gl.uniform3fv(P.uLogo, cLogo); gl.uniform3fv(P.uFond, cFond); gl.uniform3fv(P.uLum, cLum);
        gl.drawElementsInstanced(gl.TRIANGLES, idx, gl.UNSIGNED_SHORT, 0, NT);
      }
      plan(0, amb); points(0); if (ver > .002) plan(1, ver); points(1);
      for (i = 0; i < lettres.length; i++) {
        var w = i > 7, q = sortie((t - (w ? 1.72 + (i - 8) * .06 : 1.25 + i * .05)) / .7, 4), st = lettres[i].style;
        st.opacity = borne(q * 1.5) * (1 - lisse(s / .32));
        st.transform = q === 1 && !s ? 'none' : 'perspective(' + (520 * S) + 'px) translate3d(' + (w ? (i - 9) * 30 * (1 - q) * S : 0) + 'px,' + (28 * (1 - q) + 60 * ve) * S + 'px,' + (-140 * (1 - q)) * S + 'px) rotateX(' + (-88 * (1 - q)) + 'deg)';
      }
    } else el.style.opacity = 1 - s;
    // la page apparaît à l'intérieur du globe, qui s'ouvre comme un iris
    if (gl && s > .3) {
      var gx = LW / 2 + 61 * S, gy = LH / 2 - 118 * S, v = (s - .3) / .62, ra = Math.hypot(LW, LH) * .82 * v * v * (1.4 - .4 * v), bo = 3 + ra * .05;
      fond.style.background = 'radial-gradient(circle at ' + gx + 'px ' + gy + 'px,transparent ' + ra.toFixed(1) + 'px,' + OPT.fond + ' ' + (ra + bo).toFixed(1) + 'px)';
    }
  }

  // ---------- déroulé ----------
  var t0 = performance.now(), av = t0, T = 0, pret = false, fin = 0, fini = false, raf, secours;
  function termine() {
    if (fini) return;
    fini = true;
    cancelAnimationFrame(raf); clearTimeout(secours); removeEventListener('resize', taille);
    html.style.overflow = defil;
    el.style.display = 'none'; el.textContent = '';
    var x = gl && !gl.isContextLost() && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    window.dispatchEvent(new Event('dw-loader-fini'));
  }
  function image(now) {
    // si le site bloque un instant, l'animation reprend sans sauter
    var dt = Math.min(Math.max(now - av, 0), 50); av = now; T += dt;
    // téléphone modeste : on allège la netteté plutôt que la fluidité
    if (gl && net === 2 && dt > 26 && ++nb > 7) { net = 1.1; taille(); }
    var mini = doux ? 900 : OPT.minimum;
    if (!fin && ((pret && T >= mini) || now - t0 >= OPT.maximum)) { fin = T || 1; html.style.overflow = defil; el.style.pointerEvents = 'none'; }
    var s = fin ? (T - fin) / (gl ? 1050 : 400) : 0;
    if (s >= 1) return termine();
    dessine(T / 1000, s);
    raf = requestAnimationFrame(image);
  }
  cv.addEventListener('webglcontextlost', function () { if (!fini) termine(); });
  addEventListener('resize', taille);
  taille();
  function charge() { pret = true; }
  if (document.readyState === 'complete') charge(); else addEventListener('load', charge);
  // sécurité : la page s'ouvre même si l'onglet était en arrière-plan
  secours = setTimeout(termine, OPT.maximum + 2500);
  raf = requestAnimationFrame(image);
})();
