"use strict";
/*
 * Card Maker, moteur de rendu autonome.
 *
 * Note .md vers manifeste de sens, arbre de boîtes sémantique en
 * millimètres (avec pixels à 300 dpi), puis SVG. La face est pure :
 * aucun statut, aucun compteur, aucun bouton, aucun libellé
 * d'interface ne doit y apparaître. L'approbation et l'édition
 * vivent hors face, dans le plugin.
 *
 * Aucune dépendance, aucun accès fichier, aucun texte de carte codé
 * en dur : tout le contenu vient de la note passée en entrée.
 *
 * Mesure du texte sans canvas : table de largeurs par caractère
 * (unités par cadratin, mesurées sur les polices de référence du
 * générateur d'impression, styles r, m, sb, b, db, i et dvb).
 * Le crénage entre paires de caractères vient d'une table mesurée
 * sur les mêmes polices, comme le générateur d'impression le fait
 * en mesurant la chaîne entière.
 * Conséquence connue : une ligne limite peut basculer d'un mot
 * par rapport au générateur d'impression. Les lignes retenues sont
 * stockées dans tree.lines et tout débordement part en warning,
 * jamais en troncature silencieuse.
 */

var PX_MM = 300.0 / 25.4;
/* mm arrondi au pixel, comme le générateur d'impression : les
   positions et les largeurs de colonne tombent sur les mêmes
   pixels que l'oracle, ce qui décide les wraps limites. Les
   boîtes mm dérivées des pixels s'écartent donc d'au plus
   0,05 mm de la valeur nominale. */
function mm(v) { return Math.round(Number(v) * PX_MM); }
function pxToMm(v) { return Math.round((Number(v) / PX_MM) * 10000) / 10000; }
function mmBox(x, y, w, h) {
  return [r4(x), r4(y), r4(w), r4(h)];
}
function r4(v) { return Math.round(Number(v) * 10000) / 10000; }
function pxBox(x, y, w, h) {
  return mmBox(pxToMm(x), pxToMm(y), pxToMm(w), pxToMm(h));
}

/* Dimensions oracle à 300 dpi, arrondies au pixel. */
var W_COMP = Math.round(63.0 * PX_MM), H_COMP = Math.round(88.0 * PX_MM);
var W_EMP = Math.round(88.0 * PX_MM), H_EMP = Math.round(44.0 * PX_MM);
var W_TYPE = Math.round(88.0 * PX_MM), H_TYPE = Math.round(63.0 * PX_MM);

var CREAM = "#f7ebcf", WHITE = "#ffffff", INK = "#2b2118", BODY = "#1f1812";
var MUTED = "#6b5f4f", FLAVOR = "#4f3525", BROWN = "#5d4634", RED = "#7f0000";
var GREEN_D = "#2e9e4f", RULE = "#d9d2bd";
var GREEN_SEGMENT = "#70ad47";
var POSTIT_PINK = "#FB9A99", POSTIT_FOLD = "#ef8a8a", JIRA_GREY = "#f4f5f7";

var CHANTIERS = ["Projets", "Offre", "Demande", "RH", "IT", "Finances"];
var CHANTIER_COLORS = {
  "RH": "#FB9A99", "IT": "#CAB2D6", "Offre": "#A6CEE3",
  "Projets": "#FDBF6F", "Finances": "#FFFF99", "Demande": "#B2DF8A",
  "Neutre": "#FFFFFF"
};
var FORMES = ["evenement", "projet", "departement", "employe", "type"];
var CARAC_NAMES = ["Social", "Environnemental", "Gouvernance",
  "Légal", "Criminel", "Performance"];
var CARAC_COLORS = {
  "Social": "#c96f4a", "Environnemental": "#4a7c59",
  "Gouvernance": "#3d5a80", "Légal": "#7b5ea7",
  "Criminel": "#8d0801", "Performance": "#b58900"
};
var TAILLES_MM = {
  evenement: [63.0, 88.0], projet: [63.0, 88.0],
  departement: [63.0, 88.0], employe: [88.0, 44.0], type: [88.0, 63.0]
};

/* ------------------------------------------------------------------ */
/* Mesure du texte : largeurs par caractère, unités par cadratin.     */
/* ------------------------------------------------------------------ */
var WIDTH_CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~àâäéèêëîïôöùûüçÿæœÀÂÄÉÈÊËÎÏÔÖÙÛÜÇÆŒ«»’‘“”\u2013≥−·•€°§‰†\u2014º× ";
var WIDTHS = {"r": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 561, 615, 480, 615, 564, 344, 615, 618, 258, 258, 534, 258, 935, 618, 605, 615, 615, 413, 479, 361, 618, 508, 786, 529, 510, 470, 639, 650, 632, 730, 556, 519, 728, 741, 339, 273, 619, 524, 907, 760, 781, 605, 781, 622, 549, 556, 731, 600, 930, 586, 566, 572, 269, 408, 646, 572, 831, 732, 225, 300, 300, 551, 572, 268, 322, 268, 372, 268, 268, 572, 572, 572, 434, 899, 329, 372, 329, 572, 444, 281, 380, 551, 380, 572, 561, 561, 561, 564, 564, 564, 564, 258, 258, 605, 605, 618, 618, 618, 480, 510, 864, 946, 639, 639, 639, 556, 556, 556, 556, 339, 339, 781, 781, 731, 731, 731, 632, 881, 928, 509, 509, 175, 175, 359, 359, 500, 600, 600, 268, 376, 572, 428, 513, 1177, 512, 1000, 376, 572, 260], "sb": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 588, 626, 501, 626, 581, 371, 626, 642, 287, 287, 588, 287, 964, 642, 614, 626, 626, 439, 490, 406, 642, 546, 830, 560, 547, 481, 671, 664, 635, 736, 558, 538, 726, 756, 370, 309, 647, 550, 929, 793, 790, 619, 790, 646, 550, 570, 747, 631, 953, 636, 602, 576, 280, 448, 646, 572, 875, 743, 251, 324, 324, 547, 572, 279, 322, 279, 398, 279, 279, 572, 572, 572, 461, 898, 330, 398, 330, 572, 423, 331, 389, 551, 389, 572, 588, 588, 588, 581, 581, 581, 581, 287, 287, 614, 614, 642, 642, 642, 501, 547, 897, 966, 671, 671, 671, 558, 558, 558, 558, 370, 370, 790, 790, 747, 747, 747, 635, 925, 956, 575, 575, 201, 201, 413, 413, 500, 600, 600, 279, 376, 572, 428, 496, 1242, 514, 1000, 383, 572, 260], "b": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 604, 633, 514, 633, 591, 387, 633, 657, 305, 305, 620, 305, 982, 657, 619, 633, 633, 454, 497, 434, 657, 569, 856, 578, 569, 488, 690, 672, 637, 740, 560, 549, 724, 765, 389, 331, 664, 565, 943, 813, 796, 628, 796, 660, 551, 579, 756, 650, 967, 667, 624, 579, 286, 472, 646, 572, 901, 750, 266, 339, 339, 545, 572, 285, 322, 285, 413, 285, 285, 572, 572, 572, 477, 897, 331, 413, 331, 572, 411, 362, 394, 551, 394, 572, 604, 604, 604, 591, 591, 591, 591, 305, 305, 619, 619, 657, 657, 657, 514, 569, 917, 978, 690, 690, 690, 560, 560, 560, 560, 389, 389, 796, 796, 756, 756, 756, 637, 952, 973, 615, 615, 217, 217, 445, 445, 500, 600, 600, 285, 376, 572, 428, 486, 1281, 516, 1000, 388, 572, 260], "db": [544, 544, 544, 544, 544, 544, 544, 544, 544, 544, 577, 600, 495, 600, 568, 376, 600, 624, 296, 296, 601, 296, 931, 624, 590, 600, 600, 434, 477, 420, 624, 555, 829, 568, 554, 468, 665, 633, 604, 693, 521, 512, 688, 721, 389, 321, 635, 539, 899, 775, 749, 593, 748, 628, 529, 550, 711, 632, 943, 653, 605, 559, 272, 467, 615, 544, 869, 728, 262, 328, 328, 508, 536, 270, 301, 270, 402, 270, 270, 535, 535, 535, 461, 843, 309, 402, 309, 516, 428, 371, 389, 498, 389, 536, 577, 577, 577, 568, 568, 568, 568, 296, 296, 590, 590, 624, 624, 624, 495, 554, 871, 920, 665, 665, 665, 521, 521, 521, 521, 389, 389, 749, 749, 711, 711, 711, 604, 892, 907, 609, 609, 219, 219, 443, 443, 471, 555, 555, 285, 362, 545, 400, 463, 1234, 484, 941, 366, 534, 244], "i": [551, 551, 551, 551, 551, 551, 551, 551, 551, 551, 568, 579, 453, 579, 499, 318, 579, 579, 258, 258, 495, 258, 875, 579, 563, 579, 579, 398, 432, 332, 579, 467, 723, 483, 467, 445, 562, 600, 587, 667, 514, 477, 678, 680, 324, 273, 562, 478, 841, 707, 721, 567, 721, 573, 505, 501, 677, 552, 856, 527, 509, 531, 261, 392, 646, 551, 799, 673, 220, 290, 290, 551, 572, 256, 313, 256, 356, 256, 256, 572, 572, 572, 430, 848, 290, 356, 290, 572, 395, 278, 350, 551, 350, 572, 568, 568, 568, 499, 499, 499, 499, 258, 258, 563, 563, 579, 579, 579, 453, 467, 820, 866, 562, 562, 562, 514, 514, 514, 514, 324, 324, 721, 721, 677, 677, 677, 587, 824, 859, 477, 477, 174, 174, 358, 358, 480, 600, 600, 256, 376, 551, 428, 486, 1126, 470, 960, 339, 572, 260], "m": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 574, 620, 490, 620, 572, 357, 620, 630, 272, 272, 559, 272, 949, 630, 609, 620, 620, 425, 484, 383, 630, 526, 807, 543, 527, 475, 654, 656, 633, 733, 557, 528, 727, 748, 354, 290, 632, 536, 918, 776, 785, 612, 785, 633, 550, 563, 738, 615, 941, 610, 583, 574, 274, 427, 646, 572, 852, 737, 237, 312, 312, 549, 572, 273, 322, 273, 384, 273, 273, 572, 572, 572, 447, 898, 330, 384, 330, 572, 434, 305, 384, 551, 384, 572, 574, 574, 574, 572, 572, 572, 572, 272, 272, 609, 609, 630, 630, 630, 490, 527, 880, 955, 654, 654, 654, 557, 557, 557, 557, 354, 354, 785, 785, 738, 738, 738, 633, 902, 941, 540, 540, 187, 187, 384, 384, 500, 600, 600, 273, 376, 572, 428, 505, 1208, 513, 1000, 380, 572, 260], "dvb": [696, 696, 696, 696, 696, 696, 696, 696, 696, 696, 675, 716, 593, 716, 678, 435, 716, 712, 343, 343, 665, 343, 1042, 712, 687, 716, 716, 493, 595, 478, 712, 652, 924, 645, 652, 582, 774, 762, 734, 830, 683, 683, 821, 837, 372, 372, 775, 637, 995, 837, 850, 733, 850, 770, 720, 682, 812, 774, 1103, 771, 724, 725, 456, 521, 838, 696, 1002, 872, 306, 457, 457, 523, 838, 380, 415, 380, 365, 400, 400, 838, 838, 838, 580, 1000, 457, 365, 457, 838, 500, 500, 712, 365, 712, 838, 675, 675, 675, 678, 678, 678, 678, 343, 343, 687, 687, 712, 712, 712, 593, 652, 1048, 1094, 774, 774, 774, 683, 683, 683, 683, 372, 372, 850, 850, 812, 812, 812, 734, 1085, 1167, 646, 646, 380, 380, 657, 657, 500, 838, 838, 380, 639, 696, 500, 500, 1440, 500, 1000, 564, 838, 348]};
var WIDTH_INDEX = {};
for (var wi = 0; wi < WIDTH_CHARS.length; wi++) {
  WIDTH_INDEX[WIDTH_CHARS[wi]] = wi;
}
/* Crenage par paires, unites par cadratin, groupe par valeur :
   chaque chaine est une suite de paires de caracteres. Table du
   style r pour les styles Noto, table dvb pour DejaVu. Mesure sur
   les polices de reference, comme les largeurs ci-dessus. */
var KERN_GROUPED = {"r": {"-160": "r,r.", "-130": "P,P.", "-80": "\"Æ'ÆL\"L'L’L”TaTâTäTæY«»Y‘Æ’Æ“Æ”Æ", "-70": "\"A\"À\"Â\"Ä'A'À'Â'Ä,T.TA\"A'ATA’A”TATcTdTeTgToTqTÀTÂTÄTàTçTèTéTêTëTôTöTœÀ\"À'ÀTÀ’À”Â\"Â'ÂTÂ’Â”Ä\"Ä'ÄTÄ’Ä”‘A‘À‘Â‘Ä’A’À’Â’Ä“A“À“Â“Ä”A”À”Â”Ä", "-60": "\"c\"d\"e\"o\"q\"à\"ç\"è\"é\"ê\"ë\"ô\"ö\"œ&T'c'd'e'o'q'à'ç'è'é'ê'ë'ô'ö'œ,V,W,Y.V.W.YAYF,F.T,T.TsT«Y,Y.YAYÀYÂYÄ»TÀYÂYÄY‘c‘d‘e‘o‘q‘à‘ç‘è‘é‘ê‘ë‘ô‘ö‘œ’c’d’e’o’q’à’ç’è’é’ê’ë’ô’ö’œ“c“d“e“o“q“à“ç“è“é“ê“ë“ô“ö“œ”c”d”e”o”q”à”ç”è”é”ê”ë”ô”ö”œ", "-50": ",C,G,O,Q,Ç,Ô,Ö,Œ.C.G.O.Q.Ç.Ô.Ö.ŒPAPÀPÂPÄTmTnTpTrTuTùTûTüV,V.W,W.YaYcYdYeYgYoYqYàYâYäYæYçYèYéYêYëYôYöYœ", "-40": "\"a\"â\"ä\"æ'a'â'ä'æ-TAVAWD,D.O,O.Q,Q.T-TzT\u2013T\u2014VAVÀVÂVÄWAWÀWÂWÄYsv,v.w,w.y,y.ÀVÀWÂVÂWÄVÄWÔ,Ô.Ö,Ö.ÿ,ÿ.\u2013T\u2014T‘a‘â‘ä‘æ’a’â’ä’æ“a“â“ä“æ”a”â”ä”æ", "-30": "\"g\"m\"n\"p\"r\"s\"u\"ù\"û\"ü&Y'g'm'n'p'r's'u'ù'û'üDTLYOTPÆQTT»V«W«Y&YmYnYpYrYuY»YùYûYü«T«Y»V»WÔTÖT‘g‘m‘n‘p‘r‘s‘u‘ù‘û‘ü’g’m’n’p’r’s’u’ù’û’ü“g“m“n“p“r“s“u“ù“û“ü”g”m”n”p”r”s”u”ù”û”ü", "-20": "&V&W,U,Ù,Û,Ü.U.Ù.Û.ÜACAGAOAQAÇAÔAÖAŒCCCGCOCQC«CÇCÔCÖCŒDADXDÀDÂDÄFAFÀFÂFÄKCKGKOKQK«KÇKÔKÖKŒLCLGLOLQLTLVLWLÇLÔLÖLŒOAOXOÀOÂOÄPXP«QAQXQÀQÂQÄT&TCTGTOTQTvTwTxTyTÇTÔTÖTÿTŒU,U.VaVcVdVeVoVqVàVâVäVæVçVèVéVêVëVôVöVœWaWcWdWeWoWqWàWâWäWæWçWèWéWêWëWôWöWœXCXGXOXQX«XÇXÔXÖXŒYCYGYOYQYzYÇYÔYÖYŒZ«bvbwbxbybÿevewexeyeÿf,f.ovowoxoyoÿpvpwpxpypÿrarcrdrerorqràrârärærçrèrérêrërôrörœxcxdxexoxqxàxçxèxéxêxëxôxöxœ»XÀCÀGÀOÀQÀÇÀÔÀÖÀŒÂCÂGÂOÂQÂÇÂÔÂÖÂŒÄCÄGÄOÄQÄÇÄÔÄÖÄŒÇCÇGÇOÇQÇ«ÇÇÇÔÇÖÇŒÔAÔXÔÀÔÂÔÄÖAÖXÖÀÖÂÖÄÙ,Ù.Û,Û.Ü,Ü.ævæwæxæyæÿèvèwèxèyèÿévéwéxéyéÿêvêwêxêyêÿëvëwëxëyëÿôvôwôxôyôÿövöwöxöyöÿœvœwœxœyœÿ", "-10": "B,B.DVDWDYDZLULÙLÛLÜOVOWOYOZP&PZQVQWQYQZR«UAUÀUÂUÄVCVGVOVQVgVmVnVpVrVsVuV»VÇVÔVÖVùVûVüVŒWCWGWOWQWgWmWnWpWrWsWuW»WÇWÔWÖWùWûWüWŒZCZGZOZQZÇZÔZÖZŒa\"a'a’a”b\"b'bzb’b”e\"e'eze’e”h\"h'h’h”m\"m'm’m”n\"n'n’n”o\"o'ozo’o”p\"p'pzp’p”rg«V«WÔVÔWÔYÔZÖVÖWÖYÖZÙAÙÀÙÂÙÄÛAÛÀÛÂÛÄÜAÜÀÜÂÜÄà\"à'à’à”â\"â'â’â”ä\"ä'ä’ä”æ\"æ'æzæ’æ”è\"è'èzè’è”é\"é'ézé’é”ê\"ê'êzê’ê”ë\"ë'ëzë’ë”ô\"ô'ôzô’ô”ö\"ö'özö’ö”œ\"œ'œzœ’œ”", "10": "\"Y'Y‘Y’Y“Y”Y", "20": "\"T\"V\"W'T'V'WF)F?F]F}T?TTV?W?Y?c\"c'c’c”t\"t't’t”v?w?y?ÿ?‘T‘V‘W’T’V’W“T“V“W”T”V”W", "40": "(j[jf)f]f}r\"r'r’r”v\"v'v’v”w\"w'w’w”y\"y'y’y”{jÿ\"ÿ'ÿ’ÿ”", "50": "AJÀJÂJÄJî)î]î}ï)ï]ï}", "60": "EJf\"f'f’f”ÆJÈJÉJÊJËJŒJ", "90": "(J[J{J", "95": "_J"}, "dvb": {"-240": "L”", "-230": "L’", "-184": "P,P.", "-166": "LTY,Y.", "-161": "F,", "-156": "LY", "-152": "T.", "-147": "-T-YF.T-Y-r,“Æ", "-143": "T,r.", "-138": "LV", "-133": "TcTeToTsTçTé", "-129": "TaV,V.‘Æ“A“À“Â“Ä", "-119": "TyTÿ", "-115": "FAFÀFÂFÄ‘A‘À‘Â‘Ä", "-110": "TrTuTw", "-104": "TèTêTë", "-96": "AYTæYAYÀYÂYÄÀYÂYÄY", "-95": "TùTûTü", "-94": "TôTö", "-92": "A’A”PAPÀPÂPÄYaYeYoYàYâYäYæYèYéYêYëYôYöYœy.À’À”Â’Â”Ä’Ä”ÿ.", "-87": "K-Y:Y;", "-82": "-XW,W.X-v,v.", "-80": "TàTâTä", "-78": "ATLWTATÀTÂTÄTœy,ÀTÂTÄTÿ,", "-73": "-VDYV-YuYùYûYü", "-68": "AVLyLÿVAVÀVÂVÄÀVÂVÄV", "-64": "FrKyKÿw,w.", "-60": "ff", "-59": "FaFàFâFäFæ", "-55": "BWBYF:F;FyFÿRYT:T;VaVeVoVàVâVäVæVèVéVêVëVôVöVœf,f.", "-50": "FuFùFûFüKŒ", "-45": "-WAWKCKOKÇKÔKÖRTRyRÿSSV:V;W-WAWÀWÂWÄYŒÀWÂWÄW‘J“J", "-41": "BVFeFoFèFéFêFëFôFöFœ", "-37": "fifl", "-36": "AvAyAÿLOLULÔLÖLÙLÛLÜLŒOXOYVuVùVûVüWaWeWoWàWâWäWæWèWéWêWëWôWöWœXCXOXÇXÔXÖXŒYCYOYÇYÔYÖÀvÀyÀÿÂvÂyÂÿÄvÄyÄÿÔXÔYÖXÖY", "-31": "AUAÙAÛAÜF-UAUÀUÂUÄW:W;ayaÿÀUÀÙÀÛÀÜÂUÂÙÂÛÂÜÄUÄÙÄÛÄÜÙAÙÀÙÂÙÄÛAÛÀÛÂÛÄÜAÜÀÜÂÜÄàyàÿâyâÿäyäÿ", "-27": "OAOVOÀOÂOÄPaPàPâPäPæXeXèXéXêXëkekokèkékêkëkôkökœÔAÔVÔÀÔÂÔÄÖAÖVÖÀÖÂÖÄ", "-22": "GYO,O.Ô,Ô.Ö,Ö.", "-18": "GTKUKeKoKuKÙKÛKÜKèKéKêKëKôKöKùKûKüKœP-PsVOViVÔVÖVŒWrZ-f-Æ-", "19": "A,A.A:A;CSD-F’O-PyPÿP”Q-R,R.r”À,À.À:À;Â,Â.Â:Â;Ä,Ä.Ä:Ä;ÇSÔ-Ö-‘V“Y", "23": "C-TTÇ-", "28": "P’", "37": "C’C”Ç’Ç”‘Y", "42": "f”r’", "69": "f’"}};
var KERN = {};
Object.keys(KERN_GROUPED).forEach(function (style) {
  var table = {};
  Object.keys(KERN_GROUPED[style]).forEach(function (val) {
    var pairs = KERN_GROUPED[style][val];
    for (var i = 0; i + 1 < pairs.length; i += 2) {
      table[pairs[i] + pairs[i + 1]] = Number(val);
    }
  });
  KERN[style] = table;
});
function textWidth(text, style, size) {
  var table = WIDTHS[style] || WIDTHS.r;
  var fallback = table[WIDTH_INDEX["n"]] || 560;
  var sum = 0;
  var s = String(text == null ? "" : text);
  for (var i = 0; i < s.length; i++) {
    var idx = WIDTH_INDEX[s[i]];
    sum += idx === undefined ? fallback : table[idx];
  }
  var kern = KERN[style] || KERN.r;
  for (var j = 0; j + 1 < s.length; j++) {
    sum += kern[s[j] + s[j + 1]] || 0;
  }
  return (sum / 1000) * size;
}

/* ------------------------------------------------------------------ */
/* Frontmatter YAML, sous-ensemble du schéma des notes de cartes :    */
/* scalaires, booléens, nombres, null, chaînes quotées, listes        */
/* inline, listes bloc, objets imbriqués, listes d'objets.            */
/* ------------------------------------------------------------------ */
function splitInline(s) {
  var out = [], cur = "", quote = null, depth = 0;
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (quote) {
      cur += c;
      if (c === quote && s[i - 1] !== "\\") quote = null;
    } else if (c === '"' || c === "'") { quote = c; cur += c; }
    else if (c === "[" || c === "{") { depth++; cur += c; }
    else if (c === "]" || c === "}") { depth--; cur += c; }
    else if (c === "," && depth === 0) { out.push(cur); cur = ""; }
    else cur += c;
  }
  if (cur.trim() !== "" || out.length) out.push(cur);
  return out;
}

function parseScalar(raw) {
  var s = String(raw).trim();
  if (s === "") return null;
  if (s[0] === "[" && s[s.length - 1] === "]") {
    var inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return splitInline(inner).map(parseScalar);
  }
  if (s[0] === "{" && s[s.length - 1] === "}") {
    var obj = {}, parts = splitInline(s.slice(1, -1).trim());
    parts.forEach(function (p) {
      var m = p.match(/^\s*([^:]+?)\s*:\s*([\s\S]*)$/);
      if (m) obj[unquoteKey(m[1])] = parseScalar(m[2]);
    });
    return obj;
  }
  if (s[0] === '"' && s[s.length - 1] === '"' && s.length >= 2) {
    try { return JSON.parse(s); } catch (e) { return s.slice(1, -1); }
  }
  if (s[0] === "'" && s[s.length - 1] === "'" && s.length >= 2) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (s === "true" || s === "True") return true;
  if (s === "false" || s === "False") return false;
  if (s === "null" || s === "Null" || s === "~") return null;
  if (/^-?\d+$/.test(s)) return parseInt(s, 10);
  if (/^-?\d+\.\d+$/.test(s)) return parseFloat(s);
  return s;
}
function unquoteKey(k) {
  var s = String(k).trim();
  if ((s[0] === '"' || s[0] === "'") && s[s.length - 1] === s[0]) {
    return String(parseScalar(s));
  }
  return s;
}

function nextBlockIndent(lines, i, parentIndent) {
  /* Une liste bloc peut vivre au même niveau que sa clé parente. */
  var j = i;
  while (j < lines.length && lines[j].trim() === "") j++;
  if (j < lines.length && /^\s*-($|\s)/.test(lines[j])) {
    return parentIndent;
  }
  return parentIndent + 1;
}

function parseYamlBlock(lines, start, indent) {
  var i = start;
  function skipBlank() {
    while (i < lines.length &&
           (lines[i].trim() === "" || lines[i].trim()[0] === "#")) i++;
  }
  skipBlank();
  if (i >= lines.length) return [null, i];
  var firstIndent = lines[i].match(/^ */)[0].length;
  if (firstIndent < indent) return [null, i];
  var isList = /^\s*-\s/.test(lines[i]) || /^\s*-\s*$/.test(lines[i]);
  if (isList) {
    var list = [];
    while (i < lines.length) {
      skipBlank();
      if (i >= lines.length) break;
      var ind = lines[i].match(/^ */)[0].length;
      if (ind !== firstIndent || !/^\s*-(\s|$)/.test(lines[i])) break;
      var rest = lines[i].slice(ind + 1).replace(/^ /, "");
      var restIndent = ind + 2;
      var kv = rest.match(/^([^:\s][^:]*?):(\s+([\s\S]*))?$/);
      if (kv && rest[0] !== '"' && rest[0] !== "'" && rest[0] !== "[") {
        /* Élément objet : première clé sur la ligne du tiret. */
        var obj = {};
        var firstVal = kv[3] === undefined ? "" : kv[3];
        i++;
        if (firstVal.trim() === "") {
          var sub = parseYamlBlock(lines, i, nextBlockIndent(lines, i, restIndent));
          obj[unquoteKey(kv[1])] = sub[0]; i = sub[1];
        } else {
          obj[unquoteKey(kv[1])] = parseScalar(firstVal);
        }
        while (i < lines.length) {
          skipBlank();
          if (i >= lines.length) break;
          var ind2 = lines[i].match(/^ */)[0].length;
          if (ind2 < restIndent) break;
          var m2 = lines[i].slice(ind2).match(/^([^:]+?):(\s+([\s\S]*))?$/);
          if (!m2) break;
          i++;
          var v2 = m2[3] === undefined ? "" : m2[3];
          if (v2.trim() === "") {
            var sub2 = parseYamlBlock(lines, i, nextBlockIndent(lines, i, ind2));
            obj[unquoteKey(m2[1])] = sub2[0]; i = sub2[1];
          } else {
            obj[unquoteKey(m2[1])] = parseScalar(v2);
          }
        }
        list.push(obj);
      } else if (rest.trim() === "") {
        i++;
        var sub3 = parseYamlBlock(lines, i, ind + 1);
        list.push(sub3[0]); i = sub3[1];
      } else {
        list.push(parseScalar(rest));
        i++;
      }
    }
    return [list, i];
  }
  var map = {};
  while (i < lines.length) {
    skipBlank();
    if (i >= lines.length) break;
    var ind3 = lines[i].match(/^ */)[0].length;
    if (ind3 !== firstIndent) break;
    var m = lines[i].slice(ind3).match(/^([^:]+?):(\s+([\s\S]*))?$/);
    if (!m) break;
    i++;
    var val = m[3] === undefined ? "" : m[3];
    if (val.trim() === "") {
      var sub4 = parseYamlBlock(lines, i, nextBlockIndent(lines, i, ind3));
      map[unquoteKey(m[1])] = sub4[0] === null ? null : sub4[0];
      i = sub4[1];
    } else {
      map[unquoteKey(m[1])] = parseScalar(val);
    }
  }
  return [map, i];
}

function parseNote(text) {
  var src = String(text == null ? "" : text).replace(/\r\n/g, "\n");
  if (src.indexOf("---\n") !== 0) {
    throw new Error("frontmatter absent");
  }
  var end = src.indexOf("\n---\n", 4);
  var fmText, body;
  if (end === -1) {
    if (src.slice(-4) === "\n---") {
      fmText = src.slice(4, -4); body = "";
    } else {
      throw new Error("frontmatter non fermé");
    }
  } else {
    fmText = src.slice(4, end);
    body = src.slice(end + 5);
  }
  var parsed = parseYamlBlock(fmText.split("\n"), 0, 0);
  var card = parsed[0] && typeof parsed[0] === "object" ? parsed[0] : {};
  var sections = {}, current = null, buf = [];
  body.split("\n").forEach(function (line) {
    var m = line.match(/^##\s+(.+?)\s*$/);
    if (m) {
      if (current !== null) sections[current] = buf.join("\n").trim();
      current = m[1]; buf = [];
    } else if (current !== null) {
      buf.push(line);
    }
  });
  if (current !== null) sections[current] = buf.join("\n").trim();
  card._texte = sections["Texte de la carte"] || "";
  card._saveur = sections["Saveur"] || "";
  card._sections = sections;
  card.texte = card._texte;
  card.saveur = card._saveur;
  card.sections = sections;
  return card;
}

/* ------------------------------------------------------------------ */
/* Déblocage, questions ouvertes, manifeste de sens.                  */
/* ------------------------------------------------------------------ */
function parseDeblocage(value) {
  var branches = [];
  String(value == null ? "" : value).split(" ou ").forEach(function (part) {
    part = part.trim();
    if (!part) return;
    var m = part.match(/^(.*\S)\s+(\d+)$/);
    if (m) branches.push([m[1].trim(), parseInt(m[2], 10)]);
  });
  return branches;
}

function openQuestions(card) {
  var raw = (card._sections || {})["Questions ouvertes"] || "";
  var out = [];
  raw.split(/^###\s+/m).slice(1).forEach(function (block) {
    var title = block.split("\n")[0].trim();
    if (/Statut\s*:\s*ouverte/.test(block)) out.push(title);
  });
  return out;
}

function buildManifest(card) {
  var branches = parseDeblocage(card.deblocage);
  var stats = card.stats_depart || {};
  var presentes = {};
  CARAC_NAMES.forEach(function (k) {
    if (Object.prototype.hasOwnProperty.call(stats, k)) {
      presentes[k] = stats[k];
    }
  });
  var face = {
    id: card.id == null ? null : card.id,
    forme: card.forme == null ? null : card.forme,
    nom: card.nom == null ? null : card.nom,
    valeur: card.points_action == null ? null : card.points_action,
    cout: card.cout == null ? null : card.cout,
    choix_chantier: (card.choix_chantier || []).slice(),
    departement_type: card.departement_type == null
      ? null : card.departement_type,
    projet_chemin: (card.projet_chemin || []).slice(),
    interets: (card.interets || []).slice(),
    traits: (card.traits || []).slice(),
    passif: card.passif == null ? null : card.passif,
    ovales: card.ovales == null ? null : card.ovales,
    tag: card.tag == null ? null : card.tag,
    persistant: !!card.persistant,
    obligatoire: !!(card.obligatoire || card.badge_creux),
    badge_creux: !!(card.obligatoire || card.badge_creux),
    deblocage: String(card.deblocage == null ? "" : card.deblocage),
    branches_deblocage: branches.map(function (b) { return [b[0], b[1]]; }),
    deblocage_dans_boite: !!card.deblocage_dans_boite,
    niveaux_ouverts: card.niveaux_ouverts || [],
    maturation: !!card.maturation,
    texte: card._texte || "",
    saveur: card._saveur || "",
    stats_presentes: presentes,
    stats_absentes: card.forme === "type"
      ? CARAC_NAMES.filter(function (k) {
          return !Object.prototype.hasOwnProperty.call(stats, k);
        })
      : [],
    porte: card.porte == null ? null : card.porte,
    piste: card.piste == null ? null : card.piste,
    nombre_base: card.nombre_base == null ? null : card.nombre_base,
    condition_non_affichee: card.condition_non_affichee == null
      ? null : card.condition_non_affichee,
    exception_nommee: card.exception_nommee == null
      ? null : card.exception_nommee
  };
  return {
    face: face,
    hors_face: {
      statut: card.statut == null ? null : card.statut,
      questions_ouvertes: openQuestions(card),
      decisions: (card._sections || {})["Décisions"] || ""
    },
    regles_face: {
      aucun_statut: true,
      aucun_compteur_questions: true,
      aucun_bouton: true,
      aucun_mot_obligatoire: true,
      aucun_libelle_interface: true
    }
  };
}

/* ------------------------------------------------------------------ */
/* Texte riche : jetons [logo X], [icône éclair], [picto employé],    */
/* [barre horizontale], glyphes spéciaux.                             */
/* ------------------------------------------------------------------ */
var SPECIAL_GLYPHS = "≥−";
function richParas(text) {
  var paras = [];
  String(text || "").split("\n").forEach(function (para) {
    if (para.trim() === "[barre horizontale]") { paras.push("BARRE"); return; }
    if (!para.trim()) { paras.push([]); return; }
    var s = para
      .replace(/\[icône éclair\]/g, " \u0001E\u0001 ")
      .replace(/\[picto employé\]/g, " \u0001P\u0001 ")
      .replace(/\[logo ([^\]]+)\]/g, " \u0001L:$1\u0001 ")
      // Jeton generique du @ icones, 30 dec. 2026 : [icône Nom]
      // se rend comme un logo nomme, assets ou repli generique.
      // Alias structurels : sablier et passifs retrouvent leur
      // vraie cle moteur au lieu d'un logo inconnu.
      .replace(/\[icône sablier\]/gi, " \u0001S\u0001 ")
      .replace(/\[icône passif (ap|ep|activer|bureau)\]/gi,
        " \u0001PA:$1\u0001 ")
      .replace(/\[icône ([^\]]+)\]/g, " \u0001L:$1\u0001 ");
    var toks = [];
    s.split(/\s+/).filter(Boolean).forEach(function (w) {
      if (w[0] === "\u0001" && w[w.length - 1] === "\u0001") {
        var inner = w.slice(1, -1);
        if (inner === "E") toks.push(["eclair", null]);
        else if (inner === "P") toks.push(["employe", null]);
        else if (inner === "S") toks.push(["sablier", null]);
        else if (inner.indexOf("PA:") === 0) {
          toks.push(["passif", inner.slice(3).toLowerCase()]);
        }
        else if (inner.indexOf("L:") === 0) toks.push(["logo", inner.slice(2)]);
        return;
      }
      var buf = "";
      for (var i = 0; i < w.length; i++) {
        if (SPECIAL_GLYPHS.indexOf(w[i]) !== -1) {
          if (buf) { toks.push(["txt", buf]); buf = ""; }
          toks.push(["glyph", w[i]]);
        } else buf += w[i];
      }
      if (buf) toks.push(["txt", buf]);
    });
    var merged = [];
    toks.forEach(function (tok) {
      if (tok[0] === "txt" &&
          ["$.", "$,", "$;", "$", "$)"].indexOf(tok[1]) !== -1 &&
          merged.length && merged[merged.length - 1][0] === "txt") {
        merged[merged.length - 1] =
          ["txt", merged[merged.length - 1][1] + " " + tok[1]];
      } else merged.push(tok);
    });
    paras.push(merged);
  });
  return paras;
}

function tokWidth(tok, style, size, lineH) {
  if (tok[0] === "txt") return textWidth(tok[1], style, size);
  if (tok[0] === "glyph") return textWidth(tok[1], "dvb", size);
  return lineH;
}

function richLayout(paras, style, size, lineH, maxW) {
  var spaceW = textWidth(" ", style, size);
  var lines = [];
  paras.forEach(function (para) {
    if (para === "BARRE") { lines.push("BARRE"); return; }
    if (!para.length) { lines.push("BLANK"); return; }
    var cur = [], cx = 0, prevIcon = false;
    para.forEach(function (tok) {
      var w = tokWidth(tok, style, size, lineH);
      if (cur.length && cx + w > maxW) {
        lines.push(cur); cur = []; cx = 0; prevIcon = false;
      }
      if (tok[0] === "txt" && /^[.,;:!?)]+$/.test(tok[1]) && prevIcon) {
        cx -= spaceW;
      }
      cur.push([tok, cx]);
      var adv = w + spaceW;
      if (tok[0] === "logo" || tok[0] === "eclair" || tok[0] === "employe") {
        adv -= 6;
      }
      cx += adv;
      prevIcon = tok[0] === "logo" || tok[0] === "eclair" ||
        tok[0] === "employe";
    });
    if (cur.length) lines.push(cur);
  });
  return lines;
}

function wrapText(text, style, size, maxW) {
  var lines = [], cur = "";
  String(text || "").split(/\s+/).filter(Boolean).forEach(function (w) {
    var t = (cur + " " + w).trim();
    if (textWidth(t, style, size) <= maxW || !cur) cur = t;
    else { lines.push(cur); cur = w; }
  });
  if (cur) lines.push(cur);
  return lines;
}

function fitText(text, maxW, maxLines, startSize, style) {
  var size = startSize, lines;
  while (size > 18) {
    lines = wrapText(text, style, size, maxW);
    if (lines.length <= maxLines) return { size: size, lines: lines };
    size -= 2;
  }
  return { size: size, lines: wrapText(text, style, size, maxW) };
}

/* ------------------------------------------------------------------ */
/* Arbre de boîtes. Coordonnées px 300 dpi dans box_px, mm dans       */
/* box_mm. Aucune décision de mise en page dans le SVG.               */
/* ------------------------------------------------------------------ */
function Tree(card, wPx, hPx) {
  this.card = card;
  this.w_px = wPx;
  this.h_px = hPx;
  var taille = TAILLES_MM[card.forme] || [63.0, 88.0];
  this.w_mm = taille[0];
  this.h_mm = taille[1];
  this.nodes = [];
  this.lines = {};
  this.semantic_boxes = {};
  this.warnings = [];
}
Tree.prototype.add = function (kind, boxPx, role, semantic, safe, extra) {
  var node = {
    kind: kind,
    box_mm: pxBox(boxPx[0], boxPx[1], boxPx[2], boxPx[3]),
    box_px: boxPx.map(function (v) { return Math.round(Number(v) * 100) / 100; }),
    role: role,
    semantic: !!semantic,
    safe: safe !== false
  };
  if (extra) {
    for (var k in extra) node[k] = extra[k];
  }
  this.nodes.push(node);
  if (semantic) this.semantic_boxes[role] = node.box_mm;
  return node;
};
Tree.prototype.rect = function (box, role, fill, stroke, width, radius,
                                semantic, safe, dash) {
  return this.add("rect", box, role, semantic, safe, {
    fill: fill, stroke: stroke || null, stroke_width: width || 1,
    radius: radius || 0, dash: dash || null
  });
};
Tree.prototype.line = function (x0, y0, x1, y1, role, stroke, width, safe) {
  var box = [Math.min(x0, x1), Math.min(y0, y1),
    Math.abs(x1 - x0) || width || 2, Math.abs(y1 - y0) || width || 2];
  return this.add("line", box, role, false, safe, {
    points_px: [[x0, y0], [x1, y1]], stroke: stroke || INK,
    stroke_width: width || 2
  });
};
Tree.prototype.polygon = function (points, role, fill, stroke, width,
                                   semantic, safe) {
  var xs = points.map(function (p) { return p[0]; });
  var ys = points.map(function (p) { return p[1]; });
  var box = [Math.min.apply(null, xs), Math.min.apply(null, ys),
    Math.max.apply(null, xs) - Math.min.apply(null, xs),
    Math.max.apply(null, ys) - Math.min.apply(null, ys)];
  return this.add("polygon", box, role, semantic, safe, {
    points_px: points, fill: fill, stroke: stroke || null,
    stroke_width: width || 1
  });
};
Tree.prototype.ellipse = function (box, role, fill, stroke, width,
                                   semantic, safe) {
  return this.add("ellipse", box, role, semantic, safe, {
    fill: fill, stroke: stroke || null, stroke_width: width || 1
  });
};
Tree.prototype.text = function (x, y, text, size, role, style, color,
                                anchor, semantic, safe, rotate) {
  style = style || "r"; color = color || INK; anchor = anchor || "start";
  var w = textWidth(text, style, size);
  var bx = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  return this.add("text", [bx, y, w, size], role,
    semantic !== false, safe, {
      text: String(text == null ? "" : text), x_px: x, y_px: y,
      size_px: size, style: style, color: color, anchor: anchor,
      rotate: rotate || 0
    });
};
Tree.prototype.icon = function (x, y, size, role, icon, color, semantic,
                                safe, rotate) {
  if (icon.indexOf("logo:") === 0 &&
      CARAC_NAMES.indexOf(icon.slice(5)) === -1) {
    this.warnings.push("logo inconnu : " + icon.slice(5));
  }
  return this.add("icon", [x, y, size, size], role,
    semantic !== false, safe, {
      icon: icon, color: color || null, rotate: rotate || 0
    });
};
Tree.prototype.richLines = function (key, text, x, y, maxW, size, lineH,
                                     rolePrefix, style, color) {
  style = style || "r"; color = color || BODY;
  var self = this;
  var lines = richLayout(richParas(text), style, size, lineH, maxW);
  var plain = [];
  lines.forEach(function (line, i) {
    if (line === "BARRE" || line === "BLANK") { plain.push(line); return; }
    var words = [];
    line.forEach(function (pair) {
      var tok = pair[0], tx = pair[1];
      if (tokWidth(tok, style, size, lineH) > maxW) {
        self.warnings.push(key + " : jeton plus large que la colonne");
      }
      if (tok[0] === "txt") {
        words.push(tok[1]);
        self.text(x + tx, y + i * lineH, tok[1], size,
          rolePrefix + "_ligne_" + (i + 1), style, color);
      } else if (tok[0] === "glyph") {
        words.push(tok[1]);
        self.text(x + tx, y + i * lineH, tok[1], size,
          rolePrefix + "_ligne_" + (i + 1), "dvb", color);
      } else if (tok[0] === "logo") {
        words.push("[logo " + tok[1] + "]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_logo_" + tok[1], "logo:" + tok[1]);
      } else if (tok[0] === "eclair") {
        words.push("[icône éclair]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_eclair", "eclair");
      } else if (tok[0] === "employe") {
        words.push("[picto employé]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_employe", "employe");
      } else if (tok[0] === "sablier") {
        words.push("[icône sablier]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_sablier", "sablier");
      } else if (tok[0] === "passif") {
        words.push("[icône passif " + tok[1] + "]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_passif_" + tok[1], "passif:" + tok[1]);
      }
    });
    plain.push(words.join(" "));
  });
  this.lines[key] = plain;
  return { lines: lines, endY: y + lines.length * lineH };
};
Tree.prototype.wrapped = function (key, text, x, y, maxW, size, lineH,
                                   rolePrefix, style, color, anchor) {
  style = style || "i"; color = color || FLAVOR; anchor = anchor || "start";
  var self = this;
  var lines = text ? wrapText(text, style, size, maxW) : [];
  lines.forEach(function (line, i) {
    if (textWidth(line, style, size) > maxW) {
      self.warnings.push(key + " : ligne plus large que la colonne");
    }
    var tx = anchor === "middle" ? x + maxW / 2 : x;
    self.text(tx, y + i * lineH, line, size,
      rolePrefix + "_ligne_" + (i + 1), style, color, anchor);
  });
  this.lines[key] = lines;
  return { lines: lines, endY: y + lines.length * lineH };
};
Tree.prototype.flavorFit = function (key, text, x, y, maxW, size, lineH,
                                     limitY, rolePrefix) {
  rolePrefix = rolePrefix || "saveur";
  var self = this;
  var paliers = [[size, lineH], [size - 2, lineH - 2],
    [size - 4, lineH - 4]];
  for (var p = 0; p < paliers.length; p++) {
    var sz = paliers[p][0], lh = paliers[p][1];
    var lines = text ? wrapText(text, "i", sz, maxW) : [];
    if (!lines.length || y + (lines.length - 1) * lh + sz <= limitY) {
      lines.forEach(function (line, i) {
        self.text(x, y + i * lh, line, sz,
          rolePrefix + "_ligne_" + (i + 1), "i", FLAVOR);
      });
      this.lines[key] = lines;
      return { lines: lines, endY: y + lines.length * lh, size: sz };
    }
  }
  var last = wrapText(text, "i", size - 4, maxW);
  this.warnings.push(key + " ne rentre pas au dernier palier");
  last.forEach(function (line, i) {
    self.text(x, y + i * (lineH - 4), line, size - 4,
      rolePrefix + "_ligne_" + (i + 1), "i", FLAVOR);
  });
  this.lines[key] = last;
  return { lines: last, endY: y + last.length * (lineH - 4), size: size - 4 };
};
Tree.prototype.toDict = function () {
  return {
    id: this.card.id == null ? null : this.card.id,
    forme: this.card.forme,
    taille_mm: [this.w_mm, this.h_mm],
    taille_px: [this.w_px, this.h_px],
    taille_px_oracle: [this.w_px, this.h_px],
    lines: this.lines,
    lignes: this.lines,
    semantic_boxes: this.semantic_boxes,
    boites_semantiques_mm: this.semantic_boxes,
    nodes: this.nodes,
    noeuds: this.nodes,
    warnings: this.warnings,
    alertes_hors_carte: this.warnings
  };
};

function darken(hex, f) {
  f = f == null ? 0.55 : f;
  var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
  return "#" + c.map(function (v) {
    return ("0" + Math.round(v * f).toString(16)).slice(-2);
  }).join("");
}
function tint(hex, f) {
  f = f == null ? 0.62 : f;
  var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
  return "#" + c.map(function (v) {
    return ("0" + Math.round(v + (255 - v) * f).toString(16)).slice(-2);
  }).join("");
}

function valueBox(tree, x, y, value, sizeMm, role) {
  sizeMm = sizeMm || 10; role = role || "valeur";
  var s = mm(sizeMm);
  tree.rect([x, y, s, s], role + "_boite", WHITE, RED, 3, 8, true);
  tree.text(x + s / 2, y + (s - 44) / 2 - 2, value, 44, role,
    "db", RED, "middle");
}

function shieldPostit(tree, cx, cy, sizeMm) {
  sizeMm = sizeMm || 8;
  var s = mm(sizeMm), x = cx - s / 2, y = cy - s / 2;
  var base = tree.rect([x, y, s, s], "badge_persistant", POSTIT_PINK,
    BROWN, 2, 8, true, false);
  base.shadow = { dx: 6, dy: 8, blur: 5, color: "rgba(60,45,20,0.27)" };
  base.rotate = 6; base.rotate_cx = cx; base.rotate_cy = cy;
  var f = Math.floor(s / 4);
  var coin = tree.polygon([[x + s - f, y + s], [x + s, y + s - f],
    [x + s, y + s]], "badge_persistant_coin", POSTIT_FOLD, null, 1);
  coin.rotate = 6; coin.rotate_cx = cx; coin.rotate_cy = cy;
  var pli = tree.line(x + s - f, y + s, x + s, y + s - f,
    "badge_persistant_pli", BROWN, 2);
  pli.rotate = 6; pli.rotate_cx = cx; pli.rotate_cy = cy;
  var bx0 = x + 16, by0 = y + 12, bx1 = x + s - 16, by1 = y + s - 12;
  var bxc = (bx0 + bx1) / 2;
  var bouclier = tree.polygon([[bx0, by0], [bx1, by0],
    [bx1, by0 + (by1 - by0) * 0.55], [bxc, by1],
    [bx0, by0 + (by1 - by0) * 0.55]],
    "badge_persistant_bouclier", WHITE, BROWN, 3, true);
  bouclier.rotate = 6; bouclier.rotate_cx = cx; bouclier.rotate_cy = cy;
}

function stamp(tree, cx, cy, tag, sizeMm) {
  sizeMm = sizeMm || 9;
  var s = mm(sizeMm), r = s / 2 - 4;
  var color = CARAC_COLORS[tag] || INK;
  var ombre = tree.ellipse([cx - r + 3, cy - r + 2, 2 * r, 2 * r],
    "tampon_tag_ombre", "none", color, 3, true);
  var cercle = tree.ellipse([cx - r, cy - r, 2 * r, 2 * r],
    "tampon_tag", "none", color, 5, true);
  cercle.dash = "64 10 42 8 78 12 36 7 55 9";
  var r2 = r - 14;
  var interieur = tree.ellipse([cx - r2, cy - r2, 2 * r2, 2 * r2],
    "tampon_tag_interieur", "none", color, 2);
  var logo = tree.icon(cx - r2 * 0.75, cy - r2 * 0.75, r2 * 1.5,
    "tag_logo", "logo:" + tag);
  [ombre, cercle, interieur, logo].forEach(function (node) {
    node.rotate = -8; node.rotate_cx = cx; node.rotate_cy = cy;
  });
}

function buildEvent(card) {
  var t = new Tree(card, W_COMP, H_COMP);
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", CREAM,
    null, 1, 0, false, false);
  var inset = mm(3.175);
  t.rect([inset, inset, W_COMP - 2 * inset, H_COMP - 2 * inset],
    "cadre", "none", BROWN, 2, 0, false, false, "14 8");
  t.rect([mm(7), mm(11), mm(13), mm(73)], "bande_dossier", WHITE,
    BROWN, 2, 0, false, false);
  var branches = parseDeblocage(card.deblocage);
  var present = {};
  (card.choix_chantier || []).forEach(function (c) { present[c] = true; });
  var tabNum = {};
  branches.forEach(function (b) {
    if (CHANTIER_COLORS[b[0]]) tabNum[b[0]] = b[1];
  });
  (card.niveaux_ouverts || []).forEach(function (item) {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      if (!(item.chantier in tabNum)) tabNum[item.chantier] = item.niveau;
    } else if (Array.isArray(item) && item.length === 2) {
      if (!(item[0] in tabNum)) tabNum[item[0]] = item[1];
    }
  });
  // Badge creux = marque des obligatoires, regles 22 nov.
  // 2026, fusion Nicolas 1er janv. 2027, lecture OU.
  var badgeCreux = !!(card.badge_creux || card.obligatoire);
  var tabY = mm(14);
  CHANTIERS.forEach(function (chant) {
    var y = tabY;
    tabY += mm(12);
    var num = tabNum[chant];
    if (present[chant] || num != null) {
      var role = "onglet_" + chant;
      if (badgeCreux && num != null && !present[chant]) {
        t.rect([0, y, mm(11), mm(10)], role, CREAM,
          CHANTIER_COLORS[chant], 8, 6, true, false);
        t.text(mm(11) / 2, y + (mm(10) - 56) / 2 - 6, num, 56,
          role + "_numero", "b", darken(CHANTIER_COLORS[chant]), "middle");
      } else {
        t.rect([0, y, mm(11), mm(10)], role,
          CHANTIER_COLORS[chant], BROWN, 2, 6, true, false);
        if (num != null) {
          t.text(mm(11) / 2, y + (mm(10) - 56) / 2 - 6, num, 56,
            role + "_numero", "b", INK, "middle");
        }
      }
    }
  });
  t.polygon([[mm(5), mm(11)], [mm(20), mm(14)], [mm(20), mm(11)]],
    "pli", CREAM, null, 1, false, false);
  t.line(mm(5), 0, mm(5), mm(11), "pli_ligne_1", "#333333", 2, false);
  t.line(mm(20), mm(14), mm(5), mm(11), "pli_ligne_2", "#333333", 2, false);
  t.line(mm(20), mm(14), mm(20), mm(88), "pli_ligne_3", "#333333", 2, false);
  [61, 61.6, 62.3].forEach(function (rx, i) {
    t.line(mm(rx), 0, mm(rx), mm(88), "ligne_droite_" + i, "#333333", 2, false);
  });
  var age = null;
  branches.forEach(function (b) {
    if (age === null && b[0].toLowerCase().indexOf("âge") === 0) age = b[1];
  });
  if (age !== null) {
    // Oracle Pillow : « Âge N » centre bas de bande, mm 81,
    // remonte dans la rangee vide la plus basse si Finances
    // est occupee, sinon coupe par l'onglet.
    var occupees = {};
    CHANTIERS.forEach(function (chant, i) {
      if (present[chant] || tabNum[chant] != null) occupees[i] = true;
    });
    var derniere = CHANTIERS.length - 1;
    var yAge = mm(81);
    if (occupees[derniere]) {
      var vides = CHANTIERS.map(function (c, i) { return i; })
        .filter(function (i) { return !occupees[i]; });
      if (vides.length) {
        yAge = mm(14) + Math.max.apply(null, vides) * mm(12) +
          (mm(10) - 28) / 2 - 2;
      }
    }
    var txtAge = "Âge " + age;
    var twAge = textWidth(txtAge, "b", 28);
    t.text(mm(13.5) - twAge / 2, yAge, txtAge, 28, "age", "b", INK);
  }
  if (card.tag) {
    t.text(mm(6.5), mm(3), card.points_action, 56, "valeur", "db", RED);
    stamp(t, mm(16.5), mm(6.5), card.tag);
  } else {
    t.text(mm(8), mm(3.5), card.points_action, 64, "valeur", "db", RED);
  }
  if (card.persistant) {
    shieldPostit(t, W_COMP - mm(7), mm(6.5), 8);
  }
  var maxW = W_COMP - mm(3) - mm(8) - mm(3) - mm(22);
  var fit = fitText(card.nom, maxW, 2, 44, "db");
  t.lines.titre = fit.lines;
  var ty = mm(3.5);
  fit.lines.forEach(function (line, i) {
    var lw = textWidth(line, "db", fit.size);
    t.text(mm(22) + (maxW - lw) / 2, ty, line, fit.size,
      "titre_ligne_" + (i + 1), "db", INK);
    ty += fit.size + 2;
  });
  var tx = mm(24), tw = W_COMP - mm(24) - mm(5);
  var rich = t.richLines("texte", card._texte || "", tx, mm(22), tw,
    34, 48, "texte");
  var ySav = Math.max(mm(64), rich.endY + mm(4));
  var fl = wrapText(card._saveur || "", "i", 26, tw);
  if (ySav + Math.max(0, fl.length - 1) * 34 + 26 > H_COMP - mm(4)) {
    ySav = rich.endY + mm(4);
  }
  t.flavorFit("saveur", card._saveur || "", tx, ySav, tw, 26, 34,
    H_COMP - mm(4));
  return t;
}

function drawSwitch(tree, x, y, w, h, color, on, role) {
  tree.rect([x, y, w, h], role, on ? color : "#d8d8d8", BROWN, 2,
    h / 2, true);
  var knobR = h / 2 - 3;
  var kx = on ? x + h / 2 : x + w - h / 2;
  tree.ellipse([kx - knobR, y + h / 2 - knobR, 2 * knobR, 2 * knobR],
    role + "_bouton", WHITE, BROWN, 2, true);
}

function buildProject(card) {
  var t = new Tree(card, W_COMP, H_COMP);
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", CREAM,
    null, 1, 0, false, false);
  var panel = [mm(3), mm(3), W_COMP - mm(6), H_COMP - mm(6)];
  var panneau = t.rect(panel, "panneau", WHITE, null, 1, 12, false, false);
  panneau.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  var colX1 = mm(22);
  var cxCol = (mm(3) + colX1) / 2;
  t.line(colX1, panel[1] + 6, colX1, panel[1] + panel[3] - 6,
    "colonne_ligne", RULE, 2, false);
  valueBox(t, cxCol - mm(5), mm(6), card.points_action);
  var onSet = {};
  (card.choix_chantier || []).forEach(function (c) { onSet[c] = true; });
  var rowY = mm(22);
  CHANTIERS.forEach(function (chant) {
    var cy = rowY + mm(4);
    t.rect([mm(5), cy - mm(2.5), mm(5), mm(5)], "declencheur_" + chant,
      CHANTIER_COLORS[chant], BROWN, 2, 5, true);
    drawSwitch(t, mm(12.5), cy - mm(2.5), mm(8), mm(5),
      CHANTIER_COLORS[chant], !!onSet[chant], "switch_" + chant);
    rowY += mm(8);
  });
  var x0 = mm(24), x1 = W_COMP - mm(6);
  var fit = fitText(card.nom, x1 - x0, 2, 40, "db");
  t.lines.titre = fit.lines;
  var ty = mm(5);
  fit.lines.forEach(function (line, i) {
    t.text(x0, ty, line, fit.size, "titre_ligne_" + (i + 1), "db", INK);
    ty += fit.size + 2;
  });
  var chemin = (card.projet_chemin || []).slice();
  var n = chemin.length;
  var subH = mm(7) + Math.max(0, n - 1) * mm(6.5) + mm(5) + mm(2);
  var sub = [x0, ty + mm(4), x1 - x0, subH];
  t.rect(sub, "sous_taches_boite", JIRA_GREY, RULE, 2, 10, true);
  t.text(sub[0] + mm(3), sub[1] + mm(2), "SOUS-TÂCHES · " + n, 20,
    "sous_taches_libelle", "sb", MUTED);
  chemin.forEach(function (key, j) {
    var ry = sub[1] + mm(7) + j * mm(6.5);
    t.rect([sub[0] + mm(3), ry, mm(5), mm(5)],
      "etape_" + (j + 1) + "_" + key,
      CHANTIER_COLORS[key] || WHITE, INK, 2, 4, true);
    t.line(sub[0] + mm(11), ry + mm(2.5), sub[0] + sub[2] - mm(4),
      ry + mm(2.5), "etape_" + (j + 1) + "_ligne", "#d0d0d0", 3);
  });
  var descW = x1 - x0 - mm(6);
  var dlines = richLayout(richParas(card._texte || ""), "r", 32, 44, descW);
  var descH = Math.max(mm(13), mm(6) + dlines.length * 44 + mm(4));
  var desc = [x0, sub[1] + sub[3] + mm(4), x1 - x0, descH];
  var descBoite = t.rect(desc, "description_boite", WHITE, null, 1, 10, true);
  descBoite.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  t.text(desc[0] + mm(3), desc[1] + mm(2), "DESCRIPTION", 20,
    "description_libelle", "sb", MUTED);
  t.richLines("texte", card._texte || "", desc[0] + mm(3),
    desc[1] + mm(6), descW, 32, 44, "texte");
  if (card._saveur) {
    t.flavorFit("saveur", card._saveur, x0,
      desc[1] + desc[3] + mm(3), x1 - x0, 24, 31, H_COMP - mm(4));
  } else {
    t.lines.saveur = [];
  }
  return t;
}

function buildDepartment(card) {
  var t = new Tree(card, W_COMP, H_COMP);
  var dept = card.departement_type;
  var deptC = CHANTIER_COLORS[dept] || WHITE;
  var tintC = tint(deptC);
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", CREAM,
    null, 1, 0, false, false);
  var rail = [mm(3), mm(3), mm(15), mm(47)];
  var railNode = t.rect(rail, "rail", WHITE, null, 1, 12, false, false);
  railNode.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  var railCx = rail[0] + rail[2] / 2;
  valueBox(t, railCx - mm(5), mm(6), card.points_action);
  t.line(railCx, mm(16), railCx, mm(35), "rail_ligne", INK, 2, false);
  var chips = dept !== "Projets" ? [dept, "Projets"] : ["Projets"];
  chips.forEach(function (c, j) {
    var y0 = mm(20) + j * mm(9);
    t.rect([railCx - mm(6.5), y0, mm(13), mm(7)],
      "gestionnaire_possible_" + c, CHANTIER_COLORS[c], BROWN, 2, 5, true);
  });
  var branches = parseDeblocage(card.deblocage);
  var chantierBranch = null;
  branches.forEach(function (b) {
    if (!chantierBranch && CHANTIER_COLORS[b[0]]) chantierBranch = b;
  });
  if (chantierBranch) {
    var dchant = chantierBranch[0], dniveau = chantierBranch[1];
    if (card.deblocage_dans_boite && chips.indexOf(dchant) !== -1) {
      var j = chips.indexOf(dchant);
      var y0b = mm(20) + j * mm(9);
      t.text(railCx, y0b + (mm(7) - 40) / 2 - 2, dniveau, 40,
        "deblocage_numero", "b", INK, "middle");
    } else {
      t.rect([railCx - mm(5), mm(38), mm(10), mm(10)],
        "deblocage_carre", CHANTIER_COLORS[dchant], BROWN, 2, 6, true);
      t.text(railCx, mm(38) + (mm(10) - 56) / 2 - 6, dniveau, 56,
        "deblocage_numero", "b", INK, "middle");
    }
  }
  var tag = card.tag;
  var nameX1 = W_COMP - mm(4) - (tag ? mm(11) : 0);
  var nameBox = [mm(20), mm(3), nameX1 - mm(20), mm(10)];
  t.rect(nameBox, "nom_boite", deptC, BROWN, 3, 10, true, false);
  var fit = fitText(card.nom, nameBox[2] - mm(6), 1, 34, "db");
  t.lines.titre = fit.lines;
  t.text(mm(23), mm(3) + (mm(10) - fit.size) / 2 - 2, fit.lines[0],
    fit.size, "titre_ligne_1", "db", INK);
  if (tag) {
    t.icon(W_COMP - mm(13), mm(4), mm(8), "tag_logo", "logo:" + tag);
  }
  t.line(rail[0] + rail[2], mm(10.5), mm(20), mm(10.5),
    "connecteur_nom", INK, 3, false);
  t.ellipse([rail[0] + rail[2] - 5, mm(10.5) - 5, 10, 10],
    "connecteur_nom_point", INK, null, 1, false, false);
  var teamY = mm(42);
  t.line(rail[0] + rail[2], teamY, W_COMP - mm(1), teamY,
    "ligne_equipe", INK, 3, false);
  t.polygon([[W_COMP - mm(1), teamY - 6],
    [W_COMP - mm(1), teamY + 6], [W_COMP - mm(1) + 12, teamY]],
    "fleche_equipe", INK, null, 1, false, false);
  t.ellipse([rail[0] + rail[2] - 5, teamY - 5, 10, 10],
    "ligne_equipe_point", INK, null, 1, false, false);
  [mm(26), mm(44)].forEach(function (sx0, i) {
    var slot = [sx0, teamY - mm(6), mm(12), mm(12)];
    t.rect(slot, "emplacement_" + (i + 1), tintC, deptC, 3, 8, true);
    var slotIcon = t.icon(sx0 + mm(2.5), teamY - mm(3.5), mm(7),
      "emplacement_" + (i + 1) + "_icone", "employe");
    slotIcon.opacity = 90 / 255;
  });
  if (card.maturation) {
    var zone = [mm(38), mm(19), mm(18), mm(13)];
    t.rect(zone, "zone_maturation", "none", BROWN, 3, 0, true, true,
      "14 8");
    t.icon(mm(43), mm(21.5), mm(8), "maturation_sablier", "sablier");
  }
  t.line(railCx, mm(50), railCx, mm(56), "coude_action", INK, 3, false);
  t.ellipse([railCx - 5, mm(50) - 5, 10, 10], "coude_action_point",
    INK, null, 1, false, false);
  var act = [mm(3), mm(56), W_COMP - mm(7), mm(10)];
  t.rect(act, "action_boite", tintC, deptC, 4, 12, true, false);
  var lines = wrapText(card._texte || "", "sb", 32, act[2] - mm(8));
  t.lines.texte = lines;
  var ay = act[1] + (act[3] - lines.length * 42) / 2;
  lines.forEach(function (line, i) {
    t.text(act[0] + act[2] / 2, ay, line, 32,
      "texte_ligne_" + (i + 1), "sb", INK, "middle");
    ay += 42;
  });
  if (card._saveur) {
    var fl = wrapText(card._saveur, "i", 24, W_COMP - mm(7));
    if (fl.length > 4) {
      t.warnings.push("saveur département plus de 4 lignes");
    }
    t.lines.saveur = fl;
    var fy = mm(68);
    fl.forEach(function (line, i) {
      t.text(mm(3), fy, line, 24, "saveur_ligne_" + (i + 1), "i", FLAVOR);
      fy += 31;
    });
  } else {
    t.lines.saveur = [];
  }
  var ageBranch = null;
  branches.forEach(function (b) {
    if (ageBranch === null && b[0].toLowerCase().indexOf("âge") === 0) {
      ageBranch = b[1];
    }
  });
  if (ageBranch !== null) {
    var twAge = textWidth(ageBranch, "b", 28);
    t.text(W_COMP - mm(4) - twAge, H_COMP - mm(6), ageBranch, 28,
      "age", "b", INK);
  }
  return t;
}

function buildEmployee(card) {
  var t = new Tree(card, W_EMP, H_EMP);
  var interests = (card.interets && card.interets.length)
    ? card.interets.slice() : ["Neutre"];
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", WHITE,
    null, 1, 0, false, false);
  var n = interests.length, slant = 200;
  if (n === 1) {
    t.rect([0, 0, W_EMP, H_EMP / 2], "banniere_1",
      CHANTIER_COLORS[interests[0]], null, 1, 0, false, false);
  } else if (n === 2) {
    t.polygon([[0, 0], [660, 0], [380, H_EMP / 2], [0, H_EMP / 2]],
      "banniere_1_" + interests[0], CHANTIER_COLORS[interests[0]],
      null, 1, false, false);
    t.polygon([[660, 0], [W_EMP, 0], [W_EMP, H_EMP / 2],
      [380, H_EMP / 2]], "banniere_2_" + interests[1],
      CHANTIER_COLORS[interests[1]], null, 1, false, false);
  } else {
    interests.forEach(function (name, i) {
      var xTop0 = Math.floor(i * W_EMP / n);
      var xTop1 = Math.floor((i + 1) * W_EMP / n);
      var xBot1 = i === n - 1 ? W_EMP : xTop1 - slant;
      t.polygon([[xTop0, 0], [xTop1, 0],
        [xBot1, Math.floor(H_EMP / 2)],
        [xTop0 - slant, Math.floor(H_EMP / 2)]],
        "banniere_" + (i + 1) + "_" + name, CHANTIER_COLORS[name],
        null, 1, false, false);
    });
  }
  for (var gi = 0; gi < 5; gi++) {
    var bande = t.rect([0, H_EMP / 2 - 10 + gi * 2, W_EMP, 10],
      "banniere_transition_" + (gi + 1), WHITE, null, 1, 0, false, false);
    bande.opacity = (26 - gi * 5) / 255;
  }
  t.line(0, H_EMP / 2, W_EMP, H_EMP / 2, "banniere_ligne", WHITE, 3, false);
  var fit = fitText(card.nom, W_EMP - 72, 1, 62, "db");
  t.lines.titre = fit.lines;
  t.text(36, 26, fit.lines[0], fit.size, "titre_ligne_1", "db", INK);
  var ovalW = 236, ovalH = 277;
  var oy = Math.floor((H_EMP - ovalH) / 2);
  var nOvales = parseInt(card.ovales || 1, 10);
  for (var i = 0; i < nOvales; i++) {
    var x = 36 + i * (ovalW + 16);
    var ring = CHANTIER_COLORS[interests[i % n]];
    t.ellipse([x - 6, oy - 6, ovalW + 12, ovalH + 12],
      "ovale_" + (i + 1) + "_anneau", ring, INK, 3, true);
    t.ellipse([x, oy, ovalW, ovalH], "ovale_" + (i + 1), WHITE, INK,
      4, true);
  }
  var dw = textWidth("$", "b", 56);
  var nCout = parseInt(card.cout || 0, 10);
  for (var d = 0; d < nCout; d++) {
    t.text(36 + d * (dw + 14), 428, "$", 56, "cout_dollar_" + (d + 1),
      "b", GREEN_D);
  }
  var chips = (card.traits || []).slice();
  var boxes = chips.length === 2
    ? [[770, 275, 230, 58], [770, 352, 230, 58]]
    : chips.length === 1 ? [[770, 300, 230, 50]] : [];
  chips.forEach(function (trait, j) {
    var box = boxes[j];
    if (!box) {
      t.warnings.push("trait sans boîte prévue : rang " + (j + 1));
      return;
    }
    var fill = CHANTIER_COLORS[interests[j % n]];
    t.rect(box, "trait_" + (j + 1) + "_boite", fill, INK, 3, 16, true);
    var tf = fitText(trait, box[2] - 24, 1, 30, "b");
    t.text(box[0] + box[2] / 2, box[1] + (box[3] - tf.size) / 2 - 2,
      tf.lines[0], tf.size, "trait_" + (j + 1), "b", INK, "middle");
  });
  var tile = chips.length ? [506, 300, 152, 190] : [640, 300, 190, 190];
  var tileNode = t.rect(tile, "passif_tuile", WHITE, null, 1, 16, true);
  tileNode.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  if (card.passif) {
    t.icon(tile[0] + tile[2] / 2 - 75, tile[1] + 18, 150,
      "passif_icone", "passif:" + card.passif);
  }
  var barC = n > 1 ? CHANTIER_COLORS[interests[1]]
    : CHANTIER_COLORS[interests[0]];
  t.rect([tile[0] + 30, tile[1] + tile[3] - 26, tile[2] - 60, 10],
    "passif_barre", barC, null, 1, 5, true);
  var deb = String(card.deblocage == null ? "" : card.deblocage);
  if (deb) {
    var twDeb = textWidth(deb, "b", 26);
    t.text(W_EMP - 34 - twDeb, H_EMP - 40, deb, 26, "age",
      "b", INK);
  }
  t.lines.texte = [];
  t.lines.saveur = [];
  return t;
}

function buildType(card) {
  var t = new Tree(card, W_TYPE, H_TYPE);
  var stats = card.stats_depart || {};
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", "#f2efe8",
    null, 1, 0, false, false);
  t.rect([0, 0, W_TYPE, mm(11)], "entete", INK, null, 1, 0, false, false);
  t.text(mm(4), mm(1.5), card.nom, 54, "titre_ligne_1", "db", WHITE);
  t.lines.titre = [card.nom];
  var porte = card.porte || {};
  var pname = porte.caracteristique;
  var pseuil = porte.minimum;
  var pcolor = CARAC_COLORS[pname] || INK;
  var ptxt = "≥ " + pseuil;
  var pw = textWidth(ptxt, "dvb", 26);
  var px1 = W_TYPE - mm(4);
  var px0 = px1 - (pw + 62 + 16);
  var py0 = mm(2.5);
  t.rect([px0, py0, px1 - px0, mm(6.5)], "porte_boite", "#3a2f24",
    pcolor, 3, 10, true);
  if (pname) {
    t.icon(px0 + 8, py0 + 6, mm(4.5), "porte_logo", "logo:" + pname);
  }
  t.text(px0 + 62, py0 + mm(1.4), ptxt, 26, "porte_seuil", "dvb", WHITE);
  var ay = mm(12.5);
  var acc = t.wrapped("saveur", card._saveur || "", mm(4), ay,
    W_TYPE - mm(8), 22, 28, "saveur");
  ay = ay + acc.lines.length * 28;
  var ruleLines = wrapText(card._texte || "", "r", 26, W_TYPE - mm(16));
  var by0 = ay + mm(1);
  var bannerH = mm(12);
  var tileH = mm(10), gap = mm(1.5);
  var segY1 = H_TYPE - mm(2.5);
  var by1 = by0 + bannerH;
  var ty0 = by1 + mm(2);
  var segY0 = ty0 + 2 * tileH + gap + mm(2);
  if (segY1 - segY0 < mm(4)) {
    bannerH = Math.min(mm(12), ruleLines.length * 34 + mm(4));
    by1 = by0 + bannerH;
    ty0 = by1 + mm(2);
    segY0 = ty0 + 2 * tileH + gap + mm(2);
  }
  if (segY1 - segY0 < mm(4)) {
    tileH = mm(9);
    segY0 = ty0 + 2 * tileH + gap + mm(2);
  }
  var regleBoite = t.rect([mm(4), by0, W_TYPE - mm(8), bannerH],
    "regle_boite", WHITE, null, 1, 10, true);
  regleBoite.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  t.rect([mm(4), by0 + 6, 8, bannerH - 12], "regle_barre", pcolor,
    null, 1, 0, false, false);
  t.lines.texte = ruleLines;
  var ry = by0 + mm(1.5);
  ruleLines.forEach(function (line, i) {
    t.text(mm(8.5), ry, line, 26, "texte_ligne_" + (i + 1), "r", INK);
    ry += 34;
  });
  if (ry - 34 + 26 > by0 + bannerH) {
    t.warnings.push("texte : règle plus haute que sa bannière");
  }
  var tx0 = mm(4), tx1 = W_TYPE - mm(4);
  var tileW = (tx1 - tx0 - 2 * gap) / 3;
  for (var row = 0; row < 2; row++) {
    for (var col = 0; col < 3; col++) {
      var i = row * 3 + col;
      var name = CARAC_NAMES[i];
      var present = Object.prototype.hasOwnProperty.call(stats, name);
      var val = stats[name];
      var color = CARAC_COLORS[name];
      var x0 = tx0 + col * (tileW + gap);
      var y0 = ty0 + row * (tileH + gap);
      var box = [x0, y0, tileW, tileH];
      /* Tuile oracle : blanche avec ombre, valeur ou tiret. Une
         stat absente se rend comme un zéro sur la face, comme le
         générateur d'impression ; le manifeste garde la
         distinction absente contre zéro. */
      var tuile = t.rect(box, "stat_" + name + "_tuile", WHITE, null,
        1, 10, true);
      tuile.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
      t.icon(x0 + 10, y0 + 8, tileH * 0.42, "stat_" + name + "_logo",
        "logo:" + name, val ? null : "#b5b0a4");
      var txt = val ? String(val) : String.fromCharCode(8211);
      t.text(x0 + tileH * 0.42 + 20, y0 + 6, txt, 46,
        "stat_" + name + "_valeur", "db", val ? INK : "#9a9a9a");
      t.text(x0 + 10, y0 + tileH - 40, name, 20,
        "stat_" + name + "_nom", "sb", val ? MUTED : "#b5b0a4");
      if (present && val) {
        var bw = (tileW - 20) * val / 4;
        t.rect([x0 + 10, y0 + tileH - 9, bw, 5],
          "stat_" + name + "_barre", color, null, 1, 3, true);
      }
    }
  }
  var segX0 = mm(4), segX1 = W_TYPE - mm(4);
  var segW = (segX1 - segX0) / 3;
  t.rect([segX0, segY0, segX1 - segX0, segY1 - segY0],
    "piste_boite", WHITE, INK, 2, 12, true, false);
  (card.piste || []).forEach(function (item, i) {
    var label = item.moment;
    var nEcl = parseInt(item.eclairs || 0, 10);
    var x0 = segX0 + i * segW;
    var active = label === "Été";
    if (active) {
      t.rect([x0 + 2, segY0 + 2, segW - 4, segY1 - segY0 - 4],
        "piste_active", GREEN_SEGMENT, null, 1, 10, true, false);
    }
    var txtC = active ? WHITE : INK;
    var total = nEcl * 32 + Math.max(0, nEcl - 1) * 4 + 4 +
      textWidth(label, "b", 24);
    var cx = x0 + (segW - total) / 2;
    for (var j = 0; j < nEcl; j++) {
      t.icon(cx, segY0 + 8, 32, "piste_" + label + "_eclair_" + (j + 1),
        "eclair", txtC);
      cx += 36;
    }
    t.text(cx, segY0 + 12, label, 24, "piste_" + label, "b", txtC);
    if (i) {
      t.line(x0, segY0 + 6, x0, segY1 - 6, "piste_separateur_" + i,
        RULE, 2, false);
    }
  });
  return t;
}

var BUILDERS = {
  evenement: buildEvent,
  projet: buildProject,
  departement: buildDepartment,
  employe: buildEmployee,
  type: buildType
};

function buildTree(card) {
  var builder = BUILDERS[card.forme];
  if (!builder) throw new Error("forme inconnue : " + card.forme);
  var tree = builder(card);
  /* Débordement hors carte : signalé, jamais tronqué. */
  tree.nodes.forEach(function (node) {
    if (node.kind !== "text" || !node.safe) return;
    var b = node.box_px;
    if (b[0] < -1 || b[1] < -1 ||
        b[0] + b[2] > tree.w_px + 1 || b[1] + b[3] > tree.h_px + 1) {
      tree.warnings.push("texte hors carte : " + node.role);
    }
  });
  return tree.toDict();
}

/* ------------------------------------------------------------------ */
/* Icônes génériques dessinées en code, boîte 100 sur 100.            */
/* Aucun fichier externe, aucun pictogramme repris d'ailleurs :       */
/* formes simples, lisibles en petit, couleur de la caractéristique.  */
/* ------------------------------------------------------------------ */
function iconInner(icon, color) {
  var c = color || "#333333";
  if (icon.indexOf("logo:") === 0) {
    var name = icon.slice(5);
    c = color || CARAC_COLORS[name] || "#333333";
    switch (name) {
      case "Social":
        return '<circle cx="35" cy="34" r="15" fill="' + c + '"/>' +
          '<circle cx="67" cy="34" r="15" fill="' + c + '" opacity="0.55"/>' +
          '<path d="M12 86 Q12 58 35 58 Q58 58 58 86 Z" fill="' + c + '"/>' +
          '<path d="M46 86 Q48 62 67 60 Q88 62 88 86 Z" fill="' + c +
          '" opacity="0.55"/>';
      case "Environnemental":
        return '<path d="M82 14 Q30 18 18 62 Q14 80 20 88 Q30 84 44 80 ' +
          'Q84 66 82 14 Z" fill="' + c + '"/>' +
          '<path d="M24 84 Q44 52 76 24" fill="none" stroke="#ffffff" ' +
          'stroke-width="5" stroke-linecap="round"/>';
      case "Gouvernance":
        return '<polygon points="50,10 90,34 10,34" fill="' + c + '"/>' +
          '<rect x="16" y="42" width="10" height="34" fill="' + c + '"/>' +
          '<rect x="45" y="42" width="10" height="34" fill="' + c + '"/>' +
          '<rect x="74" y="42" width="10" height="34" fill="' + c + '"/>' +
          '<rect x="10" y="82" width="80" height="8" fill="' + c + '"/>';
      case "Légal":
        return '<rect x="47" y="12" width="6" height="62" fill="' + c + '"/>' +
          '<rect x="14" y="20" width="72" height="6" fill="' + c + '"/>' +
          '<path d="M20 26 L8 52 L32 52 Z" fill="none" stroke="' + c +
          '" stroke-width="5"/>' +
          '<path d="M80 26 L68 52 L92 52 Z" fill="none" stroke="' + c +
          '" stroke-width="5"/>' +
          '<path d="M4 52 Q20 64 36 52 Z" fill="' + c + '"/>' +
          '<path d="M64 52 Q80 64 96 52 Z" fill="' + c + '"/>' +
          '<rect x="32" y="80" width="36" height="8" fill="' + c + '"/>';
      case "Criminel":
        return '<path d="M8 38 Q50 16 92 38 Q92 66 66 74 Q50 66 34 74 ' +
          'Q8 66 8 38 Z" fill="' + c + '"/>' +
          '<ellipse cx="32" cy="48" rx="10" ry="7" fill="#ffffff"/>' +
          '<ellipse cx="68" cy="48" rx="10" ry="7" fill="#ffffff"/>';
      case "Performance":
        return '<rect x="14" y="58" width="16" height="30" fill="' + c +
          '" opacity="0.45"/>' +
          '<rect x="42" y="42" width="16" height="46" fill="' + c +
          '" opacity="0.7"/>' +
          '<rect x="70" y="24" width="16" height="64" fill="' + c + '"/>' +
          '<polyline points="14,50 48,34 84,14" fill="none" stroke="' +
          c + '" stroke-width="6" stroke-linecap="round"/>';
      default:
        return '<polygon points="50,8 92,50 50,92 8,50" fill="none" ' +
          'stroke="' + c + '" stroke-width="7"/>';
    }
  }
  if (icon === "eclair") {
    return '<polygon points="56,4 18,56 42,56 34,96 82,40 54,40" fill="' +
      c + '"/>';
  }
  if (icon === "employe") {
    return '<circle cx="50" cy="30" r="18" fill="' + c + '"/>' +
      '<path d="M14 92 Q14 56 50 56 Q86 56 86 92 Z" fill="' + c + '"/>';
  }
  if (icon === "sablier") {
    return '<path d="M19 0 H81 M19 100 H81" fill="none" ' +
      'stroke="#5d4634" stroke-width="4"/>' +
      '<polygon points="19,0 81,0 50,50" fill="none" ' +
      'stroke="#5d4634" stroke-width="4"/>' +
      '<polygon points="19,100 81,100 50,50" fill="none" ' +
      'stroke="#5d4634" stroke-width="4"/>' +
      '<polygon points="34,37 66,37 50,47" fill="#b98a2f"/>' +
      '<polygon points="31,97 69,97 50,70" fill="#b98a2f"/>' +
      '<path d="M50 53 V64" stroke="#b98a2f" stroke-width="3"/>';
  }
  if (icon.indexOf("passif:") === 0) {
    var kind = icon.slice(7);
    c = color || INK;
    switch (kind) {
      case "ap":
        return '<circle cx="50" cy="50" r="40" fill="none" stroke="' + c +
          '" stroke-width="8"/>' +
          '<path d="M50 28 V72 M28 50 H72" stroke="' + c +
          '" stroke-width="10" stroke-linecap="round"/>';
      case "ep":
        return '<polygon points="56,4 18,56 42,56 34,96 82,40 54,40" ' +
          'fill="' + c + '"/>' +
          '<circle cx="50" cy="50" r="46" fill="none" stroke="' + c +
          '" stroke-width="6" opacity="0.5"/>';
      case "activer":
        return '<rect x="8" y="32" width="84" height="36" rx="18" ' +
          'fill="none" stroke="' + c + '" stroke-width="8"/>' +
          '<circle cx="70" cy="50" r="13" fill="' + c + '"/>';
      case "bureau":
        return '<rect x="14" y="14" width="52" height="72" fill="none" ' +
          'stroke="' + c + '" stroke-width="8"/>' +
          '<rect x="26" y="28" width="12" height="12" fill="' + c + '"/>' +
          '<rect x="46" y="28" width="12" height="12" fill="' + c + '"/>' +
          '<rect x="26" y="50" width="12" height="12" fill="' + c + '"/>' +
          '<rect x="46" y="50" width="12" height="12" fill="' + c + '"/>' +
          '<path d="M66 86 L92 86 L92 44 L66 44" fill="none" stroke="' +
          c + '" stroke-width="8"/>';
      default:
        return '<circle cx="50" cy="50" r="36" fill="none" stroke="' + c +
          '" stroke-width="8"/>';
    }
  }
  return "";
}

/* ------------------------------------------------------------------ */
/* Assets injectés au runtime par le chargeur du plugin.              */
/* setAssets({ icons: { cle: contenu interne SVG, viewBox 100 } })    */
/* ou null pour revenir aux formes génériques de repli. Les clés      */
/* sont les valeurs node.icon : logo:<caractéristique>, eclair,       */
/* employe, sablier, passif:<genre>. Le contenu peut être déjà        */
/* coloré ou utiliser currentColor, la couleur du noeud est posée     */
/* sur le groupe. Aucun asset n'est codé en dur ici.                  */
/* ------------------------------------------------------------------ */
var ASSETS = null;
function setAssets(assets) {
  ASSETS = assets && assets.icons ? { icons: assets.icons } : null;
}
function assetsState() {
  var keys = ASSETS ? Object.keys(ASSETS.icons).sort() : [];
  return { icons: keys.length, keys: keys };
}
function iconColor(node) {
  if (node.color) return node.color;
  if (node.icon.indexOf("logo:") === 0) {
    return CARAC_COLORS[node.icon.slice(5)] || "#333333";
  }
  if (node.icon.indexOf("passif:") === 0) return "#222222";
  if (node.icon === "sablier") return BROWN;
  return "#333333";
}

/* ------------------------------------------------------------------ */
/* SVG depuis l'arbre, sans décision de mise en page.                 */
/* ------------------------------------------------------------------ */
var FONT_WEIGHT = { r: 400, m: 500, sb: 600, b: 700, db: 700, i: 400,
  dvb: 700 };
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function f2(v) { return Number(v).toFixed(2); }

/* Ligne de base : y_px est le haut de l'ascender, comme l'ancre
   haute du générateur d'impression. En SVG, on pose la ligne de
   base alphabétique à y plus l'ascender de la police, mesuré par
   style : ceil(1,069 fois la taille) en Noto, ceil(0,928 fois la
   taille) en DejaVu. Vérifié au raster, écart d'encre au plus 1 px
   de 20 à 62 px, là où dominant-baseline hanging décalait de 5 à
   14 px. */
function textBaselineY(node) {
  var ratio = node.style === "dvb" ? 0.928 : 1.069;
  return node.y_px + Math.ceil(ratio * node.size_px);
}

function nodeSvg(node) {
  var b = node.box_px, x = b[0], y = b[1], w = b[2], h = b[3];
  var role = esc(node.role);
  var out = "";
  switch (node.kind) {
    case "rect": {
      var dash = node.dash
        ? ' stroke-dasharray="' + esc(node.dash) + '"' : "";
      if (node.shadow) {
        out += '<rect data-role="' + role + '_ombre" x="' +
          f2(x + node.shadow.dx) + '" y="' + f2(y + node.shadow.dy) +
          '" width="' + f2(w) + '" height="' + f2(h) + '" rx="' +
          (node.radius || 0) + '" fill="' + node.shadow.color +
          '" filter="url(#cm-flou-' + node.shadow.blur + ')"/>';
      }
      /* Boîte inclusive du générateur d'impression : le remplissage
         couvre w plus 1 pixels et le contour est intérieur, là où
         le trait SVG est centré. On rentre donc le trait de sa
         moitié dans la boîte inclusive. */
      var sw = node.stroke ? (node.stroke_width || 1) : 0;
      out += '<rect data-role="' + role + '" x="' + f2(x + sw / 2) +
        '" y="' + f2(y + sw / 2) + '" width="' + f2(w + 1 - sw) +
        '" height="' + f2(h + 1 - sw) + '" rx="' +
        Math.max(0, (node.radius || 0) - sw / 2) + '" fill="' +
        (node.fill || "none") + '" stroke="' + (node.stroke || "none") +
        '" stroke-width="' + (node.stroke_width || 1) + '"' + dash + "/>";
      break;
    }
    case "ellipse": {
      var edash = node.dash
        ? ' stroke-dasharray="' + esc(node.dash) + '"' : "";
      var esw = node.stroke ? (node.stroke_width || 1) : 0;
      out = '<ellipse data-role="' + role + '" cx="' +
        f2(x + (w + 1) / 2) + '" cy="' + f2(y + (h + 1) / 2) +
        '" rx="' + f2((w + 1 - esw) / 2) + '" ry="' +
        f2((h + 1 - esw) / 2) + '" fill="' + (node.fill || "none") +
        '" stroke="' +
        (node.stroke || "none") + '" stroke-width="' +
        (node.stroke_width || 1) + '"' + edash + "/>";
      break;
    }
    case "line": {
      var p = node.points_px;
      var lw = node.stroke_width || 1;
      if (p[0][0] === p[1][0] || p[0][1] === p[1][1]) {
        /* Ligne axiale : le générateur couvre x à x plus largeur
           moins 1, extrémités incluses. Un rectangle le reproduit,
           un trait SVG centré décalerait d'un pixel. */
        var lx = Math.min(p[0][0], p[1][0]);
        var ly = Math.min(p[0][1], p[1][1]);
        var lwid = Math.abs(p[1][0] - p[0][0]) + lw;
        var lhei = Math.abs(p[1][1] - p[0][1]) + lw;
        if (p[0][0] === p[1][0]) lhei = Math.abs(p[1][1] - p[0][1]) + 1;
        else lwid = Math.abs(p[1][0] - p[0][0]) + 1;
        out = '<rect data-role="' + role + '" x="' + f2(lx) + '" y="' +
          f2(ly) + '" width="' + f2(lwid) + '" height="' + f2(lhei) +
          '" fill="' + node.stroke + '"/>';
      } else {
        out = '<line data-role="' + role + '" x1="' + f2(p[0][0]) +
          '" y1="' + f2(p[0][1]) + '" x2="' + f2(p[1][0]) + '" y2="' +
          f2(p[1][1]) + '" stroke="' + node.stroke +
          '" stroke-width="' + lw + '"/>';
      }
      break;
    }
    case "polygon": {
      var pts = node.points_px.map(function (q) {
        return f2(q[0]) + "," + f2(q[1]);
      }).join(" ");
      out = '<polygon data-role="' + role + '" points="' + pts +
        '" fill="' + (node.fill || "none") + '" stroke="' +
        (node.stroke || "none") + '" stroke-width="' +
        (node.stroke_width || 1) + '"/>';
      break;
    }
    case "text": {
      var family = node.style === "dvb" ? "DejaVu Sans"
        : node.style === "db" ? "Noto Sans Display" : "Noto Sans";
      var italic = node.style === "i" ? ' font-style="italic"' : "";
      out = '<text data-role="' + role + '" x="' + f2(node.x_px) +
        '" y="' + f2(textBaselineY(node)) + '" font-family="' + family +
        '" font-size="' + node.size_px + '" font-weight="' +
        (FONT_WEIGHT[node.style] || 400) + '"' + italic + ' fill="' +
        node.color + '" text-anchor="' + node.anchor + '">' +
        esc(node.text) + "</text>";
      break;
    }
    case "icon": {
      var asset = ASSETS && ASSETS.icons[node.icon];
      var inner = asset != null ? String(asset)
        : iconInner(node.icon, node.color);
      out = '<g data-role="' + role + '" color="' +
        esc(iconColor(node)) + '" transform="translate(' +
        f2(x) + " " + f2(y) + ") scale(" + (w / 100).toFixed(6) + " " +
        (h / 100).toFixed(6) + ')">' + inner + "</g>";
      break;
    }
    default:
      return "";
  }
  if (node.opacity != null || node.rotate) {
    var attrs = "";
    if (node.opacity != null) {
      attrs += ' opacity="' + Number(node.opacity).toFixed(4) + '"';
    }
    if (node.rotate) {
      var rcx = node.rotate_cx != null ? node.rotate_cx : x + w / 2;
      var rcy = node.rotate_cy != null ? node.rotate_cy : y + h / 2;
      attrs += ' transform="rotate(' + node.rotate + " " + f2(rcx) +
        " " + f2(rcy) + ')"';
    }
    out = "<g" + attrs + ">" + out + "</g>";
  }
  return out;
}

function treeSvg(tree, cssWidth) {
  var wPx = tree.taille_px ? tree.taille_px[0] : tree.w_px;
  var hPx = tree.taille_px ? tree.taille_px[1] : tree.h_px;
  var nodes = tree.nodes || tree.noeuds || [];
  var style = cssWidth
    ? ' style="width:' + cssWidth + 'px;height:auto;display:block"' : "";
  var label = tree.id == null ? "" : tree.id;
  var body = nodes.map(nodeSvg).join("\n");
  var defs = "<defs>" +
    [5, 8].map(function (blur) {
      return '<filter id="cm-flou-' + blur + '" x="-30%" y="-30%" ' +
        'width="160%" height="160%"><feGaussianBlur stdDeviation="' +
        blur + '"/></filter>';
    }).join("") + "</defs>";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    wPx + " " + hPx + '" width="' + wPx + '" height="' + hPx + '"' +
    style + ' role="img" aria-label="' + esc(label) + '">' + defs +
    body + "</svg>";
}

/* ------------------------------------------------------------------ */
/* Validation : le manifeste et la face doivent rester fidèles à la    */
/* source. Rejette notamment les mutations connues.                   */
/* ------------------------------------------------------------------ */
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) {
    return "[" + v.map(stableStringify).join(",") + "]";
  }
  var keys = Object.keys(v).sort();
  return "{" + keys.map(function (k) {
    return JSON.stringify(k) + ":" + stableStringify(v[k]);
  }).join(",") + "}";
}

function validateManifest(card, man, tree) {
  var errors = [];
  var expected = buildManifest(card);
  if (stableStringify(man) !== stableStringify(expected)) {
    errors.push("manifeste différent de la source");
  }
  var nodes = (tree && (tree.nodes || tree.noeuds)) || [];
  var texts = nodes.filter(function (n) { return n.kind === "text"; })
    .map(function (n) { return n.text; });
  var joined = texts.join(" ");
  if (/\bObligatoire\b/.test(joined)) {
    errors.push("mot Obligatoire sur la face");
  }
  nodes.forEach(function (node) {
    ["compteur_questions", "statut_face", "bouton_face",
     "interface_face"].forEach(function (bad) {
      if (node.role.indexOf(bad) !== -1) {
        errors.push("élément d'interface sur la face : " + node.role);
      }
    });
  });
  if (card.forme === "type") {
    var stats = card.stats_depart || {};
    CARAC_NAMES.forEach(function (name) {
      if (!Object.prototype.hasOwnProperty.call(stats, name) &&
          man && man.face && man.face.stats_presentes &&
          man.face.stats_presentes[name] === 0) {
        errors.push("stat absente transformée en zéro : " + name);
      }
    });
  }
  if ((card.badge_creux || card.obligatoire) && man && man.face &&
      !man.face.badge_creux) {
    errors.push("badge creux transformé en carré plein");
  }
  if (!expected.face.maturation) {
    if (man && man.face && man.face.maturation) {
      errors.push("maturation réactivée alors que le manifeste dit false");
    }
    var hasZone = nodes.some(function (n) {
      return n.role === "zone_maturation" ||
        n.role === "maturation_sablier";
    });
    if (hasZone) {
      errors.push("zone de maturation sur la face alors que le " +
        "manifeste dit false");
    }
  }
  return errors;
}

module.exports = {
  parseNote: parseNote,
  buildManifest: buildManifest,
  buildTree: buildTree,
  treeSvg: treeSvg,
  validateManifest: validateManifest,
  parseDeblocage: parseDeblocage,
  openQuestions: openQuestions,
  CHANTIERS: CHANTIERS,
  FORMES: FORMES,
  CHANTIER_COLORS: CHANTIER_COLORS,
  CARAC_NAMES: CARAC_NAMES,
  CARAC_COLORS: CARAC_COLORS,
  textWidth: textWidth,
  iconInner: iconInner,
  setAssets: setAssets,
  assetsState: assetsState
};
