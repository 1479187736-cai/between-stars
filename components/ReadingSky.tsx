import type { solarSign } from "@/lib/birthday-reading";

type SunSign = ReturnType<typeof solarSign>;

// Stylized constellations in a 160 × 110 field. Repeated points join branches.
const constellations: Record<SunSign["name"], number[][]> = {
  Aries: [[14, 73], [68, 38], [112, 33], [135, 47], [140, 66]],
  Taurus: [[12, 12], [65, 39], [83, 66], [70, 71], [40, 62], [10, 67], [40, 62], [70, 71], [83, 66], [111, 68], [141, 94]],
  Gemini: [[20, 38], [56, 54], [99, 68], [130, 95], [99, 68], [145, 71], [99, 68], [104, 37], [68, 26], [46, 15], [68, 26], [56, 54], [42, 81], [56, 54], [68, 26], [94, 12], [68, 26], [104, 37], [147, 39]],
  Cancer: [[74, 10], [69, 41], [77, 61], [36, 98], [77, 61], [134, 87]],
  Leo: [[14, 82], [62, 49], [105, 55], [126, 79], [70, 74], [14, 82], [70, 74], [62, 49], [105, 55], [97, 32], [117, 12], [141, 21], [147, 37]],
  Virgo: [[10, 35], [36, 46], [58, 39], [77, 56], [112, 77], [143, 66], [112, 77], [126, 99], [112, 77], [77, 56], [98, 26], [138, 13], [98, 26], [58, 39]],
  Libra: [[18, 86], [37, 39], [80, 14], [132, 53], [100, 95], [132, 53], [37, 39]],
  Scorpio: [[128, 10], [118, 26], [128, 42], [118, 26], [91, 32], [71, 47], [62, 77], [46, 95], [24, 90], [15, 72], [32, 59], [43, 64]],
  Sagittarius: [[11, 62], [40, 46], [64, 12], [98, 39], [126, 26], [146, 52], [118, 72], [98, 39], [40, 46], [54, 88], [118, 72], [54, 88], [11, 62]],
  Capricorn: [[12, 23], [65, 48], [115, 37], [147, 20], [106, 84], [79, 94], [40, 66], [12, 23]],
  Aquarius: [[12, 73], [37, 43], [47, 58], [65, 34], [91, 43], [115, 16], [139, 25], [115, 16], [91, 43], [104, 78], [143, 95]],
  Pisces: [[31, 13], [48, 21], [39, 38], [24, 31], [31, 13], [39, 38], [62, 92], [89, 67], [115, 55], [126, 35], [145, 42], [143, 61], [115, 55]],
};

function StarMap({ sign, side }: { sign: SunSign; side: "left" | "right" }) {
  const shape = sign.name;
  const points = constellations[shape];
  const stars = new Set(points.map(point => point.join(",")));
  return (
    <div className={`star-map ${side}`}>
      <svg key={shape} viewBox="0 0 160 110" fill="currentColor">
        <polyline points={points.join(" ")} fill="none" stroke="currentColor" strokeWidth="0.8" pathLength={1} />
        {Array.from(stars, (point, index) => (
          <g key={point} transform={`translate(${point})`}>
            <circle r={index % 3 === 0 ? 2.2 : 1.55} />
            {index % 3 === 0 && <path d="M0 -9 Q.6 -.8 6 0 Q.6 .8 0 9 Q-.6 .8 -6 0 Q-.6 -.8 0 -9" />}
          </g>
        ))}
      </svg>
      <span>{sign.name}</span>
    </div>
  );
}

export function ReadingSky({ first, second }: { first?: SunSign | null; second?: SunSign | null }) {
  return (
    <div className="portrait-art pair-art" aria-hidden="true">
      <div className="star-orbit" />
      <img className="pair-sun" src="/pop-star.webp" alt="" fetchPriority="high" />
      <img className="pair-twin" src="/pop-star.webp" alt="" />
      <img className="pop-heart" src="/pop-heart.webp" alt="" />
      <img className="pop-glint" src="/pop-glint.webp" alt="" />
      <img className="pop-glint small" src="/pop-glint.webp" alt="" />
      {first && <StarMap side="left" sign={first} />}
      {second && <StarMap side="right" sign={second} />}
      <i /><i /><i />
    </div>
  );
}
