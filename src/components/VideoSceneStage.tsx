import {
  VIDEO_GUIDE_SCENES,
  VIDEO_TOTAL_DURATION_SEC,
  type VideoGuideScene,
  type VideoSceneId,
} from "@/data/fobtGuide";

interface VideoSceneStageProps {
  currentTime: number;
  activeScene: VideoGuideScene;
}

const CROSSFADE_SEC = 0.85;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function segmentProgress(progress: number, start: number, end: number): number {
  if (end <= start) {
    return progress >= end ? 1 : 0;
  }
  return clamp01((progress - start) / (end - start));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function getSceneBlend(scene: VideoGuideScene, timeSec: number) {
  const duration = Math.max(1, scene.endSec - scene.startSec);
  const localProgress = clamp01((timeSec - scene.startSec) / duration);
  const isFirst = scene.startSec === 0;
  const isLast = scene.endSec >= VIDEO_TOTAL_DURATION_SEC;

  const halfFade = CROSSFADE_SEC / 2;
  const fadeIn = isFirst
    ? 1
    : easeInOutCubic((timeSec - (scene.startSec - halfFade)) / CROSSFADE_SEC);
  const fadeOut = isLast
    ? 1
    : 1 - easeInOutCubic((timeSec - (scene.endSec - halfFade)) / CROSSFADE_SEC);

  const opacity = clamp01(Math.min(fadeIn, fadeOut));
  const enterOffset = isFirst ? 0 : (1 - fadeIn) * 20;
  const exitOffset = isLast ? 0 : (1 - fadeOut) * -20;

  return {
    opacity,
    translateX: enterOffset + exitOffset,
    progress: localProgress,
  };
}

interface SceneRenderProps {
  p: number;
  time: number;
}

function IntroScene({ p, time }: SceneRenderProps) {
  const bagIn = easeOutCubic(segmentProgress(p, 0.02, 0.28));
  const tubeIn = easeOutCubic(segmentProgress(p, 0.14, 0.42));
  const paperIn = easeOutCubic(segmentProgress(p, 0.26, 0.54));
  const badgeIn = easeOutCubic(segmentProgress(p, 0.48, 0.72));

  const floatA = Math.sin(time * 1.6) * 4;
  const floatB = Math.sin(time * 1.6 + 1.2) * 4.5;
  const floatC = Math.sin(time * 1.6 + 2.4) * 4;

  return (
    <g>
      {/* Sealed bag card */}
      <g
        opacity={bagIn}
        transform={`translate(0, ${(1 - bagIn) * 24 + floatA})`}
      >
        <rect
          x="74"
          y="78"
          width="142"
          height="168"
          rx="14"
          fill="#ffffff"
          stroke="#0f6c74"
          strokeWidth="2.5"
        />
        <line
          x1="86"
          y1="106"
          x2="204"
          y2="106"
          stroke="#0f6c74"
          strokeWidth="2.5"
          strokeDasharray="5 4"
        />
        <rect x="104" y="132" width="82" height="10" rx="5" fill="#cde8e5" />
        <rect x="114" y="152" width="62" height="8" rx="4" fill="#e1f1ef" />
        <text x="145" y="218" textAnchor="middle" fill="#16464f" fontSize="14" fontWeight="700">
          שקית אטומה
        </text>
      </g>

      {/* Center FIT tube */}
      <g
        opacity={tubeIn}
        transform={`translate(0, ${(1 - tubeIn) * 28 + floatB})`}
      >
        <rect
          x="292"
          y="96"
          width="56"
          height="148"
          rx="20"
          fill="#ffffff"
          stroke="#0f6c74"
          strokeWidth="3"
        />
        <path
          d="M296 172 H344 V224 A16 16 0 0 1 328 240 H312 A16 16 0 0 1 296 224 Z"
          fill="#70c5be"
          opacity="0.72"
        />
        <rect x="284" y="64" width="72" height="36" rx="10" fill="#0f6c74" />
        <rect x="296" y="72" width="48" height="6" rx="3" fill="#7dd0c8" opacity="0.7" />
        <rect
          x="303"
          y="122"
          width="34"
          height="44"
          rx="4"
          fill="#f1f8f7"
          stroke="#b6dad6"
          strokeWidth="1.5"
        />
        <line x1="309" y1="134" x2="331" y2="134" stroke="#0f6c74" strokeWidth="2" strokeLinecap="round" />
        <line x1="309" y1="145" x2="327" y2="145" stroke="#5b8a91" strokeWidth="2" strokeLinecap="round" />
        <line x1="309" y1="156" x2="329" y2="156" stroke="#5b8a91" strokeWidth="2" strokeLinecap="round" />
        <text x="320" y="274" textAnchor="middle" fill="#16464f" fontSize="15" fontWeight="700">
          מבחנת FIT
        </text>
      </g>

      {/* Collection paper */}
      <g
        opacity={paperIn}
        transform={`translate(0, ${(1 - paperIn) * 24 + floatC})`}
      >
        <rect
          x="426"
          y="96"
          width="142"
          height="136"
          rx="14"
          fill="#ffffff"
          stroke="#2f856d"
          strokeWidth="2.5"
        />
        <rect x="448" y="120" width="98" height="58" rx="8" fill="#ebf7f2" stroke="#9ad1be" strokeWidth="1.5" />
        <circle cx="497" cy="149" r="14" fill="#2f856d" opacity="0.18" />
        <path
          d="M490 149 L495 154 L505 143"
          fill="none"
          stroke="#2f856d"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="497" y="208" textAnchor="middle" fill="#16464f" fontSize="14" fontWeight="700">
          נייר איסוף יבש
        </text>
      </g>

      {/* Bottom gentle pill */}
      <g opacity={badgeIn} transform={`translate(185, ${284 + (1 - badgeIn) * 10})`}>
        <rect width="270" height="28" rx="14" fill="#ffffff" stroke="#b5dad5" strokeWidth="1.5" />
        <text x="135" y="18" textAnchor="middle" fill="#16575f" fontSize="12.5" fontWeight="600">
          ללא צום · ללא שינוי תזונה · 5 דקות בבית
        </text>
      </g>
    </g>
  );
}

function LabelScene({ p }: SceneRenderProps) {
  const line1 = easeInOutCubic(segmentProgress(p, 0.1, 0.36));
  const line2 = easeInOutCubic(segmentProgress(p, 0.34, 0.58));
  const line3 = easeInOutCubic(segmentProgress(p, 0.56, 0.78));
  const validBadge = easeOutCubic(segmentProgress(p, 0.72, 0.92));

  // Pen indicator moving cleanly across the 3 fields
  const penY = line2 === 0 ? 74 : line3 === 0 ? 118 : 162;
  const activeRatio = line2 === 0 ? line1 : line3 === 0 ? line2 : line3;
  const penX = line2 === 0 ? 206 - activeRatio * 118 : line3 === 0 ? 192 - activeRatio * 98 : 186 - activeRatio * 84;
  const penVisible = p > 0.1 && p < 0.8 ? 1 : 0;

  return (
    <g>
      {/* Tube on the right */}
      <g transform="translate(445, 52)">
        <rect x="14" y="42" width="60" height="168" rx="22" fill="#ffffff" stroke="#0f6c74" strokeWidth="3" />
        <rect x="6" y="10" width="76" height="38" rx="10" fill="#0f6c74" />
        <rect x="24" y="76" width="40" height="80" rx="6" fill="#e9f6f4" stroke="#0f6c74" strokeWidth="1.8" />
        <g opacity={validBadge} transform={`translate(0, ${(1 - validBadge) * 6})`}>
          <rect x="24" y="168" width="40" height="24" rx="5" fill="#d8efe8" stroke="#2f856d" strokeWidth="1.2" />
          <text x="44" y="184" textAnchor="middle" fill="#1d6a54" fontSize="10.5" fontWeight="700">
            בתוקף ✓
          </text>
        </g>
      </g>

      {/* Enlarged label card being smoothly filled */}
      <g transform="translate(86, 62)">
        <rect width="308" height="192" rx="16" fill="#ffffff" stroke="#0f6c74" strokeWidth="2.5" />
        <rect width="308" height="42" rx="16" fill="#0f6c74" />
        <rect y="26" width="308" height="16" fill="#0f6c74" />
        <text x="154" y="27" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="700">
          מדבקת פרטים אישיים
        </text>

        {/* Name row */}
        <text x="282" y="76" textAnchor="end" fill="#46656c" fontSize="13" fontWeight="600">
          שם מלא:
        </text>
        <line x1="34" y1="80" x2="212" y2="80" stroke="#d5e5e7" strokeWidth="2" />
        <line
          x1="206"
          y1="74"
          x2={206 - line1 * 118}
          y2="74"
          stroke="#0f6c74"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity={line1 > 0.01 ? 1 : 0}
        />

        {/* ID row */}
        <text x="282" y="120" textAnchor="end" fill="#46656c" fontSize="13" fontWeight="600">
          תעודת זהות:
        </text>
        <line x1="34" y1="124" x2="198" y2="124" stroke="#d5e5e7" strokeWidth="2" />
        <line
          x1="192"
          y1="118"
          x2={192 - line2 * 98}
          y2="118"
          stroke="#0f6c74"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity={line2 > 0.01 ? 1 : 0}
        />

        {/* Date row */}
        <text x="282" y="164" textAnchor="end" fill="#46656c" fontSize="13" fontWeight="600">
          תאריך איסוף:
        </text>
        <line x1="34" y1="168" x2="192" y2="168" stroke="#d5e5e7" strokeWidth="2" />
        <line
          x1="186"
          y1="162"
          x2={186 - line3 * 84}
          y2="162"
          stroke="#2f856d"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity={line3 > 0.01 ? 1 : 0}
        />

        {/* Smooth moving writing dot */}
        <circle cx={penX} cy={penY} r="4.5" fill="#2f856d" opacity={penVisible * 0.85} />
      </g>

      <line x1="394" y1="158" x2="468" y2="158" stroke="#0f6c74" strokeWidth="2" strokeDasharray="6 5" />
    </g>
  );
}

function SheetScene({ p, time }: SceneRenderProps) {
  const drop = easeOutCubic(segmentProgress(p, 0.08, 0.52));
  const checkIn = easeOutCubic(segmentProgress(p, 0.5, 0.72));
  const badgeIn = easeOutCubic(segmentProgress(p, 0.25, 0.5));
  const waterWave = Math.sin(time * 2.1) * 3;

  return (
    <g>
      {/* Clean schematic toilet rim */}
      <ellipse cx="320" cy="192" rx="146" ry="86" fill="#ffffff" stroke="#8ab5ba" strokeWidth="4" />
      <ellipse cx="320" cy="196" rx="108" ry="60" fill="#e1f1f4" stroke="#9ec4c9" strokeWidth="2.5" />
      {/* Gentle shimmering water below */}
      <ellipse cx={320 + waterWave} cy="214" rx="68" ry="26" fill="#7fc8d6" opacity="0.58" />

      {/* Dry biodegradable collection sheet lowering smoothly once */}
      <g opacity={0.25 + drop * 0.75} transform={`translate(0, ${(1 - drop) * -52})`}>
        <rect
          x="196"
          y="142"
          width="248"
          height="78"
          rx="14"
          fill="#ffffff"
          stroke="#2f856d"
          strokeWidth="3"
        />
        <line x1="220" y1="164" x2="420" y2="164" stroke="#bfe3d7" strokeWidth="2" strokeDasharray="6 6" />
        <line x1="220" y1="196" x2="420" y2="196" stroke="#bfe3d7" strokeWidth="2" strokeDasharray="6 6" />
        <text x="320" y="185" textAnchor="middle" fill="#1b5e4b" fontSize="16" fontWeight="700">
          משטח איסוף נקי ויבש
        </text>
      </g>

      {/* Checkmark confirmation once placed */}
      <g opacity={checkIn} transform={`translate(432, 134) scale(${0.7 + checkIn * 0.3})`}>
        <circle cx="0" cy="0" r="16" fill="#2f856d" />
        <path
          d="M-6 0 L-2 4 L7 -5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Top badge */}
      <g opacity={badgeIn} transform={`translate(200, ${44 + (1 - badgeIn) * -10})`}>
        <rect width="240" height="38" rx="19" fill="#fef6e7" stroke="#d89b3c" strokeWidth="2" />
        <text x="120" y="24" textAnchor="middle" fill="#8b5508" fontSize="14" fontWeight="700">
          ללא מגע במים, שתן או סבון
        </text>
      </g>
    </g>
  );
}

function OpenScene({ p, time }: SceneRenderProps) {
  const twist = easeInOutCubic(segmentProgress(p, 0.08, 0.28));
  const lift = easeInOutCubic(segmentProgress(p, 0.24, 0.72));
  const calloutIn = easeOutCubic(segmentProgress(p, 0.44, 0.74));
  const rotation = Math.sin(twist * Math.PI) * -9;
  const liftY = -lift * 68;
  const liquidWave = Math.sin(time * 2.4) * 2.2;

  return (
    <g>
      {/* Stationary tube body */}
      <g transform="translate(278, 132)">
        <rect x="10" y="20" width="64" height="136" rx="22" fill="#ffffff" stroke="#0f6c74" strokeWidth="3" />
        <path
          d={`M14 ${86 + liquidWave} Q42 ${80 - liquidWave} 70 ${86 + liquidWave} V134 A18 18 0 0 1 52 152 H32 A18 18 0 0 1 14 134 Z`}
          fill="#8ad5cf"
          opacity="0.72"
        />
      </g>

      {/* Smoothly twisting & lifting cap + wand */}
      <g transform={`translate(0, ${liftY}) rotate(${rotation}, 320, 130)`}>
        <rect x="280" y="112" width="80" height="40" rx="10" fill="#0f6c74" />
        <rect x="294" y="120" width="52" height="6" rx="3" fill="#7dd0c8" opacity="0.75" />
        <rect x="316" y="152" width="8" height="68" rx="4" fill="#d7eaec" stroke="#0f6c74" strokeWidth="1.5" />
        <rect x="314" y="210" width="12" height="22" rx="5" fill="#0f6c74" />
        <line x1="315" y1="216" x2="325" y2="216" stroke="#ffffff" strokeWidth="1.6" />
        <line x1="315" y1="221" x2="325" y2="221" stroke="#ffffff" strokeWidth="1.6" />
        <line x1="315" y1="226" x2="325" y2="226" stroke="#ffffff" strokeWidth="1.6" />
      </g>

      {/* Callout badge */}
      <g opacity={calloutIn} transform={`translate(${76 + (1 - calloutIn) * -14}, 178)`}>
        <rect width="176" height="68" rx="14" fill="#ffffff" stroke="#0f6c74" strokeWidth="2" />
        <text x="88" y="30" textAnchor="middle" fill="#0f6c74" fontSize="15" fontWeight="700">
          לא לשפוך את הנוזל
        </text>
        <text x="88" y="51" textAnchor="middle" fill="#46656c" fontSize="13">
          הנוזל משמר את הדגימה
        </text>
      </g>
      <line
        x1="252"
        y1="216"
        x2="288"
        y2="232"
        stroke="#0f6c74"
        strokeWidth="2"
        strokeDasharray="5 4"
        opacity={calloutIn}
      />
    </g>
  );
}

function SampleScene({ p }: SceneRenderProps) {
  const dots = [424, 372, 320, 268, 216]; // RTL sequence 1 -> 5
  const sweep = easeInOutCubic(segmentProgress(p, 0.08, 0.88));
  const wandTipX = 424 - sweep * (424 - 216);
  // Gentle dipping arc over each of the 5 dots
  const dip = Math.abs(Math.sin(sweep * Math.PI * 4)) * -18;
  const wandAngle = (0.5 - sweep) * 16;

  return (
    <g>
      {/* Clean clinical sampling zone */}
      <rect x="130" y="176" width="380" height="92" rx="18" fill="#ffffff" stroke="#b6d8d4" strokeWidth="2.5" />
      <rect x="174" y="202" width="292" height="44" rx="22" fill="#e6f2ef" stroke="#8ec1b8" strokeWidth="2" />

      {/* 5 numbered sample points lighting up sequentially as wand passes */}
      {dots.map((cx, idx) => {
        const threshold = idx / (dots.length - 1);
        const sampled = sweep >= threshold - 0.03;
        return (
          <g key={cx}>
            <circle
              cx={cx}
              cy="224"
              r={sampled ? 13 : 10}
              fill={sampled ? "#2f856d" : "#0f6c74"}
              opacity={sampled ? 0.24 : 0.14}
            />
            <circle cx={cx} cy="224" r="5.5" fill={sampled ? "#2f856d" : "#0f6c74"} />
            <text x={cx} y="258" textAnchor="middle" fill={sampled ? "#1b5e4b" : "#3a6369"} fontSize="11.5" fontWeight="700">
              {sampled ? "✓" : idx + 1}
            </text>
          </g>
        );
      })}

      {/* Wand gliding smoothly across all 5 points */}
      <g transform={`translate(${wandTipX - 320}, ${dip}) rotate(${wandAngle}, 320, 200)`}>
        <rect x="304" y="54" width="32" height="32" rx="8" fill="#0f6c74" />
        <rect x="316" y="86" width="8" height="106" rx="4" fill="#d9ecee" stroke="#0f6c74" strokeWidth="1.5" />
        <rect x="314" y="186" width="12" height="24" rx="5" fill="#0f6c74" />
        <line x1="315" y1="192" x2="325" y2="192" stroke="#ffffff" strokeWidth="1.6" />
        <line x1="315" y1="198" x2="325" y2="198" stroke="#ffffff" strokeWidth="1.6" />
        <line x1="315" y1="204" x2="325" y2="204" stroke="#ffffff" strokeWidth="1.6" />
      </g>

      {/* Top instruction pill */}
      <g transform="translate(185, 42)">
        <rect width="270" height="36" rx="18" fill="#ffffff" stroke="#2f856d" strokeWidth="2" />
        <text x="135" y="23" textAnchor="middle" fill="#1b5e4b" fontSize="13.5" fontWeight="700">
          שכבה דקה ב־4 עד 6 נקודות בלבד
        </text>
      </g>
    </g>
  );
}

function CloseScene({ p }: SceneRenderProps) {
  const closeCap = easeOutCubic(segmentProgress(p, 0.04, 0.28));
  const clickWave = segmentProgress(p, 0.26, 0.46);
  const tiltPhase = segmentProgress(p, 0.44, 0.94);

  const capOffsetY = (1 - closeCap) * -36;
  // Smooth continuous 2 gentle inversions and upright finish
  const tiltAngle = Math.sin(tiltPhase * Math.PI * 4) * -135 * Math.sin(tiltPhase * Math.PI);
  const clickOpacity = clickWave > 0 && clickWave < 1 ? Math.sin(clickWave * Math.PI) : 0;
  const clickRadius = 18 + clickWave * 28;
  const rightCardIn = easeOutCubic(segmentProgress(p, 0.36, 0.58));

  return (
    <g>
      <circle cx="320" cy="166" r="102" fill="#d8efec" opacity="0.52" />

      {/* Smoothly closing and gently inverting sealed tube */}
      <g transform={`rotate(${tiltAngle}, 320, 166)`}>
        <rect x="290" y="102" width="60" height="148" rx="22" fill="#ffffff" stroke="#0f6c74" strokeWidth="3" />
        <path
          d="M294 172 H346 V228 A18 18 0 0 1 328 246 H312 A18 18 0 0 1 294 228 Z"
          fill="#67c0b8"
          opacity="0.72"
        />
        <g transform={`translate(0, ${capOffsetY})`}>
          <rect x="282" y="70" width="76" height="38" rx="10" fill="#0f6c74" />
          <rect x="296" y="78" width="48" height="6" rx="3" fill="#7dd0c8" opacity="0.75" />
          <line x1="320" y1="108" x2="320" y2="212" stroke="#0f6c74" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        </g>
      </g>

      {/* Click pulse ring at cap snap moment */}
      <circle
        cx="320"
        cy="90"
        r={clickRadius}
        fill="none"
        stroke="#2f856d"
        strokeWidth="3.5"
        opacity={clickOpacity}
      />

      {/* Side badges */}
      <g opacity={0.35 + closeCap * 0.65} transform="translate(62, 126)">
        <rect width="158" height="66" rx="14" fill="#ffffff" stroke="#2f856d" strokeWidth="2" />
        <text x="79" y="29" textAnchor="middle" fill="#1b5e4b" fontSize="15" fontWeight="700">
          סגירה עד קליק ✓
        </text>
        <text x="79" y="50" textAnchor="middle" fill="#4b6a70" fontSize="13">
          וידוא אטימה מלאה
        </text>
      </g>

      <g opacity={rightCardIn} transform={`translate(420, ${126 + (1 - rightCardIn) * 10})`}>
        <rect width="158" height="66" rx="14" fill="#ffffff" stroke="#0f6c74" strokeWidth="2" />
        <text x="79" y="29" textAnchor="middle" fill="#0f6c74" fontSize="15" fontWeight="700">
          2–3 היפוכים
        </text>
        <text x="79" y="50" textAnchor="middle" fill="#4b6a70" fontSize="13">
          ערבוב עדין בנוזל
        </text>
      </g>
    </g>
  );
}

function StoreScene({ p }: SceneRenderProps) {
  const slideIn = easeOutCubic(segmentProgress(p, 0.06, 0.38));
  const arrowIn = easeOutCubic(segmentProgress(p, 0.34, 0.56));
  const fridgeIn = easeOutCubic(segmentProgress(p, 0.44, 0.68));
  const nurseRoomIn = easeOutCubic(segmentProgress(p, 0.58, 0.86));

  return (
    <g>
      {/* Sealed bag + tube sliding smoothly inside */}
      <g transform="translate(392, 62)">
        <rect width="164" height="198" rx="16" fill="#ffffff" stroke="#0f6c74" strokeWidth="2.5" />
        <line x1="14" y1="32" x2="150" y2="32" stroke="#0f6c74" strokeWidth="2.5" strokeDasharray="6 4" />
        <g opacity={0.4 + slideIn * 0.6} transform={`translate(0, ${(1 - slideIn) * -44})`}>
          <rect x="58" y="68" width="48" height="110" rx="16" fill="#e9f6f5" stroke="#0f6c74" strokeWidth="2.5" />
          <rect x="52" y="46" width="60" height="26" rx="8" fill="#0f6c74" />
        </g>
      </g>

      {/* Smooth directional arrow */}
      <g opacity={arrowIn} transform={`translate(${(1 - arrowIn) * 18}, 0)`}>
        <path
          d="M364 162 H302 M316 148 L300 162 L316 176"
          fill="none"
          stroke="#0f6c74"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Fridge + Nurses' Room delivery card */}
      <g transform="translate(76, 62)">
        <rect width="206" height="198" rx="18" fill="#ffffff" stroke="#2f856d" strokeWidth="2.5" />

        <g opacity={fridgeIn} transform={`translate(0, ${(1 - fridgeIn) * 8})`}>
          <rect x="18" y="20" width="170" height="68" rx="12" fill="#e9f6f1" />
          <text x="103" y="48" textAnchor="middle" fill="#1b5e4b" fontSize="18" fontWeight="700">
            2°–8°C
          </text>
          <text x="103" y="71" textAnchor="middle" fill="#2f856d" fontSize="13" fontWeight="600">
            במקרר (לא במקפיא)
          </text>
        </g>

        <g opacity={nurseRoomIn} transform={`translate(0, ${(1 - nurseRoomIn) * 10})`}>
          <rect x="18" y="102" width="170" height="76" rx="12" fill="#e6f4f5" stroke="#0f6c74" strokeWidth="1.6" />
          <text x="103" y="131" textAnchor="middle" fill="#0f6c74" fontSize="15.5" fontWeight="700">
            מסירה לחדר אחיות
          </text>
          <text x="103" y="153" textAnchor="middle" fill="#3a5d64" fontSize="12.5" fontWeight="600">
            במרפאה · תוך 24–48 שעות
          </text>
        </g>
      </g>
    </g>
  );
}

const SCENE_RENDERERS: Record<VideoSceneId, (props: SceneRenderProps) => React.JSX.Element> = {
  intro: IntroScene,
  label: LabelScene,
  sheet: SheetScene,
  open: OpenScene,
  sample: SampleScene,
  close: CloseScene,
  store: StoreScene,
};

export function VideoSceneStage({ currentTime, activeScene }: VideoSceneStageProps) {
  const totalRatio = clamp01(currentTime / VIDEO_TOTAL_DURATION_SEC);
  const ambientDriftX = Math.sin(currentTime * 0.25) * 18;
  const ambientDriftY = Math.cos(currentTime * 0.2) * 12;

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-[#eef7f7]">
      <svg viewBox="0 0 640 320" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="continuous-stage-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f1f9f8" />
            <stop offset="100%" stopColor="#dcefed" />
          </linearGradient>
        </defs>

        {/* Continuous ambient canvas shared across all scenes */}
        <rect width="640" height="320" fill="url(#continuous-stage-bg)" />
        <circle
          cx={545 + ambientDriftX}
          cy={62 + ambientDriftY}
          r="96"
          fill="#c3e5e2"
          opacity="0.42"
        />
        <circle
          cx={92 - ambientDriftX * 0.8}
          cy={268 - ambientDriftY * 0.8}
          r="84"
          fill="#cbe7e4"
          opacity="0.38"
        />

        {/* Smooth crossfading scenes driven continuously from currentTime */}
        {VIDEO_GUIDE_SCENES.map((scene) => {
          const { opacity, translateX, progress } = getSceneBlend(scene, currentTime);
          if (opacity <= 0.005) {
            return null;
          }
          const Renderer = SCENE_RENDERERS[scene.id];
          return (
            <g
              key={scene.id}
              opacity={opacity}
              transform={`translate(${translateX}, 0)`}
            >
              <Renderer p={progress} time={currentTime} />
            </g>
          );
        })}
      </svg>

      {/* Top continuous step pill */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3 sm:p-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/92 px-3 py-1 text-xs font-bold text-primary shadow-xs backdrop-blur-xs sm:text-sm">
          <span>{activeScene.stepLabel}</span>
          <span className="text-border">|</span>
          <span className="truncate font-semibold text-foreground">{activeScene.title}</span>
        </span>
      </div>

      {/* Continuous 60fps progress bar along top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-primary/15">
        <div
          className="h-full bg-primary"
          style={{ width: `${totalRatio * 100}%` }}
        />
      </div>
    </div>
  );
}
