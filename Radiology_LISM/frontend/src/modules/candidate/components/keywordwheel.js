import React, { useMemo, useState } from "react";
import { CModal, CModalBody, CModalHeader, CModalTitle } from "@coreui/react";

/**
 * NOTE:
 * Your screenshot is an 8-segment ring (octagon style), not a hexagon.
 * If you really want 6 segments, tell me and I’ll switch segments to 6.
 */

const round1 = (n) => Math.round(n * 10) / 10;

function splitRemainder(total, fixedValue, count) {
  // equal split remainder with 0.1 rounding, fix last to sum exactly
  const rem = Math.max(0, total - fixedValue);
  const each = round1(rem / count);
  const values = Array(count).fill(each);

  const sum = round1(values.reduce((a, b) => a + b, 0));
  const diff = round1(rem - sum);
  values[values.length - 1] = round1(values[values.length - 1] + diff);

  return values;
}

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function ringWedgePath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const p1 = polar(cx, cy, rOuter, startDeg);
  const p2 = polar(cx, cy, rOuter, endDeg);
  const p3 = polar(cx, cy, rInner, endDeg);
  const p4 = polar(cx, cy, rInner, startDeg);

  const largeArc = endDeg - startDeg <= 180 ? 0 : 1;

  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
    "Z",
  ].join(" ");
}

function labelTransform(cx, cy, rMid, midDeg) {
  const p = polar(cx, cy, rMid, midDeg);
  // rotate text to follow segment direction (optional)
  let rotate = midDeg;
  // keep text upright-ish
  if (rotate > 90 && rotate < 270) rotate += 180;

  return { x: p.x, y: p.y, rotate };
}

export default function KeywordWheel() {
  // ----- CONFIG (change labels/colors later) -----
  const centerLabel = "CONTRIBUTING";
  const centerValue = 33.5;
  const TOTAL = 100;

  const labels = [
    "ADAPTING",
    "SELF-DIRECTING",
    "PERSEVERING",
    "PROCESSING",
    "PRODUCING",
    "CONTRIBUTING", // this one is highlighted like your screenshot
    "ACHIEVING",
    "LEADING",
  ];

  // if you want custom percentages, put them here by label:
  // example: { ADAPTING: 10, LEADING: 8, ... }
  const manualPercents = {}; // leave empty for auto-split

  // ----- build segment data -----
  const segments = useMemo(() => {
    const others = labels.filter((l) => l !== "CONTRIBUTING");
    const auto = splitRemainder(TOTAL, centerValue, others.length);

    let idx = 0;
    const data = labels.map((name) => {
      let value;

      if (name === "CONTRIBUTING") value = centerValue;
      else if (manualPercents[name] != null) value = manualPercents[name];
      else value = auto[idx++];

      return {
        name,
        value: round1(value),
        // placeholder colors (you said you will change later)
        fill: name === "CONTRIBUTING" ? "#D1B15A" : "#0B1B3A",
        stroke: "#D1B15A",
        text: "#D1B15A",
      };
    });

    // (optional) ensure total shows exactly 100.0 after manual edits
    return data;
  }, [centerValue]);

  // ----- geometry -----
  const [active, setActive] = useState(null);

  const size = 360; // SVG viewBox size
  const cx = size / 2;
  const cy = size / 2;

  const rOuter = 160;
  const rInner = 112;
  const rMid = (rOuter + rInner) / 2;

  const gapDeg = 2; // small gap between segments
  const segCount = segments.length;
  const segDeg = 360 / segCount;

  const modalOpen = active != null;
  const activeSeg = active != null ? segments[active] : null;

  return (
    <>
      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <svg
          width="100%"
          viewBox={`0 0 ${size} ${size}`}
          style={{ maxWidth: 300, height: "auto" }}
        >
          {/* segments */}
          {segments.map((s, i) => {
            const start = i * segDeg + gapDeg / 2;
            const end = (i + 1) * segDeg - gapDeg / 2;
            const mid = (start + end) / 2;

            const d = ringWedgePath(cx, cy, rOuter, rInner, start, end);
            const { x, y, rotate } = labelTransform(cx, cy, rMid, mid);

            const isSelected = i === active;

            return (
              <g
                key={s.name}
                onClick={() => setActive(i)}
                style={{ cursor: "pointer" }}
              >
                <path
                  d={d}
                  fill={s.fill}
                  stroke={s.stroke}
                  strokeWidth={isSelected ? 5 : 3}
                  opacity={active == null || isSelected ? 1 : 0.55}
                />

                {/* label */}
                <text
                  x={x}
                  y={y - 6}
                  fill={s.text}
                  fontSize="12"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${rotate} ${x} ${y})`}
                  style={{ letterSpacing: 0.5 }}
                >
                  {s.name}
                </text>

                {/* percent under label */}
                <text
                  x={x}
                  y={y + 10}
                  fill={s.text}
                  fontSize="12"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${rotate} ${x} ${y})`}
                  style={{ opacity: 0.95 }}
                >
                  {s.value}%
                </text>
              </g>
            );
          })}

          {/* center */}
          <circle cx={cx} cy={cy} r={90} fill="#0B1B3A" stroke="#D1B15A" strokeWidth="3" />
          <text
            x={cx}
            y={cy - 10}
            fill="#D1B15A"
            fontSize="18"
            fontWeight="800"
            textAnchor="middle"
          >
            {centerLabel}
          </text>
          <text
            x={cx}
            y={cy + 22}
            fill="#FFFFFF"
            fontSize="34"
            fontWeight="800"
            textAnchor="middle"
          >
            {centerValue}%
          </text>
        </svg>
      </div>

      {/* Big view on click */}
      <CModal
        visible={modalOpen}
        onClose={() => setActive(null)}
        alignment="center"
        size="lg"
      >
        <CModalHeader>
          <CModalTitle>
            {activeSeg ? `${activeSeg.name} • ${activeSeg.value}%` : "Details"}
          </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <svg width="100%" viewBox={`0 0 ${size} ${size}`} style={{ maxWidth: 520 }}>
              {segments.map((s, i) => {
                const start = i * segDeg + gapDeg / 2;
                const end = (i + 1) * segDeg - gapDeg / 2;
                const mid = (start + end) / 2;
                const d = ringWedgePath(cx, cy, rOuter, rInner, start, end);
                const { x, y, rotate } = labelTransform(cx, cy, rMid, mid);

                const isSelected = i === active;

                return (
                  <g key={s.name}>
                    <path
                      d={d}
                      fill={s.fill}
                      stroke={s.stroke}
                      strokeWidth={isSelected ? 7 : 3}
                      opacity={isSelected ? 1 : 0.35}
                    />
                    {isSelected && (
                      <>
                        <text
                          x={x}
                          y={y - 10}
                          fill={s.text}
                          fontSize="16"
                          fontWeight="900"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${rotate} ${x} ${y})`}
                        >
                          {s.name}
                        </text>
                        <text
                          x={x}
                          y={y + 14}
                          fill={s.text}
                          fontSize="16"
                          fontWeight="900"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${rotate} ${x} ${y})`}
                        >
                          {s.value}%
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              <circle cx={cx} cy={cy} r={95} fill="#0B1B3A" stroke="#D1B15A" strokeWidth="4" />
              <text
                x={cx}
                y={cy}
                fill="#FFFFFF"
                fontSize="22"
                fontWeight="900"
                textAnchor="middle"
              >
                {activeSeg ? `${activeSeg.name}` : ""}
              </text>
              <text
                x={cx}
                y={cy + 34}
                fill="#D1B15A"
                fontSize="34"
                fontWeight="900"
                textAnchor="middle"
              >
                {activeSeg ? `${activeSeg.value}%` : ""}
              </text>
            </svg>
          </div>
        </CModalBody>
      </CModal>
    </>
  );
}

