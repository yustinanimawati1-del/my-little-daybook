import React from 'react';
import { PLANT_SPECIES } from '../../data/growthCatalog';
import type { PlantSpeciesId, PlantStage } from '../../types/growth';

interface PlantIllustrationProps {
  speciesId: PlantSpeciesId;
  stage: PlantStage;
  size?: number;
  locked?: boolean;
  animated?: boolean;
  className?: string;
}

export const PlantIllustration: React.FC<PlantIllustrationProps> = ({
  speciesId,
  stage,
  size = 84,
  locked = false,
  animated = true,
  className = '',
}) => {
  const meta = PLANT_SPECIES.find((p) => p.id === speciesId) ?? PLANT_SPECIES[0];
  const ink = locked ? '#9E9396' : '#5D4B47';
  const leafFill = locked ? '#C8C1C3' : '#9FD096';
  const leafDark = locked ? '#B5AEB0' : '#7CB874';
  const stemColor = locked ? '#A9A1A3' : '#6FA469';
  const petal = locked ? '#D5CFD1' : meta.petalColor;
  const accent = locked ? '#DFD9DB' : meta.accentColor;

  const animStyle =
    animated && !locked && stage >= 3
      ? {
          animation: 'garden-sway 4.2s ease-in-out infinite',
          transformOrigin: '50% 90%',
        }
      : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      style={animStyle}
      aria-label={`${meta.name} stage ${stage}`}
    >
      {/* Cozy soil mound */}
      <ellipse cx="50" cy="88" rx="26" ry="7" fill={locked ? '#C7BFC1' : '#C79F82'} stroke={ink} strokeWidth="2" />
      <path d="M32 88c5-4 31-4 36 0" stroke={locked ? '#B2AAACA0' : '#A97E62'} strokeWidth="1.5" strokeLinecap="round" />

      {/* Stage 1: Seed */}
      {stage === 1 && (
        <g>
          <path
            d="M50 72c-5 0-8 5-7 10 1 4 4 6 7 6s6-2 7-6c1-5-2-10-7-10z"
            fill={locked ? '#CFC8CA' : '#E7C49A'}
            stroke={ink}
            strokeWidth="2"
          />
          <circle cx="48" cy="79" r="1.1" fill={ink} />
          <circle cx="52" cy="79" r="1.1" fill={ink} />
          <path d="M48.5 82c1 1 2 1 3 0" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}

      {/* Stage 2: Sprout */}
      {stage === 2 && (
        <g>
          <path d="M50 86V65" stroke={stemColor} strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M50 67c-8-9-17-7-16 0 1 6 10 7 16 0z"
            fill={leafFill}
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M50 67c8-9 17-7 16 0-1 6-10 7-16 0z"
            fill={leafDark}
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Stage 3: Growing */}
      {stage === 3 && (
        <g>
          <path d="M50 86Q48 64 50 45" stroke={stemColor} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M50 72c-10-8-20-5-18 2 2 6 12 6 18-2z" fill={leafFill} stroke={ink} strokeWidth="2" />
          <path d="M50 64c10-8 20-5 18 2-2 6-12 6-18-2z" fill={leafDark} stroke={ink} strokeWidth="2" />
          <path d="M50 51c-6-6-12-4-11 1 1 4 7 4 11-1z" fill={leafFill} stroke={ink} strokeWidth="1.8" />
          <circle cx="50" cy="44" r="5" fill={accent} stroke={ink} strokeWidth="2" />
        </g>
      )}

      {/* Stage 4: Budding */}
      {stage === 4 && (
        <g>
          <path d="M50 86Q47 58 50 36" stroke={stemColor} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M50 73c-11-9-22-5-20 3 2 6 14 6 20-3z" fill={leafFill} stroke={ink} strokeWidth="2" />
          <path d="M50 62c11-9 22-5 20 3-2 6-14 6-20-3z" fill={leafDark} stroke={ink} strokeWidth="2" />
          <path d="M50 51c-7-7-14-4-12 2 1 4 8 4 12-2z" fill={leafFill} stroke={ink} strokeWidth="1.8" />
          {/* Closed flower bud */}
          <path
            d="M50 22c-7 5-9 13-5 18 3 2 7 2 10 0 4-5 2-13-5-18z"
            fill={petal}
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M44 38c2 4 10 4 12 0" stroke={leafDark} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {/* Stage 5: Blooming (species-specific hand-drawn blossoms) */}
      {stage === 5 && (
        <g>
          <path d="M50 86Q47 58 50 34" stroke={stemColor} strokeWidth="3.8" strokeLinecap="round" />
          <path d="M50 73c-12-9-22-5-20 3 2 6 14 6 20-3z" fill={leafFill} stroke={ink} strokeWidth="2" />
          <path d="M50 63c12-9 22-5 20 3-2 6-14 6-20-3z" fill={leafDark} stroke={ink} strokeWidth="2" />

          {(speciesId === 'pink-daisy' || speciesId === 'rainbow-daisy') && (
            <g>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
                const rainbowColors = ['#F7B7C8', '#FBE6A2', '#BFE3D8', '#CFE7F8', '#DCD4F5', '#FAD1B8', '#F7B7C8', '#FBE6A2'];
                const fill = speciesId === 'rainbow-daisy' && !locked ? rainbowColors[idx] : idx % 2 === 0 ? petal : accent;
                return (
                  <ellipse
                    key={deg}
                    cx="50"
                    cy="21"
                    rx="5.5"
                    ry="11"
                    fill={fill}
                    stroke={ink}
                    strokeWidth="1.8"
                    transform={`rotate(${deg} 50 34)`}
                  />
                );
              })}
              <circle cx="50" cy="34" r="8.5" fill={locked ? '#D6D0D2' : '#FFE082'} stroke={ink} strokeWidth="2" />
              <circle cx="47.5" cy="33" r="1.1" fill={ink} />
              <circle cx="52.5" cy="33" r="1.1" fill={ink} />
              <path d="M48 36c1.3 1.2 2.7 1.2 4 0" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
            </g>
          )}

          {(speciesId === 'sunflower' || speciesId === 'golden-sunflower') && (
            <g>
              {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => (
                <ellipse
                  key={deg}
                  cx="50"
                  cy="19"
                  rx="4.8"
                  ry="11"
                  fill={deg % 60 === 0 ? petal : accent}
                  stroke={ink}
                  strokeWidth="1.7"
                  transform={`rotate(${deg} 50 34)`}
                />
              ))}
              <circle
                cx="50"
                cy="34"
                r="10"
                fill={locked ? '#B9B1B3' : speciesId === 'golden-sunflower' ? '#B97A3D' : '#8D6048'}
                stroke={ink}
                strokeWidth="2"
              />
              <circle cx="47" cy="33" r="1.1" fill="#FFFDF8" />
              <circle cx="53" cy="33" r="1.1" fill="#FFFDF8" />
              <path d="M47.5 36.5c1.5 1.3 3.5 1.3 5 0" stroke="#FFFDF8" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          )}

          {speciesId === 'lavender' && (
            <g>
              {[
                [50, 17],
                [45, 22],
                [55, 22],
                [44, 29],
                [56, 29],
                [45, 36],
                [55, 36],
                [50, 26],
                [50, 34],
              ].map(([cx, cy], idx) => (
                <ellipse
                  key={idx}
                  cx={cx}
                  cy={cy}
                  rx="4.3"
                  ry="5.5"
                  fill={idx % 2 === 0 ? petal : accent}
                  stroke={ink}
                  strokeWidth="1.7"
                />
              ))}
            </g>
          )}

          {speciesId === 'strawberry' && (
            <g>
              {/* Little white blossom */}
              <circle cx="38" cy="40" r="4.5" fill={locked ? '#DDD6D8' : '#FFFDF9'} stroke={ink} strokeWidth="1.6" />
              <circle cx="38" cy="40" r="1.8" fill={locked ? '#C0B8BA' : '#FBE6A2'} />
              {/* Plump strawberry */}
              <path
                d="M52 28c-8 0-12 6-10 14 2 7 7 12 10 12s8-5 10-12c2-8-2-14-10-14z"
                fill={petal}
                stroke={ink}
                strokeWidth="2"
              />
              <path d="M46 28l6 4 6-4-3-3-3 2-3-2z" fill={leafDark} stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="49" cy="39" r="1" fill={ink} />
              <circle cx="55" cy="39" r="1" fill={ink} />
              <path d="M50 42.5c1.2 1 2.8 1 4 0" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
            </g>
          )}

          {speciesId === 'pink-tulip' && (
            <g>
              <path
                d="M36 24c0 14 6 20 14 20s14-6 14-20c-4 2-7 5-8 8-2-5-4-8-6-10-2 2-4 5-6 10-1-3-4-6-8-8z"
                fill={petal}
                stroke={ink}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M44 33c2-6 4-9 6-11 2 2 4 5 6 11" fill={accent} stroke={ink} strokeWidth="1.7" strokeLinejoin="round" />
            </g>
          )}

          {speciesId === 'sakura' && (
            <g>
              {[0, 72, 144, 216, 288].map((deg) => (
                <path
                  key={deg}
                  d="M50 34c-6-6-8-14-3-18 2 2 3 3 3 3s1-1 3-3c5 4 3 12-3 18z"
                  fill={petal}
                  stroke={ink}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  transform={`rotate(${deg} 50 34)`}
                />
              ))}
              <circle cx="50" cy="34" r="5" fill={locked ? '#CCC5C7' : '#FCE38A'} stroke={ink} strokeWidth="1.6" />
            </g>
          )}

          {(speciesId === 'crystal-rose' || speciesId === 'moonflower') && (
            <g>
              <circle cx="50" cy="31" r="14" fill={accent} stroke={ink} strokeWidth="2" />
              <path
                d="M41 31c0-6 4-10 9-10s9 4 9 10-4 9-9 9c-4 0-6-3-6-6 0-3 2-5 5-5s5 2 5 4c0 2-2 3-4 3"
                stroke={ink}
                strokeWidth="2"
                strokeLinecap="round"
                fill={petal}
              />
              {!locked && (
                <>
                  <circle cx="34" cy="20" r="2" fill="#FFFDF5" />
                  <circle cx="66" cy="22" r="1.8" fill="#FFFDF5" />
                </>
              )}
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
